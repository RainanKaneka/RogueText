// smithing.ts — Refinamento de Armas no Ferreiro (+1 a +5)
//
// Cada nível de refino aumenta o dano da arma em BONUS_POR_REFINO (multiplicativo sobre o dano final).
// O custo é Ouro global + materiais quaisquer de um tier mínimo, dando utilidade eterna aos drops
// que sobram após as receitas. Essências de chefe nunca são consumidas pelo refino.

import type { Raridade } from "./actions.js";
import { dropsDB } from "./drops.js";

export const MAX_REFINO = 5;
export const BONUS_POR_REFINO = 0.08;

const OURO_BASE_POR_RARIDADE: Record<Raridade, number> = {
  COMUM: 80,
  RARA: 150,
  EPICA: 260,
  LENDARIA: 400,
  UNICA: 600,
};

export interface CustoRefino {
  nivelAlvo: number;
  ouro: number;
  qtdMateriais: number;
  tierMinimo: number;
  /** Custo reduzido pelo marco Mestre Ferreiro. */
  comDesconto?: boolean;
}

export function multiplicadorRefino(nivel: number): number {
  return 1 + Math.max(0, Math.min(MAX_REFINO, nivel)) * BONUS_POR_REFINO;
}

export function nomeComRefino(nome: string, nivel: number): string {
  return nivel > 0 ? `${nome} +${nivel}` : nome;
}

/**
 * Custo do próximo nível de refino. Com `desconto` (marco Mestre Ferreiro), os níveis até
 * `nivelMaxDesconto` custam `desconto` a menos em Ouro e em quantidade de materiais.
 */
export function custoRefino(raridade: Raridade, nivelAtual: number, desconto = 0, nivelMaxDesconto = 0): CustoRefino | null {
  const nivelAlvo = nivelAtual + 1;
  if (nivelAlvo > MAX_REFINO) return null;
  const fator = desconto > 0 && nivelAlvo <= nivelMaxDesconto ? 1 - desconto : 1;
  return {
    nivelAlvo,
    ouro: Math.round((OURO_BASE_POR_RARIDADE[raridade] ?? 100) * nivelAlvo * fator),
    qtdMateriais: Math.ceil((2 + nivelAlvo) * fator),
    tierMinimo: nivelAlvo <= 2 ? 1 : nivelAlvo <= 4 ? 3 : 6,
    comDesconto: fator < 1,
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
    if (dropsDB[nome]?.essencia) continue;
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
