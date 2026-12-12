import type { enemy } from "./enemies.js";
import type { mainCharacter } from "./mainCharacter.js";
import { pushCombatLog } from "./combatLog.js";
import { aquecerGeada, iluminarInimigoNoBreu, multiplicadorCuraClima } from "./climate.js";
import { registrarContrajogoSoberano } from "./bossMechanics.js";
import { BONUS_MAGIA_POR_NIVEL } from "./balance.js";
import type { TipoCondicao } from "./conditions.js";

export interface IAttack {
  attackPower: number;
  attack(): number;
}

export type Raridade = "COMUM" | "RARA" | "EPICA" | "LENDARIA" | "UNICA" | "MITICA";

export interface Habilidade {
  nome: string;
  descricao: string;
  tipo: "ATIVA" | "PASSIVA";
  raridade: Raridade;
  nivel: 1 | 2 | 3;
  getUpgradeDescricao?(): string;
  custoMana?: number;
  custoEnergia?: number;
  custoVida?: number;
  /** Custo de vida em fração da Vida máxima; o custo real é o maior entre este e `custoVida`. */
  custoVidaPct?: number;
  alvoUnico?: boolean;
  classeExclusiva?: string;
  /** Texto de custo especial (ex.: "Toda MP + EP") quando não há custo fixo. */
  custoTexto?: string;
  /** Fase 6: habilidade Desperta (nível 4), com o efeito extra de DESPERTAS. */
  desperta?: boolean;
  usar(jogador: mainCharacter, inimigos: enemy[], alvoAtual: number): boolean;
  onTurn?(jogador: mainCharacter, inimigos: enemy[]): void;
}

export type CategoriaHabilidade = "DANO" | "CONTROLE" | "SUPORTE";

/** Categoria usada para filtrar o menu de Habilidades em combate. */
export const CATEGORIA_HABILIDADE: Record<string, CategoriaHabilidade> = {
  "Golpe Forte": "DANO",
  "Bola de Fogo": "DANO",
  "Drenar Vida": "DANO",
  "Raio Negro": "DANO",
  "Cortes em Leque": "DANO",
  "Mata-Gigantes": "DANO",
  "Rajada Mística": "DANO",
  "Canção Enlouquecedora": "CONTROLE",
  "Relâmpago": "CONTROLE",
  "Nevasca": "CONTROLE",
  "Fúria Berserker": "SUPORTE",
  "Postura Defensiva": "SUPORTE",
  "Cura Mágica": "SUPORTE",
  "Velocidade": "SUPORTE",
  "Fúria Descontrolada": "SUPORTE",
  "Grito de Guerra": "SUPORTE",
  "Golpe Duplo": "DANO",
  "Seta Arcana": "DANO",
  "Lâmina Envenenada": "DANO",
  "Barreira Arcana": "SUPORTE",
  "Execução": "DANO",
  "Maldição Ancestral": "CONTROLE",
  "Lâmina Fantasma": "DANO",
  "Cometa": "DANO",
  "Juízo Final": "DANO",
};

export function categoriaDaHabilidade(h: Habilidade): CategoriaHabilidade {
  return CATEGORIA_HABILIDADE[h.nome] ?? "DANO";
}

export class Attack implements IAttack {
  attackPower: number = 0;

  attack(): number {
    return this.attackPower;
  }
}

/**
 * Fator extra das habilidades sobre a curva das armas: skills consomem MP/EP/HP,
 * então escalam ~2x um grau equivalente de arma (multiplicador 0.12 ≈ grau S de arma).
 */
const FATOR_ESCALA_SKILL = 2;

/**
 * Bônus de atributo das habilidades — mesma curva QUADRÁTICA das armas (artefacts.ts):
 *   bônus = ⌊(2A + 0.6A²) × multiplicador × FATOR_ESCALA_SKILL⌋
 * (Antes era cúbica: ⌊(2/3)A³ × mult⌋, que explodia para +2.600 de dano com INT 25.)
 */
/** Magias de base fixa crescem com o nível do herói (balance.ts) para não ficarem atrás das armas. */
export const escalaMagiaPorNivel = (jogador: mainCharacter): number => 1 + BONUS_MAGIA_POR_NIVEL * Math.max(0, jogador.level - 1);

/** Custo de Vida efetivo de uma habilidade (fixo ou % da Vida máxima, o que for maior). */
export function custoVidaDe(h: Pick<Habilidade, "custoVida" | "custoVidaPct">, jogador: mainCharacter): number {
  return Math.max(h.custoVida ?? 0, Math.floor(jogador.maxLife * (h.custoVidaPct ?? 0)));
}

export const calcBonusAtributo = (atributo: number, multiplicador: number = 0.12): number => {
  const a = Math.max(0, atributo);
  return Math.floor((a * 2 + a ** 2 * 0.6) * multiplicador * FATOR_ESCALA_SKILL);
};

// =====================================================================
// HABILIDADES ATIVAS E PASSIVAS (v1 -> v2 -> v3)
// =====================================================================

export class GolpeForte implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Golpe Forte";
  descricao = "Dano físico pesado em um alvo e o derruba — escala com Força (STR).";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoEnergia = 30;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Arma: x1.2 ➔ x1.5 | Escala FOR: 12% ➔ 15%";
    if (this.nivel === 2) return "Dano Arma: x1.5 ➔ x2.0 | Escala FOR: 15% ➔ 20% | Aplica Vulnerável (2t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvo: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Golpe Forte (${this.custoEnergia} EP).`);
      return false;
    }
    const inimigo = inimigos[alvo];
    if (!inimigo) return false;

    jogador.energy -= this.custoEnergia;

    const multArma = this.nivel === 1 ? 1.2 : this.nivel === 2 ? 1.5 : 2.0;
    const multStr = this.nivel === 1 ? 0.12 : this.nivel === 2 ? 0.15 : 0.20;

    const danoBase = jogador.danoComArma() * multArma;
    const bonusStr = calcBonusAtributo(jogador.strength, multStr);
    let dano = jogador.calcularDanoSkill(Math.floor(danoBase + bonusStr));

    let isCrit = false;
    const furiaAtiva = jogador.activeBuffs.some((b) => b.name === "Fúria Descontrolada");
    if (furiaAtiva || Math.random() <= jogador.taxaCritica) {
      dano = Math.floor(dano * (1.5 + jogador.bonusDanoCritico));
      isCrit = true;
    }

    const danoCausado = inimigo.receberDano(dano);
    if (isCrit) jogador.aoCriticar(inimigo, danoCausado, inimigos);
    const lifesteal = jogador.aplicarRouboDeVida(danoCausado);
    let logMsg = `> 💪 GOLPE FORTE${isCrit ? " CRÍTICO" : ""} em ${inimigo.name}: ${danoCausado} de dano!`;
    if (lifesteal > 0) logMsg += ` (+${lifesteal} HP)`;
    pushCombatLog(logMsg);

    if (inimigo.life > 0) {
      if (isCrit) iluminarInimigoNoBreu(inimigo, "Crítico");
      inimigo.adicionarCondicao({ nome: "Caído", duracao: 1 });
      if (this.nivel === 3) {
        inimigo.adicionarCondicao({ nome: "Vulnerável", duracao: 2 });
        pushCombatLog(`* 💔 ${inimigo.name} ficou Vulnerável (+25% dano sofrido por 2t)!`);
      }
    }

    return true;
  }
}

export class BolaDeFogo implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Bola de Fogo";
  descricao = "Explosão em área que incendeia os inimigos — escala com Inteligência (INT). A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  custoMana = 20;
  raridade: Raridade = "COMUM";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 10 ➔ 15 | Escala INT: 10% ➔ 12%";
    if (this.nivel === 2) return "Dano Base: 15 ➔ 22 | Escala INT: 12% ➔ 15% | Queimadura: 1t ➔ 2t";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Bola de Fogo (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;

    const danoBase = Math.floor((this.nivel === 1 ? 10 : this.nivel === 2 ? 15 : 22) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.10 : this.nivel === 2 ? 0.12 : 0.15;
    const turnosQueimadura = this.nivel === 3 ? 2 : 1;

    const bonusInt = calcBonusAtributo(jogador.intelligence, multInt);
    const danoBruto = jogador.calcularDanoSkill(danoBase + bonusInt);

    pushCombatLog(`> 🔥 BOLA DE FOGO conjurada! (-${this.custoMana} MP)`);
    aquecerGeada(1, "Bola de Fogo");
    for (const inimigo of inimigos) {
      if (inimigo.life > 0) {
        const danoCausado = inimigo.receberDano(danoBruto);
        const lifesteal = jogador.aplicarRouboDeVida(danoCausado);
        let msg = `* ${inimigo.name} sofreu ${danoCausado} de dano mágico!`;
        if (lifesteal > 0) msg += ` (+${lifesteal} HP)`;
        pushCombatLog(msg);

        if (inimigo.life > 0) {
          const tickBurn = Math.max(3, Math.floor(danoCausado * 0.3));
          inimigo.adicionarCondicao({ nome: "Queimando", duracao: turnosQueimadura, danoOpcional: tickBurn });
          iluminarInimigoNoBreu(inimigo, "Bola de Fogo");
          registrarContrajogoSoberano(inimigo, "FOGO");
        }
      }
    }
    return true;
  }
}

export class PosturaDefensiva implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Postura Defensiva";
  descricao = "Reduz o dano recebido pelos próximos ataques inimigos.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "COMUM";
  custoEnergia = 15;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Duração: 1t ➔ 2t | Mitigação: 30% ➔ 40%";
    if (this.nivel === 2) return "Mitigação: 40% ➔ 50% | Concede +12 DEF adicional";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Postura Defensiva (${this.custoEnergia} EP).`);
      return false;
    }
    jogador.energy -= this.custoEnergia;

    const multDanoSofrido = this.nivel === 1 ? 0.70 : this.nivel === 2 ? 0.60 : 0.50;
    const duracao = this.nivel === 1 ? 1 : 2;
    const bonusDef = this.nivel === 3 ? 12 : 0;

    jogador.adicionarBuff({
      name: "Postura Defensiva",
      duration: duracao,
      apply: (p) => {
        p.danoSofridoMultiplier *= multDanoSofrido;
        p.defense += bonusDef;
        p.bloqueando = true;
      },
      remove: (p) => {
        p.danoSofridoMultiplier /= multDanoSofrido;
        p.defense -= bonusDef;
        p.bloqueando = false;
      },
    });

    const perc = Math.round((1 - multDanoSofrido) * 100);
    pushCombatLog(`> 🛡️ POSTURA DEFENSIVA: -${perc}% dano recebido${bonusDef > 0 ? ` e +${bonusDef} DEF` : ""} (${duracao}t).`);
    return true;
  }
}

export class Cura implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Cura Mágica";
  descricao = "Restaura Vida com magia — escala com Inteligência (INT). A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "COMUM";
  custoMana = 20;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Cura Base: 20 ➔ 32 | Escala INT: 20% ➔ 30%";
    if (this.nivel === 2) return "Cura Base: 32 ➔ 50 | Purifica 1 condição negativa";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Cura Mágica (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;

    const curaBase = Math.floor((this.nivel === 1 ? 20 : this.nivel === 2 ? 32 : 50) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.20 : 0.30;
    const bonusInt = calcBonusAtributo(jogador.intelligence, multInt);

    const hpAntes = jogador.life;
    jogador.curar(curaBase + bonusInt);
    const curadoReal = jogador.life - hpAntes;
    pushCombatLog(`> 🌿 CURA MÁGICA: +${curadoReal} HP restaurado!`);

    if (this.nivel === 3) {
      const negativos = ["Envenenado", "Sangrando", "Queimando", "Lentidão", "Amedrontado", "Vulnerável"];
      const idx = jogador.condicoes.findIndex((c) => negativos.includes(c.nome));
      if (idx !== -1) {
        const removido = jogador.condicoes.splice(idx, 1)[0]!;
        pushCombatLog(`* ✨ Purificou a condição [${removido.nome}]!`);
      }
    }

    return true;
  }
}

export class DrenarVida implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Drenar Vida";
  descricao = "Suga a força vital do alvo, convertendo o dano causado em Vida. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoMana = 15;
  alvoUnico = true;
  classeExclusiva = "Necromante";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 15 ➔ 22 | Escala INT: 18% ➔ 24%";
    if (this.nivel === 2) return "Dano Base: 22 ➔ 32 | Escala INT: 24% ➔ 30% | Cura: 100% ➔ 150%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Drenar Vida (${this.custoMana} MP).`);
      return false;
    }
    const inimigo = inimigos[alvoAtual];
    if (!inimigo) return false;

    jogador.mana -= this.custoMana;

    const danoBase = Math.floor((this.nivel === 1 ? 15 : this.nivel === 2 ? 22 : 32) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.18 : this.nivel === 2 ? 0.24 : 0.30;
    const multCura = this.nivel === 3 ? 1.5 : 1.0;

    const bonusInt = calcBonusAtributo(jogador.intelligence, multInt);
    const danoBruto = jogador.calcularDanoSkill(danoBase + bonusInt);
    const danoCausado = inimigo.receberDano(danoBruto);

    const hpAntes = jogador.life;
    jogador.curar(Math.floor(danoCausado * multCura));
    const curado = jogador.life - hpAntes;

    pushCombatLog(`> 🦇 DRENAR VIDA em ${inimigo.name}: ${danoCausado} de dano (+${curado} HP)!`);
    return true;
  }
}

export class FuriaBerserker implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Fúria Berserker";
  descricao = "Sacrifica Vida (20 ou 6% da Vida máx.) para ampliar brutalmente sua Força por alguns turnos.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoVida = 20;
  custoVidaPct = 0.06;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Bônus FOR: +8 ➔ +14 | Duração: 2t ➔ 3t";
    if (this.nivel === 2) return "Bônus FOR: +14 ➔ +20 | Reduz dano sofrido em 15%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    const custo = custoVidaDe(this, jogador);
    if (jogador.life <= custo) {
      pushCombatLog(`! Vida insuficiente para ativar Fúria Berserker (requer >${custo} HP).`);
      return false;
    }
    jogador.life -= custo;

    const duracao = this.nivel === 1 ? 2 : 3;
    const bonusStr = this.nivel === 1 ? 8 : this.nivel === 2 ? 14 : 20;
    const multDanoSofrido = this.nivel === 3 ? 0.85 : 1.0;

    jogador.adicionarBuff({
      name: "Fúria Berserker",
      duration: duracao,
      apply: (p) => {
        p.strength += bonusStr;
        p.danoSofridoMultiplier *= multDanoSofrido;
      },
      remove: (p) => {
        p.strength -= bonusStr;
        p.danoSofridoMultiplier /= multDanoSofrido;
      },
    });

    pushCombatLog(`> 🔥 FÚRIA BERSERKER (-${custo} HP): +${bonusStr} FOR por ${duracao} turnos!`);
    return true;
  }
}

export class RaioNegro implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Raio Negro";
  descricao = "Sacrifica Vida (12 ou 3% da Vida máx.) para disparar energia profana — escala com INT e Sorte. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoVida = 12;
  custoVidaPct = 0.03;
  alvoUnico = true;
  classeExclusiva = "Necromante";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 25 ➔ 35 | Escala INT: 15% ➔ 20% | Roubo de Vida: 15% ➔ 25%";
    if (this.nivel === 2) return "Dano Base: 35 ➔ 50 | Escala INT: 20% ➔ 25% | Roubo de Vida: 25% ➔ 35% | Aplica Sangrando (3t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvoAtual: number): boolean {
    const custo = custoVidaDe(this, jogador);
    if (jogador.life <= custo) {
      pushCombatLog(`! Vida insuficiente para Raio Negro (requer >${custo} HP).`);
      return false;
    }
    const inimigo = inimigos[alvoAtual];
    if (!inimigo) return false;

    jogador.life -= custo;

    const danoBase = Math.floor((this.nivel === 1 ? 25 : this.nivel === 2 ? 35 : 50) * escalaMagiaPorNivel(jogador));
    const lifestealExtra = this.nivel === 1 ? 0.15 : this.nivel === 2 ? 0.25 : 0.35;

    const bonusLck = calcBonusAtributo(jogador.luck, 0.15);
    const bonusInt = calcBonusAtributo(jogador.intelligence, this.nivel === 1 ? 0.15 : this.nivel === 2 ? 0.20 : 0.25);
    const danoBruto = jogador.calcularDanoSkill(danoBase + bonusLck + bonusInt);
    const danoCausado = inimigo.receberDano(danoBruto);

    let curaLifesteal = Math.floor(danoCausado * lifestealExtra);
    const multClima = multiplicadorCuraClima(jogador, jogador.emCombate);
    if (multClima !== 1.0 && curaLifesteal > 0) {
      curaLifesteal = Math.max(1, Math.floor(curaLifesteal * multClima));
    }
    jogador.life = Math.min(jogador.maxLife, jogador.life + curaLifesteal);
    const lifestealPassiva = jogador.aplicarRouboDeVida(danoCausado);
    const totalCura = curaLifesteal + lifestealPassiva;

    pushCombatLog(`> 🌑 RAIO NEGRO em ${inimigo.name}: ${danoCausado} de dano${totalCura > 0 ? ` (+${totalCura} HP)` : ""}!`);

    if (this.nivel === 3 && inimigo.life > 0) {
      const tickBleed = Math.max(4, Math.floor(danoCausado * 0.2));
      inimigo.adicionarCondicao({ nome: "Sangrando", duracao: 3, danoOpcional: tickBleed });
      pushCombatLog(`* 🩸 ${inimigo.name} está Sangrando (${tickBleed}/t por 3t)!`);
    }

    return true;
  }
}

export class Velocidade implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Velocidade";
  descricao = "Aumenta sua Destreza e amplia a janela de acerto do Parry.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "COMUM";
  custoEnergia = 15;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Bônus DES: +5 ➔ +10";
    if (this.nivel === 2) return "Duração: 2t ➔ 3t | Bônus DES: +10 ➔ +15";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Velocidade (${this.custoEnergia} EP).`);
      return false;
    }
    jogador.energy -= this.custoEnergia;

    const bonus = this.nivel === 1 ? 5 : this.nivel === 2 ? 10 : 15;
    const duracao = this.nivel === 3 ? 3 : 2;

    jogador.adicionarBuff({
      name: "Velocidade",
      duration: duracao,
      apply: (p) => {
        p.dexterity += bonus;
      },
      remove: (p) => {
        p.dexterity -= bonus;
      },
    });
    pushCombatLog(`> 💨 VELOCIDADE: +${bonus} DES e janela de Parry ampliada (${duracao}t)!`);
    return true;
  }
}

export class CortesFan implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Cortes em Leque";
  descricao = "Golpeia o alvo escolhido e atinge os inimigos adjacentes — escala com DES.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoEnergia = 25;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano: Arma x0.7 ➔ Arma x0.9 | Escala DES: 10% ➔ 15%";
    if (this.nivel === 2) return "Dano: Arma x0.9 ➔ Arma x1.1 | Escala DES: 15% ➔ 20% | Sangrando (2t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvoAtual: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Cortes em Leque (${this.custoEnergia} EP).`);
      return false;
    }
    jogador.energy -= this.custoEnergia;

    const multArma = this.nivel === 1 ? 0.7 : this.nivel === 2 ? 0.9 : 1.1;
    const multDes = this.nivel === 1 ? 0.10 : this.nivel === 2 ? 0.15 : 0.20;

    const danoBase = jogador.danoComArma() * multArma;
    const bonusDes = calcBonusAtributo(jogador.dexterity, multDes);
    const danoTotal = jogador.calcularDanoSkill(Math.floor(danoBase + bonusDes));

    pushCombatLog(`> ⚔️ CORTES EM LEQUE! (-${this.custoEnergia} EP)`);

    if (inimigos[alvoAtual]) this.aplicarDanoFan(jogador, inimigos[alvoAtual]!, danoTotal);
    if (alvoAtual - 1 >= 0 && inimigos[alvoAtual - 1]) {
      this.aplicarDanoFan(jogador, inimigos[alvoAtual - 1]!, Math.floor(danoTotal * 0.75));
    }
    if (alvoAtual + 1 < inimigos.length && inimigos[alvoAtual + 1]) {
      this.aplicarDanoFan(jogador, inimigos[alvoAtual + 1]!, Math.floor(danoTotal * 0.75));
    }

    return true;
  }

  private aplicarDanoFan(jogador: mainCharacter, inimigo: enemy, dano: number): void {
    if (inimigo.life <= 0) return;
    const causado = inimigo.receberDano(dano);
    const ls = jogador.aplicarRouboDeVida(causado);
    let msg = `* ${inimigo.name} sofreu ${causado} de corte.`;
    if (ls > 0) msg += ` (+${ls} HP)`;
    pushCombatLog(msg);

    if (this.nivel === 3 && inimigo.life > 0) {
      const bleed = Math.max(3, Math.floor(causado * 0.25));
      inimigo.adicionarCondicao({ nome: "Sangrando", duracao: 2, danoOpcional: bleed });
    }
  }
}

export class FuriaDescontrolada implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Fúria Descontrolada";
  descricao = "Sacrifica Vida (20 ou 12% da Vida máx.): Crítico garantido e dano extra neste combate, mas exaure no próximo.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "LENDARIA";
  custoVida = 20;
  custoVidaPct = 0.12;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Fixo: +15 ➔ +25 | Mitigação: 0% ➔ 15%";
    if (this.nivel === 2) return "Dano Fixo: +25 ➔ +40 | Mitigação: 15% ➔ 30% | +15% Roubo de Vida";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    const custo = custoVidaDe(this, jogador);
    if (jogador.life <= custo) {
      pushCombatLog(`! Vida insuficiente para Fúria Descontrolada (requer >${custo} HP).`);
      return false;
    }
    if (jogador.activeBuffs.some((b) => b.name === this.nome)) {
      pushCombatLog(`! Fúria Descontrolada já está ativa neste combate.`);
      return false;
    }

    jogador.life -= custo;

    const bonusFixo = this.nivel === 1 ? 15 : this.nivel === 2 ? 25 : 40;
    const danoSofridoMult = this.nivel === 1 ? 1.0 : this.nivel === 2 ? 0.85 : 0.70;
    const lifesteal = this.nivel === 3 ? 0.15 : 0;

    jogador.adicionarBuff({
      name: this.nome,
      duration: 999,
      apply: (p) => {
        p.bonusDanoFixo += bonusFixo;
        p.danoSofridoMultiplier *= danoSofridoMult;
        p.lifesteal += lifesteal;
      },
      remove: (p) => {
        p.bonusDanoFixo -= bonusFixo;
        p.danoSofridoMultiplier /= danoSofridoMult;
        p.lifesteal -= lifesteal;
      },
    });

    pushCombatLog(`> 🤬 FÚRIA DESCONTROLADA! Crítico garantido e +${bonusFixo} Dano até o fim da luta!`);
    return true;
  }
}

export class CancaoEnlouquecedora implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Canção Enlouquecedora";
  descricao = "Melodia caótica que faz os inimigos se golpearem e pode atordoá-los (50% por inimigo) — escala com INT e SOR.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoMana = 25;
  classeExclusiva = "Bardo";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano da Confusão +25% | Chance de Atordoar: 50% ➔ 60% | Aplica Vulnerável (2t)";
    if (this.nivel === 2) return "Atordoado: 1t ➔ 2t | Chance de Atordoar: 60% ➔ 70% | Dano da Confusão +50%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Canção Enlouquecedora (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;

    const escalaNivel = this.nivel === 1 ? 0.75 : this.nivel === 2 ? 1.0 : 1.25;
    const multAtributos = (1 + jogador.luck * 0.02 + jogador.intelligence * 0.02) * escalaNivel;
    const duracaoStun = this.nivel === 3 ? 2 : 1;

    pushCombatLog(`> 🎶 CANÇÃO ENLOUQUECEDORA ecoa pela sala!`);
    const vivos = inimigos.filter((i) => i.life > 0);
    for (let i = 0; i < vivos.length; i++) {
      const atacante = vivos[i]!;
      const vitima = vivos.length > 1 ? vivos[(i + 1) % vivos.length]! : atacante;
      const danoBruto = jogador.calcularDanoSkill(Math.max(5, Math.floor(atacante.attackPower * multAtributos)));
      const causado = vitima.receberDano(danoBruto);
      pushCombatLog(`* ${atacante.name} golpeia ${vitima.name} em delírio (${causado} dano)!`);
    }

    const chanceStun = this.nivel === 1 ? 0.5 : this.nivel === 2 ? 0.6 : 0.7;
    for (const ini of inimigos) {
      if (ini.life > 0) {
        if (Math.random() < chanceStun) ini.adicionarCondicao({ nome: "Atordoado", duracao: duracaoStun });
        if (this.nivel >= 2) {
          ini.adicionarCondicao({ nome: "Vulnerável", duracao: 2 });
        }
      }
    }
    return true;
  }
}

export class Evasivo implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Evasivo";
  descricao = "Passiva: mesmo falhando o Parry, concede chance de esquivar do ataque (escala com DES).";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "RARA";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Base Esquiva: 5% ➔ 10% | Teto: 35% ➔ 45%";
    if (this.nivel === 2) return "Base Esquiva: 10% ➔ 15% | Teto: 45% ➔ 55% | +15 EP ao esquivar";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }
}

export class EncantoDoBardo implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Encanto do Bardo";
  descricao = "Passiva Exclusiva (Bardo): chance por turno de fazer um inimigo trair os aliados e amplifica todas as curas recebidas.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "LENDARIA";
  classeExclusiva = "Bardo";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Chance Encanto: 5% ➔ 10% | Bônus de Cura: 1.25x ➔ 1.40x";
    if (this.nivel === 2) return "Chance Encanto: 10% ➔ 15% (1.3x Dano) | Bônus de Cura: 1.40x ➔ 1.60x";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }
}

export class DominioDaMorte implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Domínio da Morte";
  descricao = "Passiva Exclusiva (Necromante): dano ampliado contra mortos-vivos e chance de erguer inimigos abatidos como espectros aliados.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "LENDARIA";
  classeExclusiva = "Necromante";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Vs Mortos-Vivos: 1.5x ➔ 1.75x | Reviver: 20% ➔ 30% (75% HP)";
    if (this.nivel === 2) return "Vs Mortos-Vivos: 1.75x ➔ 2.0x | Reviver: 30% ➔ 40% (100% HP, +25% ATQ)";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }
}

export class VelocidadeSuperior implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Velocidade Superior";
  descricao = "Passiva Exclusiva (Keth): ao abater um inimigo, chance de agir novamente imediatamente (escala com DES).";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "UNICA";
  classeExclusiva = "Keth";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Chance Base: 5% ➔ 10% | Teto: 35% ➔ 45%";
    if (this.nivel === 2) return "Chance Base: 10% ➔ 15% | Teto: 45% ➔ 55% | +15 EP ao ativar";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }
}

export class MataGigantes implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Mata-Gigantes";
  descricao = "Golpe preciso que arranca porcentagem da Vida Máxima do alvo — escala com DES.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoEnergia = 35;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano MaxHP: 18% ➔ 22% | Escala DES: 12% ➔ 18%";
    if (this.nivel === 2) return "Dano MaxHP: 22% ➔ 28% | Aplica Vulnerável (3t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvoAtual: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Mata-Gigantes (${this.custoEnergia} EP).`);
      return false;
    }
    const inimigo = inimigos[alvoAtual];
    if (!inimigo) return false;

    jogador.energy -= this.custoEnergia;

    const percHp = this.nivel === 1 ? 0.18 : this.nivel === 2 ? 0.22 : 0.28;
    const multDes = this.nivel === 1 ? 0.12 : this.nivel === 2 ? 0.18 : 0.25;

    // Em Bosses, limita a fatia pura de MaxHP para manter o combate justo, somando o escalonamento
    const tetoHp = inimigo.isBoss ? 350 * this.nivel : 9999;
    const danoHp = Math.min(tetoHp, Math.floor(inimigo.maxLife * percHp));
    const bonusDes = calcBonusAtributo(jogador.dexterity, multDes);
    const danoBruto = jogador.calcularDanoSkill(danoHp + bonusDes);
    const causado = inimigo.receberDano(danoBruto);
    const ls = jogador.aplicarRouboDeVida(causado);

    pushCombatLog(`> 🗡️ MATA-GIGANTES em ${inimigo.name}: ${causado} de dano${ls > 0 ? ` (+${ls} HP)` : ""}!`);
    if (inimigo.life > 0) registrarContrajogoSoberano(inimigo, "MATA_GIGANTES");

    if (this.nivel === 3 && inimigo.life > 0) {
      inimigo.adicionarCondicao({ nome: "Vulnerável", duracao: 3 });
      pushCombatLog(`* 💔 ${inimigo.name} ficou Vulnerável (3t)!`);
    }

    return true;
  }
}

export class SorteDePrincipiante implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Sorte de Principiante";
  descricao = "Passiva: concede +1/+3/+5 de Sorte fixa e chance de ganhar um turno extra (+0,8% por SOR, até 25%).";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "COMUM";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Sorte Fixa: +1 ➔ +3 | Chance Base Turno Extra: 4% ➔ 7%";
    if (this.nivel === 2) return "Sorte Fixa: +3 ➔ +5 | Chance Base Turno Extra: 7% ➔ 10%";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }
}

export class RajadaMistica implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Rajada Mística";
  descricao = "Dispara múltiplos projéteis arcanos e recupera Mana por alvo distinto — escala com INT e SOR. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoMana = 15;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Projéteis: 2 ➔ 3 | Dano Base: 10 ➔ 14";
    if (this.nivel === 2) return "Dano Base: 14 ➔ 20 | Escala +50%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Rajada Mística (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;

    const hits = this.nivel === 1 ? 2 : 3;
    const danoBaseHit = Math.floor((this.nivel === 1 ? 10 : this.nivel === 2 ? 14 : 20) * escalaMagiaPorNivel(jogador));
    const multStatus = this.nivel === 3 ? 0.15 : 0.10;

    const bonusSorte = calcBonusAtributo(jogador.luck, multStatus);
    const bonusInt = calcBonusAtributo(jogador.intelligence, multStatus);
    const danoPorHit = jogador.calcularDanoSkill(danoBaseHit + bonusSorte + bonusInt);

    pushCombatLog(`> ✨ RAJADA MÍSTICA (${hits} projéteis)!`);
    const atingidos = new Set<enemy>();

    for (let i = 0; i < hits; i++) {
      const vivos = inimigos.filter((e) => e.life > 0);
      if (vivos.length === 0) break;

      const alvoAleatorio = vivos[Math.floor(Math.random() * vivos.length)]!;
      atingidos.add(alvoAleatorio);
      const causado = alvoAleatorio.receberDano(danoPorHit);
      const ls = jogador.aplicarRouboDeVida(causado);
      pushCombatLog(`* 🎯 Projétil atingiu ${alvoAleatorio.name}: ${causado} dano${ls > 0 ? ` (+${ls} HP)` : ""}.`);
    }

    if (atingidos.size > 0) {
      const manaRec = 5 * atingidos.size;
      jogador.mana = Math.min(jogador.maxMana, jogador.mana + manaRec);
      pushCombatLog(`* 💧 Recuperou +${manaRec} MP (${atingidos.size} alvo(s) distinto(s)).`);
    }

    return true;
  }
}

export class Relampago implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Relâmpago";
  descricao = "Descarga elétrica de alto dano que pode ricochetear e paralisar — escala com INT e SOR. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoMana = 25;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 25 ➔ 35 | 40% chance de encadear em 2º alvo";
    if (this.nivel === 2) return "Dano Base: 35 ➔ 48 | Encadeia garantido + 40% chance de Paralisar (1t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Relâmpago (${this.custoMana} MP).`);
      return false;
    }
    const inimigo = inimigos[alvoAtual];
    if (!inimigo) return false;

    jogador.mana -= this.custoMana;

    const danoBase = Math.floor((this.nivel === 1 ? 25 : this.nivel === 2 ? 35 : 48) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.20 : 0.30;

    const bonusInt = calcBonusAtributo(jogador.intelligence, multInt);
    const bonusSorte = calcBonusAtributo(jogador.luck, 0.10);
    const danoBruto = jogador.calcularDanoSkill(danoBase + bonusInt + bonusSorte);

    const causado = inimigo.receberDano(danoBruto);
    jogador.aplicarRouboDeVida(causado);
    pushCombatLog(`> ⚡ RELÂMPAGO em ${inimigo.name}: ${causado} de dano!`);

    if (this.nivel === 3 && inimigo.life > 0 && Math.random() <= 0.40) {
      inimigo.adicionarCondicao({ nome: "Paralisado", duracao: 1 });
      pushCombatLog(`* ⚡ ${inimigo.name} ficou Paralisado!`);
    }

    const outrosVivos = inimigos.filter((ini, idx) => idx !== alvoAtual && ini.life > 0);
    const chanceChain = this.nivel === 1 ? 0 : this.nivel === 2 ? 0.40 : 1.0;
    if (outrosVivos.length > 0 && Math.random() < chanceChain) {
      const segundo = outrosVivos[Math.floor(Math.random() * outrosVivos.length)]!;
      const causadoChain = segundo.receberDano(Math.floor(danoBruto * 0.6));
      jogador.aplicarRouboDeVida(causadoChain);
      pushCombatLog(`* ⚡ Ricocheteou em ${segundo.name}: ${causadoChain} de dano!`);
      if (this.nivel === 3 && segundo.life > 0 && Math.random() <= 0.40) {
        segundo.adicionarCondicao({ nome: "Paralisado", duracao: 1 });
      }
    }

    return true;
  }
}

export class Nevasca implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Nevasca";
  descricao = "Causa dano glacial em área e mantém uma tempestade congelante ativa por 3 turnos. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "LENDARIA";
  custoMana = 30;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 15 ➔ 22 | Escala INT: 15% ➔ 20%";
    if (this.nivel === 2) return "Dano Base: 22 ➔ 32 | Aplica Vulnerável (2t) em todos";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Nevasca (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;

    const danoBase = Math.floor((this.nivel === 1 ? 15 : this.nivel === 2 ? 22 : 32) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.15 : this.nivel === 2 ? 0.20 : 0.25;
    const bonusInt = calcBonusAtributo(jogador.intelligence, multInt);
    const danoBruto = jogador.calcularDanoSkill(danoBase + bonusInt);

    pushCombatLog(`> ❄️ NEVASCA cobre o campo de batalha!`);
    for (const ini of inimigos) {
      if (ini.life > 0) {
        const causado = ini.receberDano(danoBruto);
        jogador.aplicarRouboDeVida(causado);
        pushCombatLog(`* ${ini.name} sofreu ${causado} de dano glacial.`);
        if (ini.life > 0) registrarContrajogoSoberano(ini, "GELO");
        if (this.nivel === 3 && ini.life > 0) {
          ini.adicionarCondicao({ nome: "Vulnerável", duracao: 2 });
        }
      }
    }

    jogador.adicionarBuff({
      name: "Nevasca",
      duration: 3,
    });

    return true;
  }
}

export class GritoDeGuerra implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Grito de Guerra";
  descricao = "Aumenta todo o seu dano (arma e técnicas) por vários turnos, em troca de expor a guarda nos níveis iniciais.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoEnergia = 25;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Bônus Dano: +25% ➔ +35%";
    if (this.nivel === 2) return "Bônus Dano: +35% ➔ +50% | Duração: 3t ➔ 4t | Sem penalidade defensiva + chance de Amedrontar";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvoAtual: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Grito de Guerra (${this.custoEnergia} EP).`);
      return false;
    }
    jogador.energy -= this.custoEnergia;

    const duracao = this.nivel === 3 ? 4 : 3;
    const multDano = this.nivel === 1 ? 1.25 : this.nivel === 2 ? 1.35 : 1.50;
    const penalidadeDefesa = this.nivel === 3 ? 1.0 : 1.20;

    jogador.adicionarBuff({
      name: "Grito de Guerra",
      duration: duracao,
      apply: (p) => {
        p.multDanoArma *= multDano;
        p.multDanoSkill *= multDano;
        p.danoSofridoMultiplier *= penalidadeDefesa;
      },
      remove: (p) => {
        p.multDanoArma /= multDano;
        p.multDanoSkill /= multDano;
        p.danoSofridoMultiplier /= penalidadeDefesa;
      },
    });

    pushCombatLog(`> 🗣️ GRITO DE GUERRA: +${Math.round((multDano - 1) * 100)}% de dano por ${duracao} turnos!`);

    if (this.nivel === 3) {
      for (const ini of inimigos) {
        if (ini.life > 0 && !ini.isBoss && Math.random() <= 0.35) {
          ini.adicionarCondicao({ nome: "Amedrontado", duracao: 1 });
          pushCombatLog(`* 😨 ${ini.name} recuou Amedrontado!`);
        }
      }
    }

    return true;
  }
}

export class MestreDeArmas implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Mestre de Armas";
  descricao = "Passiva: +2/+4/+6 de dano fixo em arma e técnicas, e +4%/+7%/+10% no dano da arma.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "COMUM";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Fixo: +2 ➔ +4 | Dano da Arma: +4% ➔ +7%";
    if (this.nivel === 2) return "Dano Fixo: +4 ➔ +6 | Dano da Arma: +7% ➔ +10%";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }
}

export class Regeneracao implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Regeneração";
  descricao = "Passiva: restaura Vida a cada turno em combate (1,5%/2,5%/3,5% da Vida máx., mínimo 4/8/14).";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "RARA";
  desperta?: boolean;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Cura por Turno: 1,5% ➔ 2,5% da Vida máx. (mín. 4 ➔ 8)";
    if (this.nivel === 2) return "Cura por Turno: 2,5% ➔ 3,5% da Vida máx. (mín. 8 ➔ 14)";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvoAtual: number): boolean {
    return false;
  }

  onTurn(jogador: mainCharacter, _inimigos: enemy[]): void {
    const pct = this.nivel === 1 ? 0.015 : this.nivel === 2 ? 0.025 : 0.035;
    const minimo = this.nivel === 1 ? 4 : this.nivel === 2 ? 8 : 14;
    const cura = Math.max(minimo, Math.floor(jogador.maxLife * pct));
    const antes = jogador.life;
    jogador.curar(cura);
    const ganho = jogador.life - antes;
    if (ganho > 0) {
      pushCombatLog(`* 💚 [Regeneração] +${ganho} HP.`);
    }
    if (this.desperta) {
      const mp = Math.min(jogador.maxMana - jogador.mana, Math.floor(jogador.maxMana * 0.03));
      const ep = Math.min(jogador.maxEnergy - jogador.energy, Math.floor(jogador.maxEnergy * 0.03));
      jogador.mana += Math.max(0, mp);
      jogador.energy += Math.max(0, ep);
      if (mp > 0 || ep > 0) pushCombatLog(`* ✦ [Regeneração Desperta] +${Math.max(0, mp)} MP, +${Math.max(0, ep)} EP.`);
    }
  }
}

// =====================================================================
// HABILIDADES NOVAS (dez/2026) — calibradas em balanceamento.md
// =====================================================================

/** Rola crítico de técnica (×1.5); Fúria Descontrolada garante. */
function rolarCriticoSkill(jogador: mainCharacter, dano: number): { dano: number; crit: boolean } {
  const furia = jogador.activeBuffs.some((b) => b.name === "Fúria Descontrolada");
  if (furia || Math.random() <= jogador.taxaCritica) return { dano: Math.floor(dano * (1.5 + jogador.bonusDanoCritico)), crit: true };
  return { dano, crit: false };
}

export class GolpeDuplo implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Golpe Duplo";
  descricao = "Dois golpes rápidos no mesmo alvo; cada um pode ser crítico — escala com DES.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "COMUM";
  custoEnergia = 15;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano por golpe: Arma x0.5 ➔ x0.6 | Escala DES: 4% ➔ 5%";
    if (this.nivel === 2) return "Dano por golpe: Arma x0.6 ➔ x0.7 | Escala DES: 5% ➔ 6%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvo: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Golpe Duplo (${this.custoEnergia} EP).`);
      return false;
    }
    const inimigo = inimigos[alvo];
    if (!inimigo) return false;
    jogador.energy -= this.custoEnergia;
    const multArma = this.nivel === 1 ? 0.5 : this.nivel === 2 ? 0.6 : 0.7;
    const multDes = this.nivel === 1 ? 0.04 : this.nivel === 2 ? 0.05 : 0.06;
    const base = jogador.calcularDanoSkill(Math.floor(jogador.danoComArma() * multArma + calcBonusAtributo(jogador.dexterity, multDes)));
    const partes: string[] = [];
    for (let i = 0; i < 2 && inimigo.life > 0; i++) {
      const { dano, crit } = rolarCriticoSkill(jogador, base);
      const causado = inimigo.receberDano(dano);
      jogador.aplicarRouboDeVida(causado);
      if (crit) jogador.aoCriticar(inimigo, causado, inimigos);
      partes.push(`${causado}${crit ? " CRÍTICO" : ""}`);
      if (crit && inimigo.life > 0) iluminarInimigoNoBreu(inimigo, "Crítico");
    }
    pushCombatLog(`> ⚔️ GOLPE DUPLO em ${inimigo.name}: ${partes.join(" + ")} de dano!`);
    return true;
  }
}

export class SetaArcana implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Seta Arcana";
  descricao = "Projétil arcano barato e certeiro — escala com INT. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "COMUM";
  custoMana = 10;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 20 ➔ 28 | Escala INT: 10% ➔ 13%";
    if (this.nivel === 2) return "Dano Base: 28 ➔ 38 | Escala INT: 13% ➔ 16% | Devolve 5 MP ao abater";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvo: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Seta Arcana (${this.custoMana} MP).`);
      return false;
    }
    const inimigo = inimigos[alvo];
    if (!inimigo) return false;
    jogador.mana -= this.custoMana;
    const base = Math.floor((this.nivel === 1 ? 20 : this.nivel === 2 ? 28 : 38) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.10 : this.nivel === 2 ? 0.13 : 0.16;
    const causado = inimigo.receberDano(jogador.calcularDanoSkill(base + calcBonusAtributo(jogador.intelligence, multInt)));
    jogador.aplicarRouboDeVida(causado);
    let msg = `> 🔹 SETA ARCANA em ${inimigo.name}: ${causado} de dano!`;
    if (this.nivel === 3 && inimigo.life <= 0) {
      jogador.mana = Math.min(jogador.maxMana, jogador.mana + 5);
      msg += " (+5 MP)";
    }
    pushCombatLog(msg);
    return true;
  }
}

export class LaminaEnvenenada implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Lâmina Envenenada";
  descricao = "Corte com veneno que causa dano por vários turnos — escala com DES.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoEnergia = 20;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano: Arma x0.6 ➔ x0.75 | Veneno: 20% ➔ 25% do golpe por turno";
    if (this.nivel === 2) return "Dano: Arma x0.75 ➔ x0.9 | Veneno: 25% ➔ 30% por turno | Duração: 3t ➔ 4t";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvo: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Lâmina Envenenada (${this.custoEnergia} EP).`);
      return false;
    }
    const inimigo = inimigos[alvo];
    if (!inimigo) return false;
    jogador.energy -= this.custoEnergia;
    const multArma = this.nivel === 1 ? 0.6 : this.nivel === 2 ? 0.75 : 0.9;
    const multDes = this.nivel === 1 ? 0.10 : this.nivel === 2 ? 0.12 : 0.15;
    const dano = jogador.calcularDanoSkill(Math.floor(jogador.danoComArma() * multArma + calcBonusAtributo(jogador.dexterity, multDes)));
    const causado = inimigo.receberDano(dano);
    jogador.aplicarRouboDeVida(causado);
    pushCombatLog(`> 🗡️ LÂMINA ENVENENADA em ${inimigo.name}: ${causado} de dano!`);
    if (inimigo.life > 0) {
      const pct = this.nivel === 1 ? 0.20 : this.nivel === 2 ? 0.25 : 0.30;
      const duracao = this.nivel === 3 ? 4 : 3;
      inimigo.adicionarCondicao({ nome: "Envenenado", duracao, danoOpcional: Math.max(3, Math.floor(causado * pct)) });
      pushCombatLog(`* 🤢 ${inimigo.name} foi envenenado (${duracao}t).`);
    }
    return true;
  }
}

export class BarreiraArcana implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Barreira Arcana";
  descricao = "Escudo de mana que reduz o dano recebido por vários turnos.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "RARA";
  custoMana = 25;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Mitigação: 30% ➔ 40% | Duração: 2t ➔ 3t";
    if (this.nivel === 2) return "Mitigação: 40% ➔ 50% | Cura 4% da Vida máx. por turno ativa";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, _inimigos: enemy[], _alvo: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Barreira Arcana (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;
    const mult = this.nivel === 1 ? 0.70 : this.nivel === 2 ? 0.60 : 0.50;
    const duracao = this.nivel === 1 ? 2 : 3;
    const curaTurno = this.nivel === 3 ? 0.04 : 0;
    jogador.adicionarBuff({
      name: "Barreira Arcana",
      duration: duracao,
      apply: (p) => { p.danoSofridoMultiplier *= mult; },
      remove: (p) => { p.danoSofridoMultiplier /= mult; },
      ...(curaTurno > 0 ? { onTurn: (p: mainCharacter) => { p.curar(Math.floor(p.maxLife * curaTurno)); } } : {}),
    });
    pushCombatLog(`> 🔷 BARREIRA ARCANA: -${Math.round((1 - mult) * 100)}% de dano recebido por ${duracao} turnos.`);
    return true;
  }
}

export class Execucao implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Execução";
  descricao = "Golpe brutal que causa dano dobrado em alvos feridos (abaixo de 35% da Vida) — escala com FOR.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoEnergia = 30;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano: Arma x1.0 ➔ x1.2 | Escala FOR: 12% ➔ 15%";
    if (this.nivel === 2) return "Dano: Arma x1.2 ➔ x1.4 | Alvo ferido: 35% ➔ 40% da Vida e dano x2 ➔ x2.5";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvo: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Execução (${this.custoEnergia} EP).`);
      return false;
    }
    const inimigo = inimigos[alvo];
    if (!inimigo) return false;
    jogador.energy -= this.custoEnergia;
    const multArma = this.nivel === 1 ? 1.0 : this.nivel === 2 ? 1.2 : 1.4;
    const multStr = this.nivel === 1 ? 0.12 : this.nivel === 2 ? 0.15 : 0.18;
    const limiar = this.nivel === 3 ? 0.40 : 0.35;
    const multFerido = this.nivel === 3 ? 2.5 : 2.0;
    const ferido = inimigo.life <= inimigo.maxLife * limiar;
    let dano = jogador.calcularDanoSkill(Math.floor(jogador.danoComArma() * multArma + calcBonusAtributo(jogador.strength, multStr)));
    if (ferido) dano = Math.floor(dano * multFerido);
    const causado = inimigo.receberDano(dano);
    jogador.aplicarRouboDeVida(causado);
    let msg = `> 🪓 EXECUÇÃO${ferido ? " (alvo ferido!)" : ""} em ${inimigo.name}: ${causado} de dano!`;
    if (inimigo.life <= 0) {
      const devolve = Math.floor(this.custoEnergia / 2);
      jogador.energy = Math.min(jogador.maxEnergy, jogador.energy + devolve);
      msg += ` (+${devolve} EP)`;
    }
    pushCombatLog(msg);
    return true;
  }
}

export class MaldicaoAncestral implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Maldição Ancestral";
  descricao = "Amaldiçoa todos os inimigos: ficam Vulneráveis (+25% de dano sofrido) e Envenenados — escala com INT. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "EPICA";
  custoMana = 25;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Veneno Base: 5 ➔ 7 | Vulnerável: 2t ➔ 3t";
    if (this.nivel === 2) return "Veneno Base: 7 ➔ 9 | Escala INT: 6% ➔ 7%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvo: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Maldição Ancestral (${this.custoMana} MP).`);
      return false;
    }
    jogador.mana -= this.custoMana;
    const base = Math.floor((this.nivel === 1 ? 5 : this.nivel === 2 ? 7 : 9) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 3 ? 0.07 : 0.06;
    const tick = Math.max(3, jogador.calcularDanoSkill(base + calcBonusAtributo(jogador.intelligence, multInt)));
    const durVuln = this.nivel === 1 ? 2 : 3;
    pushCombatLog(`> 💀 MALDIÇÃO ANCESTRAL! (${tick} de veneno por turno, Vulnerável ${durVuln}t)`);
    for (const ini of inimigos) {
      if (ini.life <= 0) continue;
      ini.adicionarCondicao({ nome: "Vulnerável", duracao: durVuln });
      ini.adicionarCondicao({ nome: "Envenenado", duracao: 3, danoOpcional: tick });
    }
    return true;
  }
}

export class LaminaFantasma implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Lâmina Fantasma";
  descricao = "Você se multiplica e golpeia todos os inimigos; cada golpe pode ser crítico — escala com DES.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "LENDARIA";
  custoEnergia = 40;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano: Arma x1.0 ➔ x1.2 | Escala DES: 12% ➔ 15%";
    if (this.nivel === 2) return "Dano: Arma x1.2 ➔ x1.5 | Escala DES: 15% ➔ 20%";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvo: number): boolean {
    if (jogador.energy < this.custoEnergia) {
      pushCombatLog(`! Energia insuficiente para Lâmina Fantasma (${this.custoEnergia} EP).`);
      return false;
    }
    jogador.energy -= this.custoEnergia;
    const multArma = this.nivel === 1 ? 1.0 : this.nivel === 2 ? 1.2 : 1.5;
    const multDes = this.nivel === 1 ? 0.12 : this.nivel === 2 ? 0.15 : 0.20;
    const base = jogador.calcularDanoSkill(Math.floor(jogador.danoComArma() * multArma + calcBonusAtributo(jogador.dexterity, multDes)));
    pushCombatLog(`> 👥 LÂMINA FANTASMA! (-${this.custoEnergia} EP)`);
    for (const ini of inimigos) {
      if (ini.life <= 0) continue;
      const { dano, crit } = rolarCriticoSkill(jogador, base);
      const causado = ini.receberDano(dano);
      if (crit) jogador.aoCriticar(ini, causado, inimigos);
      const ls = jogador.aplicarRouboDeVida(causado);
      pushCombatLog(`* ${ini.name} sofreu ${causado}${crit ? " CRÍTICO" : ""} de dano${ls > 0 ? ` (+${ls} HP)` : ""}.`);
      if (crit && ini.life > 0) iluminarInimigoNoBreu(ini, "Crítico");
    }
    return true;
  }
}

export class Cometa implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Cometa";
  descricao = "Invoca um cometa sobre o alvo; a explosão atinge os demais com 40% do dano — escala com INT e SOR. A base cresce +10% por nível do herói.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "LENDARIA";
  custoMana = 45;
  alvoUnico = true;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Dano Base: 50 ➔ 70 | Escala INT: 30% ➔ 35%";
    if (this.nivel === 2) return "Dano Base: 70 ➔ 95 | Escala INT: 35% ➔ 40% | Queima o alvo (2t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], alvo: number): boolean {
    if (jogador.mana < this.custoMana) {
      pushCombatLog(`! Mana insuficiente para Cometa (${this.custoMana} MP).`);
      return false;
    }
    const inimigo = inimigos[alvo];
    if (!inimigo) return false;
    jogador.mana -= this.custoMana;
    const base = Math.floor((this.nivel === 1 ? 50 : this.nivel === 2 ? 70 : 95) * escalaMagiaPorNivel(jogador));
    const multInt = this.nivel === 1 ? 0.30 : this.nivel === 2 ? 0.35 : 0.40;
    const dano = jogador.calcularDanoSkill(base + calcBonusAtributo(jogador.intelligence, multInt) + calcBonusAtributo(jogador.luck, 0.10));
    const causado = inimigo.receberDano(dano);
    jogador.aplicarRouboDeVida(causado);
    pushCombatLog(`> ☄️ COMETA em ${inimigo.name}: ${causado} de dano!`);
    aquecerGeada(1, "Cometa");
    if (inimigo.life > 0) {
      registrarContrajogoSoberano(inimigo, "FOGO");
      if (this.nivel === 3) inimigo.adicionarCondicao({ nome: "Queimando", duracao: 2, danoOpcional: Math.max(5, Math.floor(causado * 0.15)) });
    }
    for (const ini of inimigos) {
      if (ini === inimigo || ini.life <= 0) continue;
      const c = ini.receberDano(Math.floor(dano * 0.4));
      pushCombatLog(`* 💥 Estilhaços atingem ${ini.name}: ${c} de dano.`);
    }
    return true;
  }
}

export class RenascerDasCinzas implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Renascer das Cinzas";
  descricao = "Passiva: uma vez por combate, ao receber um golpe fatal você resiste e recupera parte da Vida.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "LENDARIA";
  /** Reiniciado no começo de cada combate (Controller). */
  usadoNoCombate = false;
  /** Desperta: um segundo renascer por combate. */
  segundoUsoNoCombate = false;
  desperta?: boolean;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Vida ao renascer: 15% ➔ 25% da Vida máx.";
    if (this.nivel === 2) return "Vida ao renascer: 25% ➔ 35% | Remove condições negativas";
    return "Nível Máximo";
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvo: number): boolean {
    return false;
  }

  /** Chamado quando a Vida chega a 0. Retorna true se o herói renasceu. */
  tentarRenascer(jogador: mainCharacter): boolean {
    if (jogador.life > 0) return false;
    if (this.usadoNoCombate) {
      if (!this.desperta || this.segundoUsoNoCombate) return false;
      this.segundoUsoNoCombate = true;
    }
    this.usadoNoCombate = true;
    const pct = this.nivel === 1 ? 0.15 : this.nivel === 2 ? 0.25 : 0.35;
    jogador.life = Math.max(1, Math.floor(jogador.maxLife * pct));
    if (this.nivel === 3) jogador.condicoes = [];
    pushCombatLog(`* 🔥 [Renascer das Cinzas] Você se ergue das cinzas com ${jogador.life} HP!`);
    return true;
  }
}

export class JuizoFinal implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Juízo Final";
  descricao = "Consome TODA a sua Mana e Energia (mínimo 40) e descarrega em todos os inimigos: dano = recursos gastos × multiplicador + dano da arma.";
  tipo = "ATIVA" as const;
  raridade: Raridade = "UNICA";
  custoTexto = "Toda MP + EP";

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Multiplicador: x0.7 ➔ x0.85";
    if (this.nivel === 2) return "Multiplicador: x0.85 ➔ x1.0 | Atordoa inimigos comuns sobreviventes (1t)";
    return "Nível Máximo";
  }

  usar(jogador: mainCharacter, inimigos: enemy[], _alvo: number): boolean {
    const gasto = Math.floor(Math.max(0, jogador.mana) + Math.max(0, jogador.energy));
    if (gasto < 40) {
      pushCombatLog(`! Juízo Final exige ao menos 40 de Mana + Energia (você tem ${gasto}).`);
      return false;
    }
    jogador.mana = 0;
    jogador.energy = 0;
    const mult = this.nivel === 1 ? 0.7 : this.nivel === 2 ? 0.85 : 1.0;
    const dano = jogador.calcularDanoSkill(Math.floor(gasto * mult) + jogador.danoComArma());
    pushCombatLog(`> ⚖️ JUÍZO FINAL! (${gasto} de Mana + Energia consumidos)`);
    for (const ini of inimigos) {
      if (ini.life <= 0) continue;
      const causado = ini.receberDano(dano);
      jogador.aplicarRouboDeVida(causado);
      pushCombatLog(`* ${ini.name} sofreu ${causado} de dano.`);
      if (this.nivel === 3 && ini.life > 0 && !ini.isBoss) ini.adicionarCondicao({ nome: "Atordoado", duracao: 1 });
    }
    return true;
  }
}

export class EcoPrimordial implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Eco Primordial";
  descricao = "Passiva: ao usar uma habilidade ativa, chance de ela se repetir de graça logo em seguida.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "UNICA";
  desperta?: boolean;

  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Chance de Eco: 20% ➔ 25%";
    if (this.nivel === 2) return "Chance de Eco: 25% ➔ 30%";
    return "Nível Máximo";
  }

  get chance(): number {
    return this.nivel === 1 ? 0.20 : this.nivel === 2 ? 0.25 : 0.30;
  }

  usar(_jogador: mainCharacter, _inimigos: enemy[], _alvo: number): boolean {
    return false;
  }
}

// =================================================================
// FASE 6 — Cartas MÍTICAS (só no Arcano e na Calamidade): mudam regras
// =================================================================
export class ContragolpePerfeito implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Contragolpe Perfeito";
  descricao = "Passiva Mítica: cada defesa PERFEITA dispara um contra-ataque no atacante.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "MITICA";
  get pct(): number { return this.nivel === 1 ? 0.5 : this.nivel === 2 ? 0.75 : 1.0; }
  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Contra-ataque: 50% ➔ 75% do dano da arma";
    if (this.nivel === 2) return "Contra-ataque: 75% ➔ 100% do dano da arma";
    return "Nível Máximo";
  }
  usar(): boolean { return false; }
}

export class OlhoDaTempestade implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Olho da Tempestade";
  descricao = "Passiva Mítica: seus críticos ricocheteiam em todos os outros inimigos.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "MITICA";
  get pct(): number { return this.nivel === 1 ? 0.3 : this.nivel === 2 ? 0.45 : 0.6; }
  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Ricochete: 30% ➔ 45% do dano do crítico";
    if (this.nivel === 2) return "Ricochete: 45% ➔ 60% do dano do crítico";
    return "Nível Máximo";
  }
  usar(): boolean { return false; }
}

export class EcoInfinito implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Eco Infinito";
  descricao = "Passiva Mítica: chance de Eco nas habilidades ativas, e um Eco pode ecoar de novo (até 3 seguidos).";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "MITICA";
  get chance(): number { return this.nivel === 1 ? 0.10 : this.nivel === 2 ? 0.15 : 0.20; }
  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Chance de Eco: +10% ➔ +15%";
    if (this.nivel === 2) return "Chance de Eco: +15% ➔ +20%";
    return "Nível Máximo";
  }
  usar(): boolean { return false; }
}

export class SangueFrio implements Habilidade {
  nivel: 1 | 2 | 3 = 1;
  nome = "Sangue Frio";
  descricao = "Passiva Mítica: a Ruptura não te atinge, e cada defesa PERFEITA devolve Mana.";
  tipo = "PASSIVA" as const;
  raridade: Raridade = "MITICA";
  get mana(): number { return this.nivel === 1 ? 4 : this.nivel === 2 ? 6 : 8; }
  getUpgradeDescricao(): string {
    if (this.nivel === 1) return "Mana por PERFEITO: 4 ➔ 6";
    if (this.nivel === 2) return "Mana por PERFEITO: 6 ➔ 8";
    return "Nível Máximo";
  }
  usar(): boolean { return false; }
}

// =================================================================
// FASE 6 — Habilidades DESPERTAS (nível 4): um efeito novo, não só números
// =================================================================
const vivosMenos = (inimigos: enemy[], exceto?: enemy) => inimigos.filter((i) => i.life > 0 && i !== exceto);
const golpeExtra = (jogador: mainCharacter, alvo: enemy | undefined, pctArma: number, rotulo: string) => {
  if (!alvo || alvo.life <= 0) return;
  const causado = alvo.receberDano(jogador.calcularDanoSkill(Math.max(1, Math.floor(jogador.danoComArma() * pctArma))));
  jogador.aplicarRouboDeVida(causado);
  pushCombatLog(`* ✦ [Desperta] ${rotulo}: ${causado} de dano em ${alvo.name}.`);
};
const condicaoEmTodos = (inimigos: enemy[], nome: TipoCondicao, duracao: number, rotulo: string, dano?: number) => {
  const alvos = vivosMenos(inimigos);
  if (alvos.length === 0) return;
  for (const i of alvos) i.adicionarCondicao(dano !== undefined ? { nome, duracao, danoOpcional: dano } : { nome, duracao });
  pushCombatLog(`* ✦ [Desperta] ${rotulo}`);
};
const limparCondicoesNegativas = (jogador: mainCharacter, rotulo: string) => {
  const n = jogador.condicoes.length;
  jogador.condicoes = [];
  pushCombatLog(`* ✦ [Desperta] ${rotulo}${n > 0 ? ` (${n} condição${n > 1 ? "ões" : ""} removida${n > 1 ? "s" : ""})` : ""}.`);
};

interface EfeitoDesperta {
  efeito: string;
  /** Roda logo depois de a habilidade ativa ser usada com sucesso. */
  aposUsar?: (jogador: mainCharacter, inimigos: enemy[], alvo: number) => void;
}

/** Habilidades que podem Despertar. Passivas despertas são tratadas onde a passiva age (Controller/classe). */
export const DESPERTAS: Record<string, EfeitoDesperta> = {
  "Golpe Forte": { efeito: "O alvo fica Vulnerável por 2 turnos.", aposUsar: (j, ini, a) => { const t = ini[a]; if (t && t.life > 0) { t.adicionarCondicao({ nome: "Vulnerável", duracao: 2 }); pushCombatLog(`* ✦ [Desperta] ${t.name} ficou Vulnerável (2t).`); } } },
  "Bola de Fogo": { efeito: "Deixa uma poça em chamas: todos os inimigos ficam Queimando por 2 turnos.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Queimando", 2, "A poça em chamas incendeia todos os inimigos (2t).", Math.max(6, Math.floor(j.calcularDanoSkill(j.danoComArma()) * 0.12))) },
  "Drenar Vida": { efeito: "Também recupera 10% da sua Mana máxima.", aposUsar: (j) => { const g = Math.min(j.maxMana - j.mana, Math.floor(j.maxMana * 0.10)); j.mana += g; pushCombatLog(`* ✦ [Desperta] Drenar Vida também drenou mana (+${g} MP).`); } },
  "Fúria Berserker": { efeito: "Ao ativar, recupera 12% da Vida máxima.", aposUsar: (j) => { const a = j.life; j.curar(Math.floor(j.maxLife * 0.12)); pushCombatLog(`* ✦ [Desperta] A fúria fecha suas feridas (+${j.life - a} HP).`); } },
  "Postura Defensiva": { efeito: "Remove suas condições negativas e devolve 10 EP.", aposUsar: (j) => { j.energy = Math.min(j.maxEnergy, j.energy + 10); limparCondicoesNegativas(j, "Postura firme (+10 EP)"); } },
  "Cura Mágica": { efeito: "Remove todas as suas condições negativas.", aposUsar: (j) => limparCondicoesNegativas(j, "A cura purifica seu corpo") },
  "Raio Negro": { efeito: "O alvo fica Amedrontado por 1 turno (chefes resistem).", aposUsar: (j, ini, a) => { const t = ini[a]; if (t && t.life > 0) { t.adicionarCondicao({ nome: "Amedrontado", duracao: 1 }); pushCombatLog(`* ✦ [Desperta] O Raio Negro aterroriza ${t.name}.`); } } },
  "Velocidade": { efeito: "Ao ativar, recupera 20 EP.", aposUsar: (j) => { j.energy = Math.min(j.maxEnergy, j.energy + 20); pushCombatLog(`* ✦ [Desperta] Velocidade: +20 EP.`); } },
  "Cortes em Leque": { efeito: "Todos os inimigos ficam Sangrando por 2 turnos.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Sangrando", 2, "Os cortes abrem feridas em todos (Sangrando 2t).", Math.max(4, Math.floor(j.danoComArma() * 0.1))) },
  "Fúria Descontrolada": { efeito: "Ao ativar, recupera 10% da Vida máxima.", aposUsar: (j) => { const a = j.life; j.curar(Math.floor(j.maxLife * 0.10)); pushCombatLog(`* ✦ [Desperta] +${j.life - a} HP.`); } },
  "Canção Enlouquecedora": { efeito: "Todos os inimigos ficam Vulneráveis por 2 turnos.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Vulnerável", 2, "A canção expõe todos os inimigos (Vulnerável 2t).") },
  "Mata-Gigantes": { efeito: "O alvo fica Vulnerável por 2 turnos.", aposUsar: (j, ini, a) => { const t = ini[a]; if (t && t.life > 0) { t.adicionarCondicao({ nome: "Vulnerável", duracao: 2 }); pushCombatLog(`* ✦ [Desperta] ${t.name} ficou Vulnerável (2t).`); } } },
  "Rajada Mística": { efeito: "Todos os inimigos ficam Vulneráveis por 1 turno.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Vulnerável", 1, "Os projéteis rompem as defesas (Vulnerável 1t).") },
  "Relâmpago": { efeito: "Um segundo inimigo também fica Paralisado por 1 turno.", aposUsar: (j, ini, a) => { const outros = vivosMenos(ini, ini[a]); const t = outros[Math.floor(Math.random() * outros.length)]; if (t) { t.adicionarCondicao({ nome: "Paralisado", duracao: 1 }); pushCombatLog(`* ✦ [Desperta] O raio salta para ${t.name}: Paralisado (1t).`); } } },
  "Nevasca": { efeito: "Todos os inimigos ficam Vulneráveis por 1 turno.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Vulnerável", 1, "O gelo racha as defesas (Vulnerável 1t).") },
  "Grito de Guerra": { efeito: "Remove suas condições negativas.", aposUsar: (j) => limparCondicoesNegativas(j, "O grito te liberta") },
  "Golpe Duplo": { efeito: "Desfere um terceiro golpe (60% do dano da arma).", aposUsar: (j, ini, a) => golpeExtra(j, ini[a]?.life ? ini[a] : vivosMenos(ini)[0], 0.6, "Terceiro golpe") },
  "Seta Arcana": { efeito: "A seta ricocheteia em outro inimigo (60% do dano da arma).", aposUsar: (j, ini, a) => { const o = vivosMenos(ini, ini[a]); golpeExtra(j, o[Math.floor(Math.random() * o.length)], 0.6, "Ricochete"); } },
  "Lâmina Envenenada": { efeito: "O alvo também fica Vulnerável por 2 turnos.", aposUsar: (j, ini, a) => { const t = ini[a]; if (t && t.life > 0) { t.adicionarCondicao({ nome: "Vulnerável", duracao: 2 }); pushCombatLog(`* ✦ [Desperta] O veneno amolece ${t.name} (Vulnerável 2t).`); } } },
  "Barreira Arcana": { efeito: "Ao ativar, recupera 15 de Mana.", aposUsar: (j) => { j.mana = Math.min(j.maxMana, j.mana + 15); pushCombatLog(`* ✦ [Desperta] Barreira Arcana: +15 MP.`); } },
  "Execução": { efeito: "Se o alvo morrer, recupera 15% da Vida e 20 EP.", aposUsar: (j, ini, a) => { const t = ini[a]; if (t && t.life <= 0) { const v = j.life; j.curar(Math.floor(j.maxLife * 0.15)); j.energy = Math.min(j.maxEnergy, j.energy + 20); pushCombatLog(`* ✦ [Desperta] Execução cumprida: +${j.life - v} HP, +20 EP.`); } } },
  "Maldição Ancestral": { efeito: "Todos os inimigos ficam Amedrontados por 1 turno (chefes resistem).", aposUsar: (j, ini) => condicaoEmTodos(ini, "Amedrontado", 1, "A maldição se espalha (Amedrontado 1t).") },
  "Lâmina Fantasma": { efeito: "Um golpe fantasma extra no alvo (50% do dano da arma).", aposUsar: (j, ini, a) => golpeExtra(j, ini[a]?.life ? ini[a] : vivosMenos(ini)[0], 0.5, "Golpe fantasma") },
  "Cometa": { efeito: "A cratera arde: todos os inimigos ficam Queimando por 2 turnos.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Queimando", 2, "A cratera em chamas queima todos (2t).", Math.max(8, Math.floor(j.calcularDanoSkill(j.danoComArma()) * 0.15))) },
  "Juízo Final": { efeito: "Os sobreviventes ficam Vulneráveis por 2 turnos.", aposUsar: (j, ini) => condicaoEmTodos(ini, "Vulnerável", 2, "O julgamento expõe os sobreviventes (Vulnerável 2t).") },
  // Passivas: o efeito desperto age onde a passiva age
  "Renascer das Cinzas": { efeito: "Pode renascer 2 vezes por combate." },
  "Eco Primordial": { efeito: "Um Eco pode ecoar de novo (até 3 seguidos)." },
  "Regeneração": { efeito: "Também regenera 3% da Mana e da Energia por turno." },
};

/** A habilidade está no nível 3 e tem um efeito desperto ainda não liberado. */
export function podeDespertar(h: Habilidade): boolean {
  return h.nivel === 3 && !h.desperta && !!DESPERTAS[h.nome];
}

/** Aplica o efeito desperto de uma habilidade ativa (chamado após um uso bem-sucedido). */
export function aplicarDesperta(h: Habilidade, jogador: mainCharacter, inimigos: enemy[], alvo: number): void {
  if (!h.desperta) return;
  DESPERTAS[h.nome]?.aposUsar?.(jogador, inimigos, alvo);
}

/** Cria sempre novas instâncias v1 para evitar que upgrades vazem entre runs diferentes. */
export function criarCatalogoHabilidades(): Habilidade[] {
  return [
    new GolpeForte(),
    new BolaDeFogo(),
    new DrenarVida(),
    new FuriaBerserker(),
    new PosturaDefensiva(),
    new Cura(),
    new RaioNegro(),
    new Velocidade(),
    new CortesFan(),
    new FuriaDescontrolada(),
    new CancaoEnlouquecedora(),
    new Evasivo(),
    new EncantoDoBardo(),
    new DominioDaMorte(),
    new MataGigantes(),
    new SorteDePrincipiante(),
    new RajadaMistica(),
    new VelocidadeSuperior(),
    new Relampago(),
    new Nevasca(),
    new GritoDeGuerra(),
    new MestreDeArmas(),
    new Regeneracao(),
    new GolpeDuplo(),
    new SetaArcana(),
    new LaminaEnvenenada(),
    new BarreiraArcana(),
    new Execucao(),
    new MaldicaoAncestral(),
    new LaminaFantasma(),
    new Cometa(),
    new RenascerDasCinzas(),
    new JuizoFinal(),
    new EcoPrimordial(),
    new ContragolpePerfeito(),
    new OlhoDaTempestade(),
    new EcoInfinito(),
    new SangueFrio(),
  ];
}

export const TODAS_HABILIDADES: Habilidade[] = criarCatalogoHabilidades();

// Sorteio ponderado por nível e Sorte, instanciando skills frescas (nível 1)
export function sortearTresHabilidades(
  nivel: number,
  habilidadesAprendidas: Habilidade[] = [],
  classeJogador: string = "",
  luck: number = 0,
  /** Fase 6: chance (0–100) de carta MÍTICA (Arcano e Calamidade); 0 tira as Míticas do sorteio. */
  chanceMitica: number = 0,
): Habilidade[] {
  const nomesAprendidos = new Set(habilidadesAprendidas.map((h) => h.nome));

  // As 3 passivas exclusivas de classe já começam equipadas na respectiva classe e não entram no gacha
  const passivasIniciaisDeClasse = new Set(["Encanto do Bardo", "Domínio da Morte", "Velocidade Superior"]);

  const pool = criarCatalogoHabilidades()
    .filter(
      (h) =>
        !nomesAprendidos.has(h.nome) &&
        !passivasIniciaisDeClasse.has(h.nome) &&
        (!h.classeExclusiva || h.classeExclusiva === classeJogador) &&
        (h.raridade !== "MITICA" || chanceMitica > 0),
    )
    .sort(() => Math.random() - 0.5);

  const bonusSorte = Math.min(15, Math.max(0, luck) * 0.6);
  const opcoes: Habilidade[] = [];

  for (let i = 0; i < 3; i++) {
    if (pool.length === 0) break;
    let raridadeAlvo: Raridade = "COMUM";
    const roll = Math.random() * 100;

    if (chanceMitica > 0 && nivel >= 6 && Math.random() * 100 <= chanceMitica + bonusSorte * 0.1) {
      raridadeAlvo = "MITICA";
    } else if (nivel >= 15 && roll <= 1.5 + bonusSorte * 0.15) {
      raridadeAlvo = "UNICA";
    } else if (nivel >= 10 && roll <= 5 + bonusSorte * 0.4) {
      raridadeAlvo = "LENDARIA";
    } else if (nivel >= 5 && roll <= 18 + bonusSorte) {
      raridadeAlvo = "EPICA";
    } else if (nivel >= 2 && roll <= 40 + bonusSorte) {
      raridadeAlvo = "RARA";
    }

    let indexAchado = pool.findIndex((h) => h.raridade === raridadeAlvo);
    // Sem Mítica sorteada, a carta comum do sorteio não pode cair numa Mítica por acidente
    if (indexAchado === -1 && raridadeAlvo === "MITICA") indexAchado = pool.findIndex((h) => h.raridade === "LENDARIA");
    if (indexAchado === -1) indexAchado = pool.findIndex((h) => h.raridade !== "MITICA");
    if (indexAchado === -1 && raridadeAlvo === "UNICA") indexAchado = pool.findIndex((h) => h.raridade === "LENDARIA");
    if (indexAchado === -1 && (raridadeAlvo === "UNICA" || raridadeAlvo === "LENDARIA")) indexAchado = pool.findIndex((h) => h.raridade === "EPICA");
    if (indexAchado === -1 && (raridadeAlvo === "UNICA" || raridadeAlvo === "LENDARIA" || raridadeAlvo === "EPICA")) {
      indexAchado = pool.findIndex((h) => h.raridade === "RARA");
    }
    if (indexAchado === -1) indexAchado = 0;

    opcoes.push(pool[indexAchado]!);
    pool.splice(indexAchado, 1);
  }
  return opcoes;
}
