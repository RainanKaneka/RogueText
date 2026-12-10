// dungeonEvents.ts — Dados do Mercador Ambulante, Relíquias da Run e Eventos Misteriosos (?)
//
// O ouro coletado durante a descida (jogador.gold) agora tem uso dentro da masmorra:
// cada moeda gasta aqui é uma moeda a menos extraída — o dilema central da extração.

import type { mainCharacter } from "./mainCharacter.js";
import { fatorRecompensaAndar } from "./balance.js";

/** Escala de preço por andar: acompanha o crescimento do ouro dropado pelos inimigos. */
export function fatorPrecoAndar(andar: number, multDificuldade: number): number {
  return fatorRecompensaAndar(andar) * multDificuldade;
}

export interface ReliquiaRun {
  nome: string;
  descricao: string;
  precoBase: number;
  /** Aplicada uma vez; dura até o fim da run (o personagem é recriado a cada nova run). */
  aplicar: (jogador: mainCharacter) => void;
}

export const RELIQUIAS_RUN: ReliquiaRun[] = [
  {
    nome: "Pedra de Amolar",
    descricao: "+15% de dano com armas até o fim da run.",
    precoBase: 140,
    aplicar: (j) => { j.multDanoArma += 0.15; },
  },
  {
    nome: "Talismã Rúnico",
    descricao: "+15% de dano de habilidades até o fim da run.",
    precoBase: 140,
    aplicar: (j) => { j.multDanoSkill += 0.15; },
  },
  {
    nome: "Coração de Ferro",
    descricao: "+20% de Vida Máxima até o fim da run.",
    precoBase: 160,
    aplicar: (j) => {
      const bonus = Math.floor(j.maxLife * 0.2);
      j.maxLife += bonus;
      j.life += bonus;
    },
  },
  {
    nome: "Escama Protetora",
    descricao: "+10 de Defesa até o fim da run.",
    precoBase: 130,
    aplicar: (j) => { j.defense += 10; },
  },
  {
    nome: "Presa Sedenta",
    descricao: "+6% de Roubo de Vida até o fim da run.",
    precoBase: 170,
    aplicar: (j) => { j.lifesteal += 0.06; },
  },
  {
    nome: "Ampulheta Rachada",
    descricao: "Zonas de Parry (Perfeito e Bloqueio) mais largas até o fim da run.",
    precoBase: 150,
    aplicar: (j) => { j.bonusJanelaParry += 6; },
  },
  {
    nome: "Bolsa do Avarento",
    descricao: "+25% de Ouro coletado até o fim da run.",
    precoBase: 100,
    aplicar: (j) => { j.goldMultiplier += 0.25; },
  },
];

export const TEXTOS_PORTA_MERCADOR: string[] = [
  "Uma lanterna balança ao longe. Você ouve o tilintar de moedas e uma voz rouca anunciando mercadorias.",
  "Rodas rangem sobre a pedra. Uma carroça coberta de lona está estacionada no fim do corredor, cheirando a especiarias.",
  "Alguém assobia uma melodia desafinada atrás da porta. Há marcas de giz no batente: uma moeda e uma seta.",
];

export const TEXTOS_PORTA_MISTERIO: string[] = [
  "[?] A porta não tem maçaneta, apenas um símbolo que muda de forma quando você não está olhando.",
  "[?] Um silêncio absoluto vem da próxima sala. Nem seus passos fazem eco perto dela.",
  "[?] Uma luz fraca e colorida escapa pelas frestas, pulsando como uma respiração.",
  "[?] Você sente cheiro de algo familiar — e não deveria haver nada familiar aqui embaixo.",
];

export type TipoMisterio = "SANTUARIO" | "FONTE" | "VIAJANTE" | "BAU_SUSPEITO" | "PEDRA_SANGUE";
export const TIPOS_MISTERIO: TipoMisterio[] = ["SANTUARIO", "FONTE", "VIAJANTE", "BAU_SUSPEITO", "PEDRA_SANGUE"];

export function sortear<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)]!;
}
