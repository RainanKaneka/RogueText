// affixes.ts — Afixos de monstro das dificuldades (ver dificuldades.md, seção 5).
//
// Cada afixo é uma regra curta que pede uma resposta diferente do jogador.
// Elites recebem afixos a partir do Desafiador; inimigos comuns a partir do Pesadelo.
// Os efeitos ficam onde o combate já acontece: enemies.ts (dano recebido, regeneração),
// enemyIntents.ts (Frenético) e Controller.ts (turno inimigo, defesa, mortes).

export type IdAfixo =
  | "VAMPIRICO"
  | "BLINDADO"
  | "REGENERANTE"
  | "ESPINHOSO"
  | "FRENETICO"
  | "VELOZ"
  | "INVOCADOR"
  | "AMALDICOADOR"
  | "EXPLOSIVO"
  | "ANULADOR";

export interface InfoAfixo {
  nome: string;
  cor: string;
  dica: string;
}

export const AFIXOS: Record<IdAfixo, InfoAfixo> = {
  VAMPIRICO: { nome: "Vampírico", cor: "#ff6b6b", dica: "Cura 20% do dano que causa a você. Dano bloqueado não cura." },
  BLINDADO: { nome: "Blindado", cor: "#74c0fc", dica: "Recebe 30% menos dano até levar 3 golpes; depois a blindagem quebra." },
  REGENERANTE: { nome: "Regenerante", cor: "#69db7c", dica: "Cura 5% da vida máxima no começo de cada turno." },
  ESPINHOSO: { nome: "Espinhoso", cor: "#ffa94d", dica: "Devolve 15% do dano de ataques básicos corpo a corpo. Magias e armas à distância não sofrem." },
  FRENETICO: { nome: "Frenético", cor: "#ff8787", dica: "Abaixo de 30% de vida, causa +50% de dano." },
  VELOZ: { nome: "Veloz", cor: "#e9ecef", dica: "A cada 3 turnos, ataca duas vezes." },
  INVOCADOR: { nome: "Invocador", cor: "#da77f2", dica: "A cada 3 turnos, chama 1 lacaio fraco." },
  AMALDICOADOR: { nome: "Amaldiçoador", cor: "#b197fc", dica: "Seus golpes aplicam Queimando, Envenenado ou Lentidão." },
  EXPLOSIVO: { nome: "Explosivo", cor: "#ffd43b", dica: "Explode ao morrer, ferindo você (nunca abaixo de 1 de vida)." },
  ANULADOR: { nome: "Anulador", cor: "#adb5bd", dica: "Anula a primeira habilidade usada contra ele em cada combate." },
};

const TODOS_AFIXOS = Object.keys(AFIXOS) as IdAfixo[];

/** Sorteia `qtd` afixos diferentes. */
export function sortearAfixos(qtd: number): IdAfixo[] {
  const pool = [...TODOS_AFIXOS];
  const escolhidos: IdAfixo[] = [];
  while (escolhidos.length < qtd && pool.length > 0) {
    const i = Math.floor(Math.random() * pool.length);
    escolhidos.push(pool.splice(i, 1)[0]!);
  }
  return escolhidos;
}

/** Tags retrô dos afixos ao lado do nome do inimigo. */
export function renderTagsAfixosHTML(afixos: readonly IdAfixo[]): string {
  return afixos
    .map((id) => {
      const a = AFIXOS[id];
      return ` <span class="tag-afixo" style="color:${a.cor};border-color:${a.cor};" title="${a.nome}: ${a.dica}">${a.nome}</span>`;
    })
    .join("");
}

/** Dano extra do Frenético (abaixo de 30% de vida). */
export const MULT_FRENETICO = 1.5;
export const LIMIAR_FRENETICO = 0.3;
export const REDUCAO_BLINDADO = 0.3;
export const GOLPES_BLINDAGEM = 3;
export const CURA_REGENERANTE = 0.05;
export const ROUBO_VAMPIRICO = 0.2;
export const REFLEXO_ESPINHOSO = 0.15;
export const CICLO_VELOZ_INVOCADOR = 3;
/** Dano da explosão em relação ao ataque do inimigo (antes da defesa). */
export const MULT_EXPLOSAO = 0.8;
