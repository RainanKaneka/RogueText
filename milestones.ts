// milestones.ts — Marcos permanentes (tela de Marcos) e os bônus que eles liberam.
//
// Os marcos 1–4 (Andar 5, Andar 7, Andar 10, Mestre do Parry) já eram tratados no loadout/classes.
// Os marcos 5–9 abaixo têm a condição e o efeito centralizados aqui.

import type { SaveData } from "./saveData.js";
import { expeditions } from "./expeditions.js";

export const TOTAL_EXPEDICOES = Object.keys(expeditions).length;
export const META_CHEFES_FINAIS = 15;
export const META_MONSTROS_DIARIO = 50;
export const BONUS_DANO_CHEFES = 0.08;
export const MULT_JANELA_INTOCAVEL = 1.15;
export const DESCONTO_REFINO = 0.25;
export const NIVEL_MAX_DESCONTO_REFINO = 3;
export const NIVEL_MESTRE_FERREIRO = 5;

export const FLAG_INTOCAVEL = "marco_intocavel";
export const FLAG_MESTRE_FERREIRO = "marco_mestre_ferreiro";

const temFlagSave = (save: SaveData, flag: string) => (save.flags ?? []).includes(flag);

/** M5 — Desbravador: concluir todas as expedições. */
export function temDesbravador(save: SaveData): boolean {
  return new Set(save.expedicoesConcluidas ?? []).size >= TOTAL_EXPEDICOES;
}
/** M6 — Caçador de Chefes: derrotar 15 chefes finais (andar 10). */
export function temCacadorDeChefes(save: SaveData): boolean {
  return (save.chefesFinaisDerrotados ?? 0) >= META_CHEFES_FINAIS;
}
/** M7 — Intocável: derrotar um chefe final sem sofrer dano. */
export function temIntocavel(save: SaveData): boolean {
  return temFlagSave(save, FLAG_INTOCAVEL);
}
/** M8 — Mestre Ferreiro: refinar uma arma até +5 (fica valendo mesmo se a arma for perdida depois). */
export function temMestreFerreiro(save: SaveData): boolean {
  return temFlagSave(save, FLAG_MESTRE_FERREIRO) || Object.values(save.refinos ?? {}).some(n => n >= NIVEL_MESTRE_FERREIRO);
}
/** M9 — Enciclopédia Viva: registrar 50 monstros no Diário. */
export function temEnciclopediaViva(save: SaveData): boolean {
  return (save.monstrosVistos ?? []).length >= META_MONSTROS_DIARIO;
}
