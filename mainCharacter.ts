import { Attack } from "./actions.js";
import type { Habilidade } from "./actions.js";
import type { ActiveBuff, IWeapons, IArmadura, IAcessorio } from "./artefacts.js";
import { listaArmas } from "./artefacts.js";
import type { Condicao } from "./conditions.js";
import type { enemy } from "./enemies.js";
import { pushCombatLog } from "./combatLog.js";
import { multiplicadorRefino, multiplicadorGrauArma } from "./smithing.js";
import { multiplicadorCuraClima, multiplicadorQueimaduraJogadorClima } from "./climate.js";
import { temAgouro, duracaoComPeste, MULT_CURA_FOME } from "./agouros.js";
import type { IdRuna } from "./meta.js";

export class mainCharacter extends Attack {
  public life: number = 0;
  public maxLife: number = 0;
  public attackPower: number = 0;
  public name: string = "";
  public inventory: string[] = [];
  public level: number = 1;
  public experience: number = 0;
  public experienceToNextLevel: number = 100;
  public energy: number = 100;
  public maxEnergy: number = 100;
  public mana: number = 100;
  public maxMana: number = 100;
  public defense: number = 0; // Reduz o dano recebido logaritmicamente
  public dexterity: number = 0; // Aumenta a chance de crítico e esquiva
  public luck: number = 0; // Aumenta chance de crítico, raridade de baús, drops e skills
  public intelligence: number = 0; // Aumenta mana máxima e poder mágico
  public strength: number = 0; // Aumenta dano físico e energia máxima
  public bloqueando: boolean = false;
  public skills: Habilidade[] = [];
  public activeBuffs: ActiveBuff[] = [];
  public weaponInventory: IWeapons[] = [];
  public equippedWeapon: IWeapons;
  public equippedArmor: IArmadura | null = null;
  public equippedAccessories: IAcessorio[] = [];
  public classe: string = "";
  public pontosDeAtributo: number = 0;
  /** Ganhos de máximos acumulados nos níveis ainda não confirmados na tela de level up. */
  public ganhosNivel = { niveis: 0, vida: 0, energia: 0, mana: 0 };
  public pendingSkillUpgrades: number = 0;
  public gold: number = 0;
  public _armorPassivaAtiva?: string | undefined;
  public _accessoryPassivaAtiva?: string | undefined;
  public condicoes: Condicao[] = [];

  public lifesteal: number = 0;
  public bonusDanoFixo: number = 0;
  public multDanoArma: number = 1.0;
  public multDanoSkill: number = 1.0;
  public danoSofridoMultiplier: number = 1.0;
  public goldMultiplier: number = 1.0;
  /** Refinamento (+1..+5) das armas, por nome — carregado do save no início da run. */
  public refinosArmas: Record<string, number> = {};
  /** Grau de cada item nesta run (salvo + itens achados na dificuldade atual). */
  public grausItens: Record<string, number> = {};
  /** Bônus de janela de Parry vindo de relíquias da run (somado ao bônus de buffs/condições). */
  public bonusJanelaParry: number = 0;
  public bonusCritico: number = 0;
  /** Fase 5: dano extra dos críticos (Juramento Ponta Fatal): ×2 vira ×(2 + bônus). */
  public bonusDanoCritico: number = 0;
  /** Fase 5: multiplicador das poções de cura (Juramento Alquimia). */
  public multCuraPocao: number = 1;
  /** Fase 5: runas encaixadas nos itens do loadout desta run. */
  public runas: Partial<Record<IdRuna, number>> = {};
  /** Verdadeiro enquanto o jogador está em combate ativo (usado pela penalidade térmica de cura). */
  public emCombate: boolean = false;

  private _appliedSkillLuck: number = 0;
  private _appliedSkillFlatDmg: number = 0;
  private _appliedSkillMultArma: number = 1;

  // Taxa crítica combina Destreza (1.5% por ponto) + Sorte (0.75% por ponto) + bônus, com teto base de 75%
  get taxaCritica(): number {
    const base = this.dexterity * 0.015 + this.luck * 0.0075 + this.bonusCritico;
    return Math.min(0.75, Math.max(0, base));
  }

  constructor(
    name: string,
    attack: number,
    maxLife: number,
    maxEnergy: number,
    maxMana: number,
    defense: number,
    dexterity: number,
    luck: number,
    intelligence: number,
    strength: number,
  ) {
    super();
    this.life = maxLife;
    this.maxLife = maxLife;
    this.attackPower = attack;
    this.name = name;
    this.energy = maxEnergy;
    this.maxEnergy = maxEnergy;
    this.mana = maxMana;
    this.maxMana = maxMana;
    this.defense = defense;
    this.dexterity = dexterity;
    this.luck = luck;
    this.intelligence = intelligence;
    this.strength = strength;
    this.equippedWeapon = listaArmas["Espada Quebrada"]!;
    this.weaponInventory = [this.equippedWeapon];
  }

  estaVivo(): boolean {
    return this.life > 0;
  }

  /** Sincroniza bônus fixos permanentes de habilidades passivas (Sorte de Principiante, Mestre de Armas). */
  sincronizarPassivas(): void {
    const sorteSkill = this.skills.find((s) => s.nome === "Sorte de Principiante");
    const targetLuck = sorteSkill ? (sorteSkill.nivel === 1 ? 1 : sorteSkill.nivel === 2 ? 3 : 5) : 0;
    if (targetLuck !== this._appliedSkillLuck) {
      this.luck += targetLuck - this._appliedSkillLuck;
      this._appliedSkillLuck = targetLuck;
    }

    const mestreSkill = this.skills.find((s) => s.nome === "Mestre de Armas");
    const targetDmg = mestreSkill ? (mestreSkill.nivel === 1 ? 2 : mestreSkill.nivel === 2 ? 4 : 6) : 0;
    if (targetDmg !== this._appliedSkillFlatDmg) {
      this.bonusDanoFixo += targetDmg - this._appliedSkillFlatDmg;
      this._appliedSkillFlatDmg = targetDmg;
    }
    const targetMult = mestreSkill ? (mestreSkill.nivel === 1 ? 1.04 : mestreSkill.nivel === 2 ? 1.07 : 1.10) : 1;
    if (targetMult !== this._appliedSkillMultArma) {
      this.multDanoArma = this.multDanoArma / this._appliedSkillMultArma * targetMult;
      this._appliedSkillMultArma = targetMult;
    }
  }

  curar(quantidade: number): void {
    let curaFinal = quantidade;
    const encanto = this.skills.find((s) => s.nome === "Encanto do Bardo");
    if (encanto) {
      const mult = encanto.nivel === 1 ? 1.25 : encanto.nivel === 2 ? 1.40 : 1.60;
      curaFinal = Math.floor(curaFinal * mult);
    }
    const multClima = multiplicadorCuraClima(this, this.emCombate);
    if (multClima !== 1.0 && curaFinal > 0) {
      curaFinal = Math.max(1, Math.floor(curaFinal * multClima));
    }
    if (temAgouro("FOME") && curaFinal > 0) curaFinal = Math.max(1, Math.floor(curaFinal * MULT_CURA_FOME));

    this.life = Math.min(this.maxLife, this.life + curaFinal);
  }

  danoComArma(): number {
    this.sincronizarPassivas();
    const refino = multiplicadorRefino(this.refinosArmas[this.equippedWeapon.name] ?? 0);
    const grau = multiplicadorGrauArma(this.grausItens[this.equippedWeapon.name] ?? 0);
    return Math.max(1, Math.floor((this.equippedWeapon.calcularDano(this) + this.bonusDanoFixo) * this.multDanoArma * refino * grau));
  }

  calcularDanoSkill(baseDamage: number): number {
    this.sincronizarPassivas();
    return Math.max(1, Math.floor((baseDamage + this.bonusDanoFixo) * this.multDanoSkill));
  }

  /** Runa da Sangria: um crítico deixa o alvo Sangrando por 3 turnos. Devolve true se aplicou. */
  aplicarSangriaRuna(alvo: enemy, danoCausado: number): boolean {
    if (!(this.runas.SANGRIA ?? 0) || alvo.life <= 0) return false;
    const tick = Math.max(3, Math.floor(danoCausado * 0.1 * (this.runas.SANGRIA ?? 1)));
    alvo.adicionarCondicao({ nome: "Sangrando", duracao: 3, danoOpcional: tick });
    return true;
  }

  /**
   * Tudo o que um crítico dispara: Runa da Sangria, Relíquia do Inverno Eterno (Vulnerável 2t)
   * e a Mítica Olho da Tempestade (ricochete nos outros inimigos). Devolve as tags para o log.
   */
  aoCriticar(alvo: enemy, danoCausado: number, inimigos: enemy[] = []): string[] {
    const tags: string[] = [];
    if (this.aplicarSangriaRuna(alvo, danoCausado)) tags.push("ᛋ Sangria");
    if (alvo.life > 0 && this.equippedAccessories.some((a) => a.name === "Coração do Inverno Eterno")) {
      alvo.adicionarCondicao({ nome: "Vulnerável", duracao: 2 });
      tags.push("❄ Inverno Eterno");
    }
    const olho = this.skills.find((s) => s.nome === "Olho da Tempestade") as (Habilidade & { pct: number }) | undefined;
    if (olho && danoCausado > 0) {
      const outros = inimigos.filter((i) => i !== alvo && i.life > 0);
      const ricochete = Math.max(1, Math.floor(danoCausado * olho.pct));
      let total = 0;
      for (const o of outros) total += o.receberDano(ricochete);
      if (outros.length > 0) {
        tags.push(`🌀 Ricochete ${total}`);
        pushCombatLog(`* 🌀 [Olho da Tempestade] O crítico ricocheteia em ${outros.length} inimigo${outros.length > 1 ? "s" : ""}: ${total} de dano.`);
      }
    }
    return tags;
  }

  /** Adiciona ou renova um buff ativo garantindo a execução imediata de apply() e reversão limpa na expiração. */
  adicionarBuff(buff: ActiveBuff): void {
    const existenteIdx = this.activeBuffs.findIndex((b) => b.name === buff.name);
    if (existenteIdx !== -1) {
      const antigo = this.activeBuffs[existenteIdx]!;
      antigo.remove?.(this);
      antigo.onExpire?.(this);
      this.activeBuffs.splice(existenteIdx, 1);
    }
    buff.apply?.(this);
    this.activeBuffs.push(buff);
  }

  /** Remove e reverte todos os buffs temporários ao término de uma batalha para não vazar atributos entre salas. */
  limparBuffsDeCombate(): void {
    for (let i = this.activeBuffs.length - 1; i >= 0; i--) {
      const buff = this.activeBuffs[i]!;
      buff.remove?.(this);
      buff.onExpire?.(this);
    }
    this.activeBuffs = [];
    this.bloqueando = false;
  }

  equiparArmadura(armadura: IArmadura): void {
    if (this.equippedArmor) {
      this.maxLife -= this.equippedArmor.bonusVida;
      this.life = Math.min(this.life, this.maxLife);
      this.defense -= this.equippedArmor.bonusDefesa;
      this.equippedArmor.passiva?.remover(this);
    }
    this.equippedArmor = armadura;
    this.maxLife += armadura.bonusVida;
    this.life += armadura.bonusVida;
    this.defense += armadura.bonusDefesa;
    armadura.passiva?.aplicar(this);
  }

  equiparAcessorio(acessorio: IAcessorio): void {
    this.equippedAccessories.push(acessorio);
    const stats = acessorio.bonusStats;
    if (stats) {
      this.strength += stats.strength ?? 0;
      this.dexterity += stats.dexterity ?? 0;
      this.intelligence += stats.intelligence ?? 0;
      this.luck += stats.luck ?? 0;
      this.defense += stats.defense ?? 0;
    }
    acessorio.passiva?.aplicar(this);
  }

  removerEquipamentos(): void {
    this.limparBuffsDeCombate();
    if (this.equippedArmor) {
      this.maxLife -= this.equippedArmor.bonusVida;
      this.defense -= this.equippedArmor.bonusDefesa;
      this.equippedArmor.passiva?.remover(this);
      this.equippedArmor = null;
    }
    for (const acc of this.equippedAccessories) {
      const stats = acc.bonusStats;
      if (stats) {
        this.strength -= stats.strength ?? 0;
        this.dexterity -= stats.dexterity ?? 0;
        this.intelligence -= stats.intelligence ?? 0;
        this.luck -= stats.luck ?? 0;
        this.defense -= stats.defense ?? 0;
      }
      acc.passiva?.remover(this);
    }
    this.equippedAccessories = [];
  }

  aplicarRouboDeVida(dano: number): number {
    let cura = 0;
    const lifestealPorcentagem = (this._accessoryPassivaAtiva === "Sangria" ? 0.10 : 0) + this.lifesteal;
    if (lifestealPorcentagem > 0) {
      cura = Math.floor(dano * lifestealPorcentagem);
      const multClima = multiplicadorCuraClima(this, this.emCombate);
      if (multClima !== 1.0 && cura > 0) {
        cura = Math.max(1, Math.floor(cura * multClima));
      }
      if (cura > 0) {
        // Relíquia Olho do Vazio: a cura que passaria da vida máxima vira Mana
        const sobra = this.life + cura - this.maxLife;
        if (sobra > 0 && this.equippedAccessories.some((a) => a.name === "Olho do Vazio")) {
          this.mana = Math.min(this.maxMana, this.mana + sobra);
        }
        this.life = Math.min(this.maxLife, this.life + cura);
      }
    }
    return cura;
  }

  levelUp(): boolean {
    if (this.experience >= this.experienceToNextLevel) {
      this.level += 1;
      this.experience -= this.experienceToNextLevel;
      this.experienceToNextLevel = 80 * this.level * (this.level + 2);

      let defCalc = this.defense;
      const armorBuffsCount = this.activeBuffs.filter((b) => b.name === "Armadura Aumentada").length;
      defCalc -= armorBuffsCount * 10;

      const ganhoVida = 25 + this.level * 3 + Math.floor(Math.max(0, defCalc) * 2);
      const ganhoEnergia = Math.floor(10 + this.level * 2 * (this.strength / 5));
      const ganhoMana = Math.floor(10 + this.level * 2 * (this.intelligence / 5));
      this.maxLife += ganhoVida;
      this.maxEnergy += ganhoEnergia;
      this.maxMana += ganhoMana;
      this.ganhosNivel.niveis += 1;
      this.ganhosNivel.vida += ganhoVida;
      this.ganhosNivel.energia += ganhoEnergia;
      this.ganhosNivel.mana += ganhoMana;

      this.pontosDeAtributo += 1;

      if (this.classe === "Keth" && this.level % 3 === 0) {
        this.dexterity += 1;
      }

      if (this.level % 4 === 0) {
        this.pendingSkillUpgrades += 1;
      }

      return true;
    }

    return false;
  }

  processarBuffs(): void {
    for (let i = this.activeBuffs.length - 1; i >= 0; i--) {
      const buff = this.activeBuffs[i]!;
      if (buff.onTurn) {
        buff.onTurn(this);
      }

      buff.duration -= 1;

      if (buff.duration <= 0) {
        buff.remove?.(this);
        buff.onExpire?.(this);
        this.activeBuffs.splice(i, 1);
      }
    }
  }

  processarPassivasDeEquipamento(inimigos: enemy[]): void {
    this.sincronizarPassivas();
    if (this.equippedArmor?.passiva?.onTurn) {
      this.equippedArmor.passiva.onTurn(this, inimigos);
    }
    for (const acc of this.equippedAccessories) {
      if (acc.passiva?.onTurn) {
        acc.passiva.onTurn(this, inimigos);
      }
    }
    for (const skill of this.skills) {
      if (skill.tipo === "PASSIVA" && skill.onTurn) {
        skill.onTurn(this, inimigos);
      }
    }
  }

  adicionarCondicao(condicao: Condicao): void {
    const danoTick = condicao.danoOpcional ?? condicao.danoPorTurno;
    if (danoTick !== undefined) condicao.danoOpcional = danoTick;
    condicao = { ...condicao, duracao: duracaoComPeste(condicao.duracao) };
    // Runa da Clareza: −1 turno por runa nas condições recebidas (nunca abaixo de 1)
    const clareza = this.runas.CLAREZA ?? 0;
    if (clareza > 0 && condicao.duracao > 1) condicao.duracao = Math.max(1, condicao.duracao - clareza);

    const existe = this.condicoes.find((c) => c.nome === condicao.nome);
    if (existe) {
      existe.duracao = Math.max(existe.duracao, condicao.duracao);
      if (condicao.danoOpcional) existe.danoOpcional = Math.max(existe.danoOpcional ?? 0, condicao.danoOpcional);
      return;
    }
    if (condicao.nome === "Envenenado" || condicao.nome === "Sangrando") {
      condicao.stacks = condicao.stacks ?? 1;
    }
    this.condicoes.push({ ...condicao });
  }

  processarCondicoesInicioTurno(): void {
    for (let i = this.condicoes.length - 1; i >= 0; i--) {
      const c = this.condicoes[i]!;
      const dano = c.danoOpcional ?? c.danoPorTurno ?? 0;

      if (c.nome === "Queimando" && dano > 0) {
        const multBurn = multiplicadorQueimaduraJogadorClima(this);
        const danoEfetivo = Math.max(1, Math.floor(dano * multBurn));
        this.life -= danoEfetivo;
        pushCombatLog(`! 🔥 Você sofreu ${danoEfetivo} de dano de queimadura.`);
      } else if (c.nome === "Sangrando" && dano > 0) {
        this.life -= dano;
        pushCombatLog(`! 🩸 Você sofreu ${dano} de dano de sangramento.`);
      } else if (c.nome === "Envenenado" && dano > 0) {
        if (this.life > 1) {
          this.life = Math.max(1, this.life - dano);
          pushCombatLog(`! ☠️ Você sofreu ${dano} de dano de veneno.`);
        } else {
          pushCombatLog(`! ☠️ O veneno corrói seu corpo, mas você resiste com 1 HP.`);
        }
        c.stacks = (c.stacks ?? 1) + 1;
      }

      if (c.nome !== "Caído") {
        c.duracao -= 1;
        if (c.duracao <= 0) {
          pushCombatLog(`* A condição [${c.nome}] em você dissipou-se.`);
          this.condicoes.splice(i, 1);
        }
      }
    }
  }
}
