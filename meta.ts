// meta.ts — Fase 5 das dificuldades (dificuldades.md, seções 8.2–8.4 e 9)
//
// • Ecos e Altar dos Juramentos: moeda permanente ganha a cada andar concluído (Desafiador+),
//   gasta numa árvore curta de nós com teto.
// • Runas: caem do Pesadelo em diante e entram nos encaixes de itens de Grau II (1) e IV (2).
// • Pó Estelar: cai no Arcano e na Calamidade e paga o Refino +6 a +10.

// ---------------------------------------------------------------------
// ECOS
// ---------------------------------------------------------------------

/** Ecos por andar concluído (chefe do andar derrotado), por dificuldade. */
const ECOS_POR_ANDAR = [0, 1, 2, 3, 5];
/** Ecos extras pelo chefe final, por dificuldade. */
const ECOS_CHEFE_FINAL = [0, 3, 6, 10, 15];

export function ecosDoAndar(dificuldade: number, chefeFinal: boolean): number {
  const d = Math.max(0, Math.min(4, dificuldade));
  return (ECOS_POR_ANDAR[d] ?? 0) + (chefeFinal ? ECOS_CHEFE_FINAL[d] ?? 0 : 0);
}

// ---------------------------------------------------------------------
// ALTAR DOS JURAMENTOS
// ---------------------------------------------------------------------

export type RamoJuramento = "LAMINA" | "EGIDE" | "SABER" | "VIAJANTE";

export const RAMOS_JURAMENTO: { id: RamoJuramento; nome: string; cor: string }[] = [
  { id: "LAMINA", nome: "Lâmina", cor: "#ff8787" },
  { id: "EGIDE", nome: "Égide", cor: "#74c0fc" },
  { id: "SABER", nome: "Saber", cor: "#b197fc" },
  { id: "VIAJANTE", nome: "Viajante", cor: "#69db7c" },
];

export type IdJuramento = "FIO" | "PONTA" | "VIGOR" | "FIRMEZA" | "PRODIGIO" | "TALENTO" | "PROVISOES" | "ALQUIMIA";

export interface NoJuramento {
  id: IdJuramento;
  ramo: RamoJuramento;
  nome: string;
  niveis: number;
  /** Efeito acumulado no nível n (n = 0 devolve o texto do efeito por nível). */
  efeito: (n: number) => string;
  /** Peso do custo: o nível k custa CUSTO_BASE[k-1] × peso. */
  peso: number;
}

const CUSTO_BASE = [3, 6, 10, 15, 21];

export const JURAMENTOS: NoJuramento[] = [
  { id: "FIO", ramo: "LAMINA", nome: "Fio Jurado", niveis: 5, peso: 1, efeito: n => `+${3 * n}% de dano` },
  { id: "PONTA", ramo: "LAMINA", nome: "Ponta Fatal", niveis: 4, peso: 1, efeito: n => `Críticos +${5 * n}% de dano` },
  { id: "VIGOR", ramo: "EGIDE", nome: "Vigor", niveis: 5, peso: 1, efeito: n => `+${4 * n}% de vida máxima` },
  { id: "FIRMEZA", ramo: "EGIDE", nome: "Firmeza", niveis: 3, peso: 1.2, efeito: n => `Ruptura −${2 * n} pontos` },
  { id: "PRODIGIO", ramo: "SABER", nome: "Prodígio", niveis: 2, peso: 2.5, efeito: n => `Começa a run no nível ${1 + n}` },
  { id: "TALENTO", ramo: "SABER", nome: "Talento", niveis: 2, peso: 2, efeito: n => `+${n} ${n === 1 ? "ponto" : "pontos"} de atributo inicial` },
  { id: "PROVISOES", ramo: "VIAJANTE", nome: "Provisões", niveis: 2, peso: 1.5, efeito: n => `Começa com +${n} Poção de Cura` },
  { id: "ALQUIMIA", ramo: "VIAJANTE", nome: "Alquimia", niveis: 3, peso: 1, efeito: n => `Poções curam +${5 * n}%` },
];

/** Custo em Ecos para levar o nó ao `nivelAlvo`; null se já está no teto. */
export function custoJuramento(no: NoJuramento, nivelAlvo: number): number | null {
  if (nivelAlvo < 1 || nivelAlvo > no.niveis) return null;
  return Math.round((CUSTO_BASE[nivelAlvo - 1] ?? 21) * no.peso);
}

export interface BonusJuramentos {
  multDano: number;
  bonusDanoCritico: number;
  multVida: number;
  reducaoRuptura: number;
  niveisIniciais: number;
  pontosIniciais: number;
  pocoesIniciais: number;
  multPocao: number;
}

export function bonusJuramentos(niveis: Partial<Record<string, number>>): BonusJuramentos {
  const n = (id: IdJuramento) => {
    const no = JURAMENTOS.find(j => j.id === id)!;
    return Math.max(0, Math.min(no.niveis, niveis[id] ?? 0));
  };
  return {
    multDano: 1 + 0.03 * n("FIO"),
    bonusDanoCritico: 0.05 * n("PONTA"),
    multVida: 1 + 0.04 * n("VIGOR"),
    reducaoRuptura: 0.02 * n("FIRMEZA"),
    niveisIniciais: n("PRODIGIO"),
    pontosIniciais: n("TALENTO"),
    pocoesIniciais: n("PROVISOES"),
    multPocao: 1 + 0.05 * n("ALQUIMIA"),
  };
}

// ---------------------------------------------------------------------
// RUNAS
// ---------------------------------------------------------------------

export type IdRuna = "FURIA" | "EGIDE" | "ECO" | "SANGRIA" | "BASTIAO" | "CLAREZA";

export interface InfoRuna { nome: string; simbolo: string; cor: string; efeito: string }

export const RUNAS: Record<IdRuna, InfoRuna> = {
  FURIA: { nome: "Runa da Fúria", simbolo: "ᚠ", cor: "#ff6b6b", efeito: "+12% de dano" },
  EGIDE: { nome: "Runa da Égide", simbolo: "ᛉ", cor: "#74c0fc", efeito: "O PERFEITO cura 3% da vida máxima" },
  ECO: { nome: "Runa do Eco", simbolo: "ᛖ", cor: "#b197fc", efeito: "15% de chance de repetir a habilidade" },
  SANGRIA: { nome: "Runa da Sangria", simbolo: "ᛋ", cor: "#e03131", efeito: "Críticos aplicam Sangrando (3 turnos)" },
  BASTIAO: { nome: "Runa do Bastião", simbolo: "ᛒ", cor: "#ced4da", efeito: "+10% de vida máxima" },
  CLAREZA: { nome: "Runa da Clareza", simbolo: "ᛚ", cor: "#ffd43b", efeito: "−1 turno nas condições recebidas" },
};

export const IDS_RUNA = Object.keys(RUNAS) as IdRuna[];

export const RUNA_FURIA = 0.12;
export const RUNA_EGIDE = 0.03;
export const RUNA_ECO = 0.15;
export const RUNA_BASTIAO = 0.10;

/** Id da runa a partir do nome do item ("Runa da Fúria" → FURIA). */
export function idRunaPorNome(nome: string): IdRuna | null {
  return IDS_RUNA.find(id => RUNAS[id].nome === nome) ?? null;
}

/** Encaixes de um item pelo Grau: Grau II = 1, Grau IV = 2. */
export function encaixesDoGrau(grau: number): number {
  return grau >= 4 ? 2 : grau >= 2 ? 1 : 0;
}

/** Soma as runas encaixadas nos itens dados (só conta até o limite de encaixes do Grau de cada um). */
export function somarRunas(
  itens: string[],
  encaixes: Partial<Record<string, string[]>>,
  graus: Partial<Record<string, number>>
): Partial<Record<IdRuna, number>> {
  const total: Partial<Record<IdRuna, number>> = {};
  for (const item of new Set(itens)) {
    const limite = encaixesDoGrau(graus[item] ?? 0);
    (encaixes[item] ?? []).slice(0, limite).forEach(nome => {
      const id = idRunaPorNome(nome);
      if (id) total[id] = (total[id] ?? 0) + 1;
    });
  }
  return total;
}

export function sortearRuna(): string {
  return RUNAS[IDS_RUNA[Math.floor(Math.random() * IDS_RUNA.length)]!].nome;
}

/** Runas deixadas por um inimigo (do Pesadelo em diante). */
export function qtdRunasDoInimigo(dificuldade: number, chefe: boolean, chefeFinal: boolean, elite: boolean): number {
  if (dificuldade < 2) return 0;
  if (chefeFinal) return dificuldade >= 4 ? 2 : 1;
  const chance = chefe ? [0, 0, 0.35, 0.5, 0.65][dificuldade]! : elite ? [0, 0, 0.08, 0.12, 0.16][dificuldade]! : 0;
  return Math.random() < chance ? 1 : 0;
}

/** Chance de uma runa num baú da Sala do Tesouro (do Pesadelo em diante). */
export function chanceRunaNoBau(dificuldade: number): number {
  return [0, 0, 0.15, 0.2, 0.25][Math.max(0, Math.min(4, dificuldade))]!;
}

// ---------------------------------------------------------------------
// PÓ ESTELAR
// ---------------------------------------------------------------------

export const NOME_PO_ESTELAR = "Pó Estelar";

/** Pó Estelar deixado por um inimigo (Arcano e Calamidade). */
export function qtdPoEstelar(dificuldade: number, chefe: boolean, chefeFinal: boolean, elite: boolean): number {
  if (dificuldade < 3) return 0;
  if (chefe) return (dificuldade >= 4 ? 2 : 1) + (chefeFinal ? 3 : 0);
  if (elite) return Math.random() < 0.25 ? 1 : 0;
  return 0;
}
