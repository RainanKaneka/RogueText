// scripts/simularDificuldades.ts — Fase 7 do dificuldades.md: simulação de ajuste.
//
// Roda cada dificuldade contra builds de referência usando as fórmulas REAIS do jogo
// (herói, armas, refino, Grau, Juramentos, runas, inimigos, multiplicadores de dificuldade)
// e confere as metas do documento (seções 3, 7 e 8.7).
//
//   npm run simular                       → Reino das Trevas (a expedição da seção 7), 1500 runs por célula
//   npm run simular -- --exp ancient_dungeon --runs 3000 --seed 7
//
// O que é modelado de forma abstrata (fica explícito na saída):
//   • Só ataques básicos (com crítico). Habilidades entram como o multiplicador "extra" da build.
//   • A defesa ativa vira probabilidades PERFEITO / PARCIAL / FALHA por perfil de jogador.
//   • Afixos: cada um soma +20% de vida efetiva e +8% de dano ao inimigo.
//   • Andar: 5 salas de combate (1–3 inimigos), 1 fogueira e o chefe. Sem eventos, baús ou loja.

import { DIFICULDADES, fatorVidaAndar, fatorAtaqueAndar, recompensaInimigo, reducaoPorDefesa, type InfoDificuldade } from "../balance.js";
import { enemy, battleEnemies } from "../enemies.js";
import { expeditions, type ExpeditionId } from "../expeditions.js";
import { listaArmas, listaArmaduras, listaAcessorios } from "../artefacts.js";
import { comGrauArmadura, comGrauAcessorio } from "../smithing.js";
import { JURAMENTOS, custoJuramento, bonusJuramentos, ecosDoAndar, RUNA_FURIA, RUNA_BASTIAO, RUNA_EGIDE, type IdJuramento } from "../meta.js";
import { mainCharacter } from "../mainCharacter.js";
import { listaClasses } from "../classes.js";
import { MULT_INTENCAO } from "../enemyIntents.js";

/** Igual a FRACAO_DANO_PARCIAL de parry.ts (que não é importado aqui porque carrega o áudio do navegador). */
const FRACAO_DANO_PARCIAL = 0.5;

// ---------------------------------------------------------------- argumentos
const args = process.argv.slice(2);
const arg = (nome: string, padrao: string) => { const i = args.indexOf(`--${nome}`); return i >= 0 && args[i + 1] ? args[i + 1]! : padrao; };
const EXP = arg("exp", "shadow_realm") as ExpeditionId;
const RUNS = Number(arg("runs", "1500"));
const SEED = Number(arg("seed", "42"));
/** Calibração: poções achadas por andar (baús, drops, mercador). Ajustada para o veterano concluir o Normal. */
const POCOES_POR_ANDAR = Number(arg("pocoes-andar", "2"));
/** Calibração: quanto as habilidades (área, buffs, técnicas) somam ao ritmo do golpe básico. */
const FATOR_HABILIDADES = Number(arg("habilidades", "2"));
/** Fração do dano de cada turno que também atinge os outros inimigos (habilidades em área). */
const FRACAO_AREA = Number(arg("area", "0.5"));
/** Calibração: cura por turno do herói, em fração da vida máxima (Regeneração, Cura, roubo de vida). */
const SUSTENTO = Number(arg("sustento", "0.04"));
const SO_ANCORA = args.includes("--ancora");

/** Testa números novos sem editar o balance.ts:  --set 1.ataque=1.15 --set 4.marcaCalamidade=0.05 */
const ajustes: string[] = [];
args.forEach((a, i) => {
  if (a !== "--set") return;
  const m = /^(\d)\.(\w+)=([\d.]+)$/.exec(args[i + 1] ?? "");
  const d = m ? DIFICULDADES[Number(m[1])] : undefined;
  if (!m || !d || typeof (d as unknown as Record<string, unknown>)[m[2]!] !== "number") throw new Error(`--set inválido: ${args[i + 1]}`);
  (d as unknown as Record<string, number>)[m[2]!] = Number(m[3]);
  ajustes.push(`${d.nome}.${m[2]}=${m[3]}`);
});

// ---------------------------------------------------------------- RNG reprodutível
let estadoRng = SEED >>> 0;
const rng = () => {
  estadoRng = (estadoRng + 0x6d2b79f5) >>> 0;
  let t = estadoRng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const escolher = <T>(xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)]!;

// ---------------------------------------------------------------- premissas do modelo
const SALAS_COMBATE_POR_ANDAR = 5;
const CHANCE_ELITE_BASE = 0.15;
const VIDA_POR_AFIXO = 0.20;
const DANO_POR_AFIXO = 0.08;
/** 2ª fase dos chefes (Pesadelo+) e 3ª fase do chefe final (Calamidade), como vida efetiva extra. */
const VIDA_FASE_DOIS = 0.15;
const VIDA_FASE_TRES = 0.10;
/** Agouros (Arcano+): em média um pouco mais de dano recebido. */
const DANO_AGOUROS = 1.05;
const POCOES_LOADOUT = 3;
const LIMIAR_POCAO = 0.35;
const CURA_FOGUEIRA = 0.4;
/** Ataques táticos (área, selo, rajada) só existem em parte dos monstros. */
const FRACAO_COM_TATICO = 0.5;
const MULT_TATICO_MEDIO = (MULT_INTENCAO.AREA + MULT_INTENCAO.SELO + MULT_INTENCAO.RAJADA) / 3;

/** Perfis de defesa ativa no Normal: PERFEITO / PARCIAL (o resto é FALHA). */
const PERFIS = {
  mediano: { nome: "Mediano", perfeito: 0.45, parcial: 0.35 },
  bom: { nome: "Bom", perfeito: 0.70, parcial: 0.22 },
  excelente: { nome: "Excelente", perfeito: 0.85, parcial: 0.12 },
} as const;
type IdPerfil = keyof typeof PERFIS;

/** A janela dourada menor e os minigames mais rápidos derrubam a chance de PERFEITO. */
function chancesDefesa(perfil: IdPerfil, d: InfoDificuldade): { perfeito: number; parcial: number } {
  const p = PERFIS[perfil];
  const perfeito = p.perfeito * d.multJanelaDourada / Math.sqrt(d.multVelocidadeDefesa);
  const perdido = p.perfeito - perfeito;
  return { perfeito, parcial: p.parcial + perdido * 0.6 };
}

// ---------------------------------------------------------------- builds de referência
type Runas = { FURIA?: number; BASTIAO?: number; EGIDE?: number };
interface Build {
  id: string;
  nome: string;
  classe: string;
  arma: string;
  armadura: string;
  acessorios: string[];
  refino: number;
  grau: number;
  /** Ecos gastos no Altar (compra gulosa, do mais barato). */
  ecos: number;
  runas: Runas;
  /** Despertas e Míticas (orçamento da seção 8.7: ×1,20 no topo). */
  multExtra: number;
}

/** Ecos de uma run completa em cada dificuldade (chefes dos andares + chefe final). */
const ecosRunCompleta = (d: number) => {
  let t = 0;
  for (let a = 1; a <= 10; a++) t += ecosDoAndar(d, a === 10);
  return t;
};
/** Premissa: o jogador farma 3 runs completas numa dificuldade antes de subir. */
const RUNS_DE_FARM = 3;
const ecosAteEntrar = (d: number) => { let t = 0; for (let x = 1; x < d; x++) t += RUNS_DE_FARM * ecosRunCompleta(x); return t; };

const BASE: Omit<Build, "id" | "nome"> = {
  classe: "Guerreiro", arma: "Foice do Ceifeiro", armadura: "Couraça do Errante", acessorios: ["Anel de Cinzas"],
  refino: 5, grau: 0, ecos: 0, runas: {}, multExtra: 1,
};
const BUILDS: Build[] = [
  { ...BASE, id: "VET", nome: "Veterano do Normal (seção 7)" },
  { ...BASE, id: "E2", nome: "Entrando no Pesadelo", grau: 1, ecos: ecosAteEntrar(2) },
  { ...BASE, id: "E3", nome: "Entrando no Arcano", grau: 2, ecos: ecosAteEntrar(3), runas: { FURIA: 1, BASTIAO: 1, EGIDE: 1 } },
  { ...BASE, id: "E4", nome: "Entrando na Calamidade", grau: 3, refino: 8, ecos: ecosAteEntrar(4), runas: { FURIA: 1, BASTIAO: 1, EGIDE: 1 }, multExtra: 1.10 },
  { ...BASE, id: "MAX", nome: "No máximo", grau: 4, refino: 10, ecos: 9999, runas: { FURIA: 2, BASTIAO: 2, EGIDE: 2 }, multExtra: 1.20 },
];
/** Quem entra numa dificuldade (o Desafiador recebe o veterano do Normal). */
const ENTRADA: Record<number, string> = { 1: "VET", 2: "E2", 3: "E3", 4: "E4" };

/** Gasta os Ecos no Altar, sempre no próximo nível mais barato. */
function gastarEcos(total: number): Partial<Record<IdJuramento, number>> {
  const niveis: Partial<Record<IdJuramento, number>> = {};
  let resto = total;
  for (;;) {
    let melhor: { id: IdJuramento; custo: number } | null = null;
    for (const no of JURAMENTOS) {
      const custo = custoJuramento(no, (niveis[no.id] ?? 0) + 1);
      if (custo !== null && custo <= resto && (!melhor || custo < melhor.custo)) melhor = { id: no.id, custo };
    }
    if (!melhor) return niveis;
    niveis[melhor.id] = (niveis[melhor.id] ?? 0) + 1;
    resto -= melhor.custo;
  }
}

interface Heroi {
  j: mainCharacter;
  multDano: number;
  reducaoRuptura: number;
  egide: number;
  pocoes: number;
  multPocao: number;
}

function criarHeroi(b: Build): Heroi {
  const j = new mainCharacter("Sim", 15, 100, 100, 100, 0, 0, 0, 0, 0);
  const cls = listaClasses.find(c => c.nome === b.classe)!;
  j.classe = cls.nome;
  j.strength += cls.atributos.strength;
  j.dexterity += cls.atributos.dexterity;
  j.intelligence += cls.atributos.intelligence;
  j.luck += cls.atributos.luck;
  j.defense += cls.atributos.defense;
  j.equippedWeapon = listaArmas[b.arma]!;
  j.refinosArmas = { [b.arma]: b.refino };
  j.grausItens = { [b.arma]: b.grau };
  j.equiparArmadura(comGrauArmadura(listaArmaduras[b.armadura]!, b.grau));
  for (const a of b.acessorios) j.equiparAcessorio(comGrauAcessorio(listaAcessorios[a]!, b.grau));

  const bonus = bonusJuramentos(gastarEcos(b.ecos));
  j.bonusDanoCritico = bonus.bonusDanoCritico;
  j.maxLife = Math.floor(j.maxLife * (bonus.multVida + RUNA_BASTIAO * (b.runas.BASTIAO ?? 0)));
  j.life = j.maxLife;
  for (let n = 0; n < bonus.niveisIniciais; n++) { j.experience = j.experienceToNextLevel; j.levelUp(); }
  j.strength += j.pontosDeAtributo + bonus.pontosIniciais;
  j.pontosDeAtributo = 0;
  j.life = j.maxLife;
  return {
    j,
    multDano: bonus.multDano * (1 + RUNA_FURIA * (b.runas.FURIA ?? 0)) * b.multExtra,
    reducaoRuptura: bonus.reducaoRuptura,
    egide: b.runas.EGIDE ?? 0,
    pocoes: POCOES_LOADOUT + bonus.pocoesIniciais,
    multPocao: bonus.multPocao,
  };
}

/** Sobe de nível com a XP acumulada; cada ponto vai para FOR (a Foice escala A em FOR). */
function subirNiveis(h: Heroi): void {
  while (h.j.experience >= h.j.experienceToNextLevel) {
    const antes = h.j.maxLife;
    h.j.levelUp();
    h.j.life += h.j.maxLife - antes;
  }
  h.j.strength += h.j.pontosDeAtributo;
  h.j.pontosDeAtributo = 0;
}

/** Dano médio de um golpe básico (crítico ×(2 + Ponta Fatal)), antes da vida do alvo. */
function danoMedioGolpe(h: Heroi): number {
  const base = h.j.danoComArma() * h.multDano;
  const crit = h.j.taxaCritica;
  return base * (1 + crit * (1 + h.j.bonusDanoCritico));
}

// ---------------------------------------------------------------- inimigos
interface Ini { e: enemy; elite: boolean; xp: number }
const exp = expeditions[EXP];

function criarInimigo(nome: string, andar: number, d: InfoDificuldade, tipo: "comum" | "elite" | "chefe"): Ini {
  const obj = battleEnemies[nome] ?? { attackPower: 10, life: 30 };
  const esc = exp.escalaInimigos;
  const multAtk = tipo === "chefe" ? 1.3 : tipo === "elite" ? 1.5 : 1;
  const multHp = tipo === "chefe" ? 2.0 : tipo === "elite" ? 1.5 : 1;
  const atkBase = obj.attackPower * multAtk * esc;
  const hpBase = obj.life * multHp * esc;
  const afixos = tipo === "elite" ? d.afixosElite : tipo === "comum" && rng() < d.chanceAfixoComum ? 1 : 0;
  let hp = hpBase * fatorVidaAndar(andar) * d.vida * (1 + VIDA_POR_AFIXO * afixos);
  if (tipo === "chefe" && d.faseChefes) hp *= 1 + VIDA_FASE_DOIS;
  if (tipo === "chefe" && andar >= exp.andares && d.faseTresChefeFinal) hp *= 1 + VIDA_FASE_TRES;
  const atk = atkBase * fatorAtaqueAndar(andar) * d.ataque * (1 + DANO_POR_AFIXO * afixos);
  const e = new enemy(nome, Math.floor(atk), Math.floor(hp), tipo === "chefe");
  return { e, elite: tipo === "elite", xp: Math.floor(recompensaInimigo(atkBase, hpBase, andar).xp * d.xp) };
}

function multIntencaoSorteada(ini: Ini): number {
  const boss = ini.e.isBoss;
  const pesos: [number, number][] = [
    [MULT_INTENCAO.ATAQUE, 55],
    [MULT_INTENCAO.PESADO, boss ? 30 : ini.elite ? 28 : 18],
    [0, boss ? 6 : 10],
    [MULT_TATICO_MEDIO, (boss ? 20 : ini.elite ? 18 : 9) * FRACAO_COM_TATICO],
  ];
  const total = pesos.reduce((t, p) => t + p[1], 0);
  let r = rng() * total;
  for (const [m, w] of pesos) { if ((r -= w) <= 0) return m; }
  return MULT_INTENCAO.ATAQUE;
}

// ---------------------------------------------------------------- combate e run
interface Ctx { h: Heroi; d: InfoDificuldade; perfil: IdPerfil; marca: number; golpesDados: number }

/** Um combate; devolve false se o herói morreu. */
function combate(ctx: Ctx, inimigos: Ini[]): boolean {
  const { h, d } = ctx;
  const chances = chancesDefesa(ctx.perfil, d);
  const ruptura = Math.max(0, d.ruptura - h.reducaoRuptura);
  for (let turno = 0; turno < 300; turno++) {
    // Herói: poção se estiver baixo, senão golpe básico no inimigo mais fraco
    if (h.j.life < h.j.maxLife * LIMIAR_POCAO && h.pocoes > 0) {
      h.pocoes--;
      h.j.life = Math.min(h.j.maxLife, h.j.life + Math.floor(Math.max(30, h.j.maxLife * 0.25) * h.multPocao));
    } else {
      const vivos = inimigos.filter(i => i.e.life > 0);
      const alvo = vivos.reduce((a, b) => (b.e.life < a.e.life ? b : a));
      const crit = rng() < h.j.taxaCritica;
      const bruto = Math.floor(h.j.danoComArma() * FATOR_HABILIDADES * (crit ? 2 + h.j.bonusDanoCritico : 1));
      alvo.e.life -= alvo.e.preverDano(bruto);
      if (FRACAO_AREA > 0) {
        for (const o of vivos) if (o !== alvo) o.e.life -= o.e.preverDano(Math.floor(bruto * FRACAO_AREA));
        for (const o of vivos) if (o !== alvo && o.e.life <= 0) h.j.experience += o.xp;
      }
      ctx.golpesDados++;
      if (alvo.e.life <= 0) { h.j.experience += alvo.xp; subirNiveis(h); }
    }
    if (inimigos.every(i => i.e.life <= 0)) return true;
    if (SUSTENTO > 0) h.j.life = Math.min(h.j.maxLife, h.j.life + Math.floor(h.j.maxLife * SUSTENTO));

    // Inimigos
    for (const ini of inimigos) {
      if (ini.e.life <= 0) continue;
      const mult = multIntencaoSorteada(ini);
      if (mult <= 0) continue;
      const cheio = Math.max(1, Math.floor(ini.e.attackPower * mult * ctx.marca * (d.agouros ? DANO_AGOUROS : 1) * (1 - reducaoPorDefesa(h.j.defense))));
      const r = rng();
      if (r < chances.perfeito) {
        h.j.life -= Math.floor(cheio * ruptura);
        if (h.egide > 0) h.j.life = Math.min(h.j.maxLife, h.j.life + Math.floor(h.j.maxLife * RUNA_EGIDE * h.egide));
      } else if (r < chances.perfeito + chances.parcial) {
        h.j.life -= Math.floor(cheio * FRACAO_DANO_PARCIAL);
      } else {
        h.j.life -= cheio;
      }
      if (h.j.life <= 0) return false;
    }
  }
  return false;
}

const mortesDebug: string[] = [];
interface ResultadoRun { andarMorte: number; concluiu: boolean; golpes: number; nivelFinal: number }

function simularRun(b: Build, dif: number, perfil: IdPerfil): ResultadoRun {
  const d = DIFICULDADES[dif]!;
  const h = criarHeroi(b);
  enemy.multDanoJogador = h.multDano;
  const ctx: Ctx = { h, d, perfil, marca: 1, golpesDados: 0 };
  for (let andar = 1; andar <= exp.andares; andar++) {
    if (andar > 1) h.pocoes += POCOES_POR_ANDAR;
    const lista = exp.monstrosPorAndar[andar] ?? exp.monstrosPorAndar[1]!;
    for (let sala = 1; sala <= SALAS_COMBATE_POR_ANDAR + 2; sala++) {
      ctx.marca = 1 + d.marcaCalamidade * sala;
      if (sala === SALAS_COMBATE_POR_ANDAR + 1) {
        h.j.life = Math.min(h.j.maxLife, h.j.life + Math.floor(h.j.maxLife * CURA_FOGUEIRA * d.multCuraFogueira));
        continue;
      }
      let grupo: Ini[];
      if (sala === SALAS_COMBATE_POR_ANDAR + 2) {
        grupo = [criarInimigo(escolher(exp.bossesPorAndar[andar] ?? ["Rei dos Goblins"]), andar, d, "chefe")];
      } else {
        const elite = rng() < CHANCE_ELITE_BASE * d.multElite;
        const qtd = 1 + Math.floor(rng() * 3);
        grupo = Array.from({ length: qtd }, () => criarInimigo(escolher(lista), andar, d, elite ? "elite" : "comum"));
      }
      if (!combate(ctx, grupo)) {
        if (process.env.DEBUG_MORTES === `${b.id}-${dif}-${perfil}`) mortesDebug.push(`${andar}${sala === SALAS_COMBATE_POR_ANDAR + 2 ? "C" : ""}`);
        return { andarMorte: andar, concluiu: false, golpes: ctx.golpesDados, nivelFinal: h.j.level };
      }
    }
  }
  return { andarMorte: exp.andares + 1, concluiu: true, golpes: ctx.golpesDados, nivelFinal: h.j.level };
}

interface Celula { passaAndar1: number; chegaAndar5: number; conclui: number; andarMedio: number; nivel: number }
function celula(b: Build, dif: number, perfil: IdPerfil): Celula {
  let p1 = 0, p5 = 0, c = 0, somaAndar = 0, somaNivel = 0;
  for (let i = 0; i < RUNS; i++) {
    const r = simularRun(b, dif, perfil);
    if (r.andarMorte > 1) p1++;
    if (r.andarMorte >= 5) p5++;
    if (r.concluiu) c++;
    somaAndar += Math.min(r.andarMorte, exp.andares);
    somaNivel += r.nivelFinal;
  }
  return { passaAndar1: p1 / RUNS, chegaAndar5: p5 / RUNS, conclui: c / RUNS, andarMedio: somaAndar / RUNS, nivel: somaNivel / RUNS };
}

// ---------------------------------------------------------------- relatório
const pct = (x: number) => `${Math.round(x * 100)}%`.padStart(4);
const num = (x: number) => x >= 1000 ? x.toLocaleString("pt-BR", { maximumFractionDigits: 0 }) : String(Math.round(x));
const builds = Object.fromEntries(BUILDS.map(b => [b.id, b])) as Record<string, Build>;

console.log(`\n=== Simulação de dificuldades · ${exp.nome} · ${RUNS} runs por célula · seed ${SEED} ===`);
if (ajustes.length) console.log(`Ajustes de teste: ${ajustes.join(" · ")}`);
console.log(`Calibração (âncora: veterano conclui o Normal): habilidades ×${FATOR_HABILIDADES}, área ${FRACAO_AREA * 100}%, sustento ${SUSTENTO * 100}%/turno, ${POCOES_POR_ANDAR} poções/andar.`);
console.log(`Premissas: só ataque básico; ${SALAS_COMBATE_POR_ANDAR} combates + fogueira + chefe por andar; afixo = +${VIDA_POR_AFIXO * 100}% vida / +${DANO_POR_AFIXO * 100}% dano; farm de ${RUNS_DE_FARM} runs por dificuldade.`);

// 1) Tabela da seção 7: o veterano no andar 1
{
  const h = criarHeroi(builds.VET!);
  enemy.multDanoJogador = h.multDano;
  const golpe = h.j.danoComArma();
  console.log(`\n[Seção 7] Veterano: ${golpe} de dano por golpe · ${h.j.maxLife} de vida · ${h.j.defense} DEF (${Math.round(reducaoPorDefesa(h.j.defense) * 100)}%)`);
  console.log("Dificuldade  | Comum: vida (golpes) | Comum: dano / no PERFEITO | Chefe: vida (golpes) | Chefe: normal / pesado");
  const lista1 = exp.monstrosPorAndar[1]!;
  for (let dif = 0; dif < DIFICULDADES.length; dif++) {
    const d = DIFICULDADES[dif]!;
    const comuns = lista1.map(n => battleEnemies[n]!);
    const hp = comuns.reduce((t, o) => t + o.life, 0) / comuns.length * exp.escalaInimigos * d.vida;
    const atk = comuns.reduce((t, o) => t + o.attackPower, 0) / comuns.length * exp.escalaInimigos * d.ataque;
    const red = 1 - reducaoPorDefesa(h.j.defense);
    const chefe = battleEnemies[exp.bossesPorAndar[1]![0]!]!;
    const hpChefe = chefe.life * 2 * exp.escalaInimigos * d.vida * (d.faseChefes ? 1 + VIDA_FASE_DOIS : 1);
    const atkChefe = chefe.attackPower * 1.3 * exp.escalaInimigos * d.ataque * red;
    const dmg = Math.floor(atk * red);
    console.log(`${d.nome.padEnd(12)} | ${num(hp).padStart(6)} (${Math.ceil(hp / golpe)})${" ".repeat(9)}| ${String(dmg).padStart(4)} / ${String(Math.floor(dmg * d.ruptura)).padStart(3)}${" ".repeat(15)}| ${num(hpChefe).padStart(6)} (${Math.ceil(hpChefe / golpe)})${" ".repeat(8)}| ${Math.floor(atkChefe)} / ${Math.floor(atkChefe * MULT_INTENCAO.PESADO)}`);
  }
}

// 2) Poder das builds e a distância de cada uma para os inimigos
const poder: Record<string, number> = {};
const vidaBuild: Record<string, number> = {};
console.log("\n[Builds] dano médio por golpe no nível inicial (com crítico e multiplicadores) e vida");
for (const b of BUILDS) {
  const h = criarHeroi(b);
  poder[b.id] = danoMedioGolpe(h);
  vidaBuild[b.id] = h.j.maxLife;
  console.log(`  ${b.id.padEnd(4)} ${b.nome.padEnd(30)} Grau ${b.grau} · +${b.refino} · ${num(Math.min(b.ecos, 241)).padStart(3)} Ecos · dano ${num(poder[b.id]!).padStart(5)} (×${(poder[b.id]! / poder.VET!).toFixed(2)}) · vida ${h.j.maxLife}`);
}
/** Distância = quanto o golpe da build fica abaixo do ritmo do veterano no Normal (vida do inimigo / dano). */
const distancia = (id: string, dif: number) => DIFICULDADES[dif]!.vida / (poder[id]! / poder.VET!);

// 3) Monte Carlo
type Linha = { build: string; dif: number; perfil: IdPerfil; r: Celula };
const linhas: Linha[] = [];
const rodar = (build: string, dif: number, perfis: IdPerfil[]) => {
  for (const perfil of perfis) linhas.push({ build, dif, perfil, r: celula(builds[build]!, dif, perfil) });
};
rodar("VET", 0, ["mediano", "bom"]);
if (SO_ANCORA) {
  for (const l of linhas) console.log(`ÂNCORA ${PERFIS[l.perfil].nome}: conclui ${pct(l.r.conclui)} · andar médio ${l.r.andarMedio.toFixed(1)}`);
  process.exit(0);
}
rodar("VET", 1, ["mediano", "bom"]);
rodar("VET", 2, ["bom"]);
rodar("VET", 4, ["bom", "excelente"]);
rodar("E2", 2, ["mediano", "bom"]);
rodar("E3", 2, ["bom"]);
rodar("E3", 3, ["mediano", "bom"]);
rodar("E4", 3, ["bom"]);
rodar("E4", 4, ["mediano", "bom", "excelente"]);
rodar("MAX", 4, ["mediano", "bom", "excelente"]);

console.log("\n[Monte Carlo] build · dificuldade · perfil → passa do andar 1 · chega ao andar 5 · conclui · andar médio · nível final");
for (const l of linhas) {
  const d = DIFICULDADES[l.dif]!;
  console.log(`  ${l.build.padEnd(4)} ${d.nome.padEnd(11)} ${PERFIS[l.perfil].nome.padEnd(9)} → ${pct(l.r.passaAndar1)} · ${pct(l.r.chegaAndar5)} · ${pct(l.r.conclui)} · ${l.r.andarMedio.toFixed(1).padStart(4)} · nv ${l.r.nivel.toFixed(1)}`);
}

if (process.env.DEBUG_MORTES) {
  const cont: Record<string, number> = {};
  for (const m of mortesDebug) cont[m] = (cont[m] ?? 0) + 1;
  console.log("\n[debug] mortes por andar (C = no chefe):", JSON.stringify(cont));
}

// 4) Metas do documento
const achar = (build: string, dif: number, perfil: IdPerfil) => linhas.find(l => l.build === build && l.dif === dif && l.perfil === perfil)!.r;
const metas: { nome: string; ok: boolean; valor: string }[] = [];
const meta = (nome: string, ok: boolean, valor: string) => metas.push({ nome, ok, valor });

meta("§7 Veterano não passa do andar 1 na Calamidade (Bom: ≤ 5%)", achar("VET", 4, "bom").passaAndar1 <= 0.05, pct(achar("VET", 4, "bom").passaAndar1));
meta("§7 …nem jogando Excelente (≤ 15%)", achar("VET", 4, "excelente").passaAndar1 <= 0.15, pct(achar("VET", 4, "excelente").passaAndar1));
meta("§7 Veterano joga confortável no Desafiador (Bom: conclui ≥ 70%)", achar("VET", 1, "bom").conclui >= 0.70, pct(achar("VET", 1, "bom").conclui));
meta("§7 …e sente a mudança no Pesadelo (Bom: chega ao andar 5 ≥ 50%, conclui ≤ 50%)", achar("VET", 2, "bom").chegaAndar5 >= 0.5 && achar("VET", 2, "bom").conclui <= 0.5, `${pct(achar("VET", 2, "bom").chegaAndar5)} / ${pct(achar("VET", 2, "bom").conclui)}`);
meta("Âncora: veterano conclui o Normal (Bom ≥ 85%)", achar("VET", 0, "bom").conclui >= 0.85, pct(achar("VET", 0, "bom").conclui));
for (let dif = 1; dif <= 4; dif++) {
  const dist = distancia(ENTRADA[dif]!, dif);
  meta(`§8.7 Ao entrar no ${DIFICULDADES[dif]!.nome}: ${dist.toFixed(2)}× abaixo dos inimigos (1,5–2,2)`, dist >= 1.5 && dist <= 2.2, `${dist.toFixed(2)}×`);
}
for (let dif = 2; dif <= 4; dif++) {
  const saida = dif === 4 ? "MAX" : ENTRADA[dif + 1]!;
  const dist = distancia(saida, dif);
  meta(`§8.7 O farm do ${DIFICULDADES[dif]!.nome} fecha a distância (saída ${saida}: ≤ 1,3×)`, dist <= 1.3, `${dist.toFixed(2)}×`);
}
const ritmo = distancia("MAX", 4);
meta("§8.7 No máximo, a Calamidade tem o ritmo do Normal (0,8–1,25×)", ritmo >= 0.8 && ritmo <= 1.25, `${ritmo.toFixed(2)}×`);
meta("§8.7 Orçamento de poder ≈ ×9,4 no topo (8–11)", poder.MAX! / poder.VET! >= 8 && poder.MAX! / poder.VET! <= 11, `×${(poder.MAX! / poder.VET!).toFixed(2)}`);
meta("Calamidade no máximo é vencível jogando Excelente (conclui ≥ 50%)", achar("MAX", 4, "excelente").conclui >= 0.5, pct(achar("MAX", 4, "excelente").conclui));
meta("…e testa habilidade: Mediano conclui ≤ 25%", achar("MAX", 4, "mediano").conclui <= 0.25, pct(achar("MAX", 4, "mediano").conclui));
meta("Depois do farm, o Pesadelo é concluível (E3, Bom ≥ 50%)", achar("E3", 2, "bom").conclui >= 0.5, pct(achar("E3", 2, "bom").conclui));
meta("Depois do farm, o Arcano é concluível (E4, Bom ≥ 50%)", achar("E4", 3, "bom").conclui >= 0.5, pct(achar("E4", 3, "bom").conclui));
meta("Quem entra no Pesadelo (Bom) passa do andar 1 (≥ 80%)", achar("E2", 2, "bom").passaAndar1 >= 0.8, pct(achar("E2", 2, "bom").passaAndar1));
meta("Quem entra na Calamidade (Bom) passa do andar 1 (≥ 60%)", achar("E4", 4, "bom").passaAndar1 >= 0.6, pct(achar("E4", 4, "bom").passaAndar1));

console.log("\n[Metas do dificuldades.md]");
for (const m of metas) console.log(`  ${m.ok ? "✅" : "❌"} ${m.nome} → ${m.valor}`);
const falhas = metas.filter(m => !m.ok).length;
console.log(`\n${metas.length - falhas}/${metas.length} metas atendidas.`);
process.exitCode = falhas > 0 ? 1 : 0;
