// smithing.ts — Refinamento de Armas no Ferreiro (+1 a +5)
//
// Cada nível de refino aumenta o dano da arma em BONUS_POR_REFINO (multiplicativo sobre o dano final).
// O custo é Ouro global + materiais quaisquer de um tier mínimo, dando utilidade eterna aos drops
// que sobram após as receitas. Essências de chefe nunca são consumidas pelo refino.

import type { Raridade } from "./actions.js";
import { dropsDB } from "./drops.js";

/** Teto do refino comum. */
export const MAX_REFINO = 5;
/** Teto do Refino alto (fase 5), liberado ao concluir qualquer expedição no Arcano. */
export const MAX_REFINO_ALTO = 10;
export const BONUS_POR_REFINO = 0.08;
/** +6 a +10: +6% por nível (+10 = ×1,70 no total). */
export const BONUS_POR_REFINO_ALTO = 0.06;

const OURO_BASE_POR_RARIDADE: Record<Raridade, number> = {
  COMUM: 80,
  RARA: 150,
  EPICA: 260,
  LENDARIA: 400,
  UNICA: 600,
  MITICA: 600,
};

export interface CustoRefino {
  nivelAlvo: number;
  ouro: number;
  qtdMateriais: number;
  tierMinimo: number;
  /** Custo reduzido pelo marco Mestre Ferreiro. */
  comDesconto?: boolean;
  /** Pó Estelar exigido (só do +6 ao +10). */
  poEstelar: number;
}

export function multiplicadorRefino(nivel: number): number {
  const n = Math.max(0, Math.min(MAX_REFINO_ALTO, nivel));
  return 1 + Math.min(MAX_REFINO, n) * BONUS_POR_REFINO + Math.max(0, n - MAX_REFINO) * BONUS_POR_REFINO_ALTO;
}

export function nomeComRefino(nome: string, nivel: number, grau = 0): string {
  return `${nome}${marcaGrau(grau)}${nivel > 0 ? ` +${nivel}` : ""}`;
}

/**
 * Custo do próximo nível de refino. Com `desconto` (marco Mestre Ferreiro), os níveis até
 * `nivelMaxDesconto` custam `desconto` a menos em Ouro e em quantidade de materiais.
 */
export function custoRefino(raridade: Raridade, nivelAtual: number, desconto = 0, nivelMaxDesconto = 0, nivelMax = MAX_REFINO): CustoRefino | null {
  const nivelAlvo = nivelAtual + 1;
  if (nivelAlvo > Math.min(MAX_REFINO_ALTO, nivelMax)) return null;
  const fator = desconto > 0 && nivelAlvo <= nivelMaxDesconto ? 1 - desconto : 1;
  const alto = nivelAlvo > MAX_REFINO;
  return {
    nivelAlvo,
    // Refino alto: ouro dobrado e Pó Estelar (2 no +6 … 6 no +10)
    ouro: Math.round((OURO_BASE_POR_RARIDADE[raridade] ?? 100) * nivelAlvo * fator * (alto ? 2 : 1)),
    qtdMateriais: Math.ceil((2 + nivelAlvo) * fator),
    tierMinimo: nivelAlvo <= 2 ? 1 : nivelAlvo <= 4 ? 3 : 6,
    comDesconto: fator < 1,
    poEstelar: alto ? nivelAlvo - 4 : 0,
  };
}

/** Tier de um material (materiais legados/dinâmicos sem cadastro contam como tier 3). */
export function tierMaterial(nome: string): number {
  return dropsDB[nome]?.tier ?? 3;
}

/**
 * Escolhe quais materiais serão consumidos: prioriza materiais que NÃO são usados em receitas
 * e, entre eles, os que o jogador tem em maior quantidade. Retorna null se não houver o suficiente.
 */
export function selecionarMateriaisRefino(
  drops: Record<string, number>,
  custo: CustoRefino,
  materiaisDeReceita: Set<string>
): Record<string, number> | null {
  const restante: Record<string, number> = {};
  for (const [nome, qtd] of Object.entries(drops)) {
    if (qtd <= 0) continue;
    const info = dropsDB[nome];
    if (info?.essencia || info?.fragmentoGrau || info?.runa || info?.poEstelar) continue;
    if (tierMaterial(nome) < custo.tierMinimo) continue;
    restante[nome] = qtd;
  }

  const escolhidos: Record<string, number> = {};
  for (let i = 0; i < custo.qtdMateriais; i++) {
    const candidatos = Object.entries(restante).filter(([, q]) => q > 0);
    if (candidatos.length === 0) return null;
    candidatos.sort(([na, qa], [nb, qb]) => {
      const ra = materiaisDeReceita.has(na) ? 1 : 0;
      const rb = materiaisDeReceita.has(nb) ? 1 : 0;
      if (ra !== rb) return ra - rb;
      if (qa !== qb) return qb - qa;
      return tierMaterial(na) - tierMaterial(nb) || na.localeCompare(nb);
    });
    const [nome] = candidatos[0]!;
    restante[nome] = restante[nome]! - 1;
    escolhidos[nome] = (escolhidos[nome] ?? 0) + 1;
  }
  return escolhidos;
}

// =====================================================================
// GRAU DO ITEM (fase 3 das dificuldades — ver dificuldades.md, seção 8.1)
// Todo item que cai numa dificuldade vem com o Grau dela (0 Normal … IV Calamidade).
// O Grau fica salvo por nome do item, como o refino: perder a última cópia perde o Grau.
// =====================================================================

export const MAX_GRAU = 4;
/** Arma: dano ×1,4 por Grau (Grau IV = ×3,84). */
export const MULT_GRAU_ARMA = 1.4;
/** Armadura: vida e DEF ×1,35 por Grau. */
export const MULT_GRAU_ARMADURA = 1.35;
/** Acessório: +1 em cada atributo que ele já dá, por Grau. */
export const BONUS_GRAU_ACESSORIO = 1;

const ROMANOS_GRAU = ["0", "I", "II", "III", "IV"];
export const romanoGrau = (g: number): string => ROMANOS_GRAU[Math.max(0, Math.min(MAX_GRAU, g))] ?? String(g);

/** "Fragmento de Grau II" — material que cai nos chefes e elites da dificuldade de mesmo número. */
export const nomeFragmentoGrau = (g: number): string => `Fragmento de Grau ${romanoGrau(g)}`;

/** " ◆◆" depois do nome do item (vazio no Grau 0). */
export function marcaGrau(grau: number): string {
  return grau > 0 ? ` ${"◆".repeat(Math.min(MAX_GRAU, grau))}` : "";
}

export function multiplicadorGrauArma(grau: number): number {
  return Math.pow(MULT_GRAU_ARMA, Math.max(0, Math.min(MAX_GRAU, grau)));
}

export function multiplicadorGrauArmadura(grau: number): number {
  return Math.pow(MULT_GRAU_ARMADURA, Math.max(0, Math.min(MAX_GRAU, grau)));
}

/** Cópia da armadura com vida e DEF do Grau (o original da lista nunca é alterado). */
export function comGrauArmadura<T extends { bonusVida: number; bonusDefesa: number }>(armadura: T, grau: number): T {
  if (grau <= 0) return armadura;
  const m = multiplicadorGrauArmadura(grau);
  return { ...armadura, bonusVida: Math.round(armadura.bonusVida * m), bonusDefesa: Math.round(armadura.bonusDefesa * m) };
}

/** Cópia do acessório com +1 por Grau em cada atributo positivo que ele dá. */
export function comGrauAcessorio<T extends { bonusStats?: Record<string, number | undefined> | undefined }>(acessorio: T, grau: number): T {
  if (grau <= 0 || !acessorio.bonusStats) return acessorio;
  const stats: Record<string, number> = {};
  for (const [k, v] of Object.entries(acessorio.bonusStats)) {
    if (typeof v !== "number") continue;
    stats[k] = v > 0 ? v + grau * BONUS_GRAU_ACESSORIO : v;
  }
  return { ...acessorio, bonusStats: stats };
}

const INDICE_RARIDADE: Record<Raridade, number> = { COMUM: 0, RARA: 1, EPICA: 2, LENDARIA: 3, UNICA: 4, MITICA: 4 };

export interface CustoGrau {
  grauAlvo: number;
  ouro: number;
  fragmentos: number;
  nomeFragmento: string;
}

/** Custo para levar o item ao próximo Grau: Fragmentos do Grau-alvo + Ouro. */
export function custoGrau(raridade: Raridade, grauAtual: number): CustoGrau | null {
  const grauAlvo = grauAtual + 1;
  if (grauAlvo > MAX_GRAU) return null;
  return {
    grauAlvo,
    ouro: (OURO_BASE_POR_RARIDADE[raridade] ?? 100) * 3 * grauAlvo,
    fragmentos: 2 + (INDICE_RARIDADE[raridade] ?? 0) + grauAlvo,
    nomeFragmento: nomeFragmentoGrau(grauAlvo),
  };
}
