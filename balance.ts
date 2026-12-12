// balance.ts — Curvas centrais de balanceamento (inimigos, recompensas, loot e defesa).
//
// Todos os números de progressão ficam aqui para serem ajustados num lugar só.
// Alvos de design (Masmorra Antiga, dificuldade 1, jogando todas as salas):
//   • Nível do herói: ~5 no andar 4, ~9 no andar 7, ~13 no andar 10.
//   • Inimigo comum cai em 2–5 golpes básicos com a arma esperada do andar; boss em 10–20.
//   • Ouro extraído numa run completa: ~5–6 mil (Masmorra), ~12 mil (Montanha de Gelo),
//     ~25 mil+ (Reino das Trevas). Morrer no andar 5 rende ~500.
//   • Raridade esperada da melhor arma: Comum (andares 1–3), Rara (4–6), Épica (7–9),
//     Lendária ao concluir uma expedição. Única é rara de propósito.

import type { Raridade } from "./actions.js";
import type { RaridadeBau } from "./artefacts.js";

// ---------- Escala de inimigos por andar ----------
/** Vida dos inimigos cresce 24% por andar (andar 10 ≈ ×6,9). Antes: 45% (×28). */
export const ESCALA_VIDA_ANDAR = 1.24;
/** Ataque dos inimigos cresce 21% por andar (andar 10 ≈ ×5,6). Antes: 38% (×18). */
export const ESCALA_ATAQUE_ANDAR = 1.21;

export const fatorVidaAndar = (andar: number): number => Math.pow(ESCALA_VIDA_ANDAR, Math.max(0, andar - 1));
export const fatorAtaqueAndar = (andar: number): number => Math.pow(ESCALA_ATAQUE_ANDAR, Math.max(0, andar - 1));

// ---------- Recompensas ----------
/** XP e ouro dos inimigos crescem 24% por andar, a partir dos atributos-base (sem a escala de andar). */
export const ESCALA_RECOMPENSA_ANDAR = 1.24;
/** Fração do ouro "bruto" (1,25×ATK + 1,25×Vida) que o inimigo realmente deixa. */
export const MULT_OURO_INIMIGO = 0.12;

export const fatorRecompensaAndar = (andar: number): number => Math.pow(ESCALA_RECOMPENSA_ANDAR, Math.max(0, andar - 1));

/**
 * XP e ouro de um inimigo. `atkBase`/`vidaBase` já incluem os multiplicadores de expedição,
 * elite e boss, mas NÃO a escala de andar — assim a economia cresce devagar e previsível.
 */
export function recompensaInimigo(atkBase: number, vidaBase: number, andar: number): { xp: number; ouro: number } {
  const f = fatorRecompensaAndar(andar);
  return {
    xp: Math.floor((atkBase * 2.5 + vidaBase * 1.5) * f),
    ouro: Math.floor((atkBase * 1.25 + vidaBase * 1.25) * f * MULT_OURO_INIMIGO),
  };
}

// ---------- Defesa ----------
/** Redução de dano = DEF / (DEF + K). Com K=60: 10 DEF → 14%, 25 DEF → 29%, 50 DEF → 45%. Antes K=100. */
export const CONSTANTE_DEFESA = 60;
export const reducaoPorDefesa = (defesa: number): number => {
  const d = Math.max(0, defesa);
  return d / (d + CONSTANTE_DEFESA);
};

// ---------- Loot ----------
/**
 * Expedições mais difíceis antecipam o loot: andar efetivo = andar + bônus da dificuldade.
 * Masmorra (1.0) +0 · Montanha (2.0) +2 · Chamas (2.5) +2 · Trevas (3.0) +3.
 */
export function andarEfetivoLoot(andar: number, multDificuldade: number): number {
  return andar + Math.round(Math.max(0, multDificuldade - 1) * 1.5);
}

/**
 * Baú garantido do boss (sala 7). Lendário só a partir do andar efetivo 11 — ou seja, nunca na
 * Masmorra (o chefe final dela dá Baú Épico); nas expedições difíceis, nos últimos andares.
 */
export function bauDoChefe(andarEfetivo: number): RaridadeBau {
  if (andarEfetivo <= 3) return "COMUM";
  if (andarEfetivo <= 6) return "RARO";
  if (andarEfetivo <= 10) return "EPICO";
  return "LENDARIO";
}

// ---------- Teto de loot por expedição ----------
export const ORDEM_RARIDADE: Raridade[] = ["COMUM", "RARA", "EPICA", "LENDARIA", "UNICA"];

/** Raridade máxima que cai em cada expedição. `chanceAcima`: chance de manter um item 1 grau acima do teto. */
export interface TetoLoot { maxima: Raridade; chanceAcima: number }

/**
 * Masmorra: até Épica (Lendária vira prêmio raro, ~3% por run; Única nunca).
 * Montanha e Chamas: até Lendária. Trevas: até Única.
 */
export function tetoLootExpedicao(idExpedicao: string): TetoLoot {
  if (idExpedicao === "ancient_dungeon") return { maxima: "EPICA", chanceAcima: 0.05 };
  if (idExpedicao === "frost_mountain" || idExpedicao === "flame_kingdom") return { maxima: "LENDARIA", chanceAcima: 0 };
  return { maxima: "UNICA", chanceAcima: 0 };
}

export function aplicarTetoLoot(raridade: Raridade, teto?: TetoLoot): Raridade {
  if (!teto) return raridade;
  const i = ORDEM_RARIDADE.indexOf(raridade);
  const m = ORDEM_RARIDADE.indexOf(teto.maxima);
  if (i <= m) return raridade;
  if (i === m + 1 && Math.random() < teto.chanceAcima) return raridade;
  return teto.maxima;
}

/** Baú garantido da sala de Elite. */
export function bauDaElite(andarEfetivo: number): RaridadeBau {
  if (andarEfetivo <= 3) return Math.random() < 0.25 ? "RARO" : "COMUM";
  if (andarEfetivo <= 6) return Math.random() < 0.08 ? "EPICO" : "RARO";
  return Math.random() < 0.35 ? "EPICO" : "RARO";
}

/** Baú da Sala do Tesouro (evento aleatório). Sorte melhora um pouco a chance de subir de baú. */
export function bauDaSalaTesouro(andarEfetivo: number, luck: number): RaridadeBau {
  const bonus = Math.min(0.10, Math.max(0, luck) * 0.005);
  const r = Math.random();
  if (andarEfetivo <= 3) return r < 0.02 + bonus * 0.5 ? "EPICO" : r < 0.22 + bonus ? "RARO" : "COMUM";
  if (andarEfetivo <= 6) return r < 0.06 + bonus * 0.5 ? "EPICO" : r < 0.50 + bonus ? "RARO" : "COMUM";
  return r < 0.03 + bonus * 0.3 ? "LENDARIO" : r < 0.25 + bonus ? "EPICO" : "RARO";
}

/** Raridade da arma que cai solta após um combate comum/elite (sem baú). */
export function raridadeArmaSolta(andarEfetivo: number, elite: boolean): Raridade {
  const tabela: [Raridade, number][] =
    andarEfetivo <= 3 ? [["COMUM", 85], ["RARA", 15]] :
    andarEfetivo <= 6 ? [["COMUM", 55], ["RARA", 42], ["EPICA", 3]] :
    [["COMUM", 25], ["RARA", 60], ["EPICA", 15]];
  const pesos = tabela.map(([r, p], i) => [r, elite && i > 0 ? p * 1.5 : p] as [Raridade, number]);
  const total = pesos.reduce((t, [, p]) => t + p, 0);
  let roll = Math.random() * total;
  for (const [r, p] of pesos) {
    roll -= p;
    if (roll <= 0) return r;
  }
  return pesos[pesos.length - 1]![0];
}

// ---------- Habilidades ----------
/** Magias de dano/cura com base fixa crescem +10% por nível do herói, para acompanhar as armas. */
export const BONUS_MAGIA_POR_NIVEL = 0.10;

// ---------- Ouro de consolação ----------
/** Ouro dado quando não há habilidade para evoluir (por andar). */
export const OURO_SEM_EVOLUCAO_POR_ANDAR = 50;

// ---------- Estoque da Loja liberado por progresso ----------
/**
 * Comum e Rara: desde o início. Épica: chegar ao andar 5 em qualquer expedição.
 * Lendária: concluir a Montanha de Gelo ou o Reino das Chamas. Única: concluir o Reino das Trevas.
 * Retorna `null` se a raridade já está liberada, ou o texto do que falta.
 */
export function bloqueioLoja(raridade: Raridade, andarMaxGeral: number, concluidas: readonly string[]): string | null {
  if (raridade === "EPICA" && andarMaxGeral < 5 && concluidas.length === 0) return "Alcance o andar 5 em qualquer expedição";
  if (raridade === "LENDARIA" && !concluidas.includes("frost_mountain") && !concluidas.includes("flame_kingdom")) return "Conclua a Montanha de Gelo ou o Reino das Chamas";
  if (raridade === "UNICA" && !concluidas.includes("shadow_realm")) return "Conclua o Reino das Trevas";
  return null;
}

// ---------- Dificuldades das expedições (ver dificuldades.md) ----------
/** 0 Normal · 1 Desafiador · 2 Pesadelo · 3 Arcano · 4 Calamidade. Liberadas por expedição, uma de cada vez. */
export type Dificuldade = 0 | 1 | 2 | 3 | 4;

export interface InfoDificuldade {
  nome: string;
  cor: string;
  /** Multiplicadores por cima da escala da expedição e do andar. */
  vida: number;
  ataque: number;
  ouro: number;
  xp: number;
  /** Andares somados ao andar efetivo do loot. */
  bonusLoot: number;
  frase: string;
  /** Multiplicador do peso das salas de Elite nas encruzilhadas. */
  multElite: number;
  /** Afixos de cada Elite. */
  afixosElite: number;
  /** Chance de um inimigo comum vir com 1 afixo. */
  chanceAfixoComum: number;
  /** Fração do dano que ainda passa num PERFEITO. */
  ruptura: number;
  /** Multiplicador da cura das fogueiras. */
  multCuraFogueira: number;
  /** Chefes dos andares 1–9 ganham 2ª fase a 50% de vida. */
  faseChefes: boolean;
  /** Multiplicador da janela dourada da defesa. */
  multJanelaDourada: number;
  /** Fase 4 (Arcano+): Agouros sorteados por andar (1; 2 do andar 6 em diante). */
  agouros: boolean;
  /** Ritmo dos minigames de defesa (1,2 = 20% mais rápidos). */
  multVelocidadeDefesa: number;
  /** Itens a menos no mercador ambulante. */
  itensMercadorMenos: number;
  /** Multiplicador dos preços do mercador. */
  multPrecoMercador: number;
  /** Marca da Calamidade: +dano dos inimigos por sala sem derrotar o chefe do andar. */
  marcaCalamidade: number;
  /** O item no Espaço Seguro é preservado ao morrer. */
  espacoSeguro: boolean;
  /** O chefe final ganha a 3ª fase (a 25% de vida). */
  faseTresChefeFinal: boolean;
}

export const DIFICULDADES: readonly InfoDificuldade[] = [
  { nome: "Normal", cor: "#bdbdbd", vida: 1, ataque: 1, ouro: 1, xp: 1, bonusLoot: 0, frase: "A expedição como ela é.", multElite: 1, afixosElite: 0, chanceAfixoComum: 0, ruptura: 0, multCuraFogueira: 1, faseChefes: false, multJanelaDourada: 1, agouros: false, multVelocidadeDefesa: 1, itensMercadorMenos: 0, multPrecoMercador: 1, marcaCalamidade: 0, espacoSeguro: true, faseTresChefeFinal: false },
  { nome: "Desafiador", cor: "#69db7c", vida: 1.5, ataque: 1.05, ouro: 1.5, xp: 1.3, bonusLoot: 1, frase: "Os caçadores notaram você.", multElite: 1.5, afixosElite: 1, chanceAfixoComum: 0, ruptura: 0, multCuraFogueira: 0.75, faseChefes: false, multJanelaDourada: 1, agouros: false, multVelocidadeDefesa: 1, itensMercadorMenos: 0, multPrecoMercador: 1, marcaCalamidade: 0, espacoSeguro: true, faseTresChefeFinal: false },
  { nome: "Pesadelo", cor: "#ff6b6b", vida: 2.6, ataque: 1.6, ouro: 2.2, xp: 1.6, bonusLoot: 2, frase: "A masmorra reage.", multElite: 1.5, afixosElite: 2, chanceAfixoComum: 0.25, ruptura: 0.1, multCuraFogueira: 0.75, faseChefes: true, multJanelaDourada: 0.9, agouros: false, multVelocidadeDefesa: 1, itensMercadorMenos: 0, multPrecoMercador: 1, marcaCalamidade: 0, espacoSeguro: true, faseTresChefeFinal: false },
  { nome: "Arcano", cor: "#9b8cff", vida: 4.8, ataque: 2.1, ouro: 3.2, xp: 2.0, bonusLoot: 3, frase: "A realidade dobra.", multElite: 1.5, afixosElite: 2, chanceAfixoComum: 0.25, ruptura: 0.2, multCuraFogueira: 0.75, faseChefes: true, multJanelaDourada: 0.9, agouros: true, multVelocidadeDefesa: 1.2, itensMercadorMenos: 1, multPrecoMercador: 1.25, marcaCalamidade: 0, espacoSeguro: true, faseTresChefeFinal: false },
  { nome: "Calamidade", cor: "#ffd43b", vida: 9, ataque: 2.9, ouro: 4.5, xp: 2.5, bonusLoot: 4, frase: "Fim do mundo.", multElite: 1.5, afixosElite: 3, chanceAfixoComum: 1, ruptura: 0.3, multCuraFogueira: 0.5, faseChefes: true, multJanelaDourada: 0.9, agouros: true, multVelocidadeDefesa: 1.2, itensMercadorMenos: 1, multPrecoMercador: 1.25, marcaCalamidade: 0.04, espacoSeguro: false, faseTresChefeFinal: true },
];

export const DIFICULDADE_MAX = (DIFICULDADES.length - 1) as Dificuldade;

export const infoDificuldade = (d: number): InfoDificuldade =>
  DIFICULDADES[Math.max(0, Math.min(DIFICULDADE_MAX, Math.floor(d)))]!;

/** "×2,6" — multiplicador no formato do jogo. */
export const formatarMult = (m: number): string => `×${String(Math.round(m * 100) / 100).replace(".", ",")}`;

/** Regras ativas da dificuldade, em linhas curtas (cartaz da expedição). */
export function regrasDificuldade(d: InfoDificuldade): string[] {
  const r: string[] = [];
  const grau = DIFICULDADES.indexOf(d);
  if (grau > 0) {
    const rom = ["0", "I", "II", "III", "IV"][grau] ?? String(grau);
    r.push(`Itens caem com Grau ${rom} ${"◆".repeat(grau)} · chefes e elites deixam Fragmento de Grau ${rom}`);
    const exclusivas = [d.ouro > 1 ? "Ecos" : "", d.ruptura > 0 ? "Runas" : "", d.agouros ? "Pó Estelar" : ""].filter(Boolean);
    if (exclusivas.length) r.push(`Recompensas novas: ${exclusivas.join(" · ")}`);
  }
  if (d.multElite > 1) r.push(`+${Math.round((d.multElite - 1) * 100)}% de salas de Elite`);
  if (d.afixosElite > 0) r.push(`Elites com ${d.afixosElite} afixo${d.afixosElite > 1 ? "s" : ""}`);
  if (d.chanceAfixoComum >= 1) r.push("Todo inimigo comum com 1 afixo");
  else if (d.chanceAfixoComum > 0) r.push(`Inimigos comuns: ${Math.round(d.chanceAfixoComum * 100)}% de chance de 1 afixo`);
  if (d.ruptura > 0) r.push(`Ruptura ${Math.round(d.ruptura * 100)}%: o PERFEITO deixa passar parte do dano`);
  if (d.faseChefes) r.push("Chefes dos andares ganham 2ª fase");
  if (d.multJanelaDourada < 1) r.push(`Janela dourada ${Math.round((1 - d.multJanelaDourada) * 100)}% menor`);
  if (d.multCuraFogueira < 1) r.push(`Fogueiras curam ${Math.round((1 - d.multCuraFogueira) * 100)}% menos`);
  if (d.agouros) r.push("Agouros: 1 por andar (2 do andar 6 em diante)");
  if (d.multVelocidadeDefesa > 1) r.push(`Minigames de defesa ${Math.round((d.multVelocidadeDefesa - 1) * 100)}% mais rápidos`);
  if (d.itensMercadorMenos > 0 || d.multPrecoMercador > 1) r.push(`Mercador: ${d.itensMercadorMenos} item a menos e preços +${Math.round((d.multPrecoMercador - 1) * 100)}%`);
  if (d.marcaCalamidade > 0) r.push(`Marca da Calamidade: inimigos +${Math.round(d.marcaCalamidade * 100)}% de dano por sala até o chefe do andar cair`);
  if (!d.espacoSeguro) r.push("O Espaço Seguro não funciona: morrer é perder tudo");
  if (d.faseTresChefeFinal) r.push("O chefe final ganha uma 3ª fase a 25% de vida");
  return r;
}
