// agouros.ts — Agouros do Arcano e da Calamidade (fase 4 das dificuldades, dificuldades.md seção 6)
//
// No começo de cada andar sorteia-se 1 Agouro (2 do andar 6 em diante). Cada um muda uma regra
// do andar inteiro; alguns trazem vantagem junto com o risco.

export type IdAgouro =
  | "LUA_DE_SANGUE"
  | "NEVOA_ARCANA"
  | "FOME"
  | "ECLIPSE"
  | "PESTE"
  | "MARE_CAOTICA"
  | "GANANCIA"
  | "VIGILIA";

export interface InfoAgouro { nome: string; cor: string; dica: string }

export const AGOUROS: Record<IdAgouro, InfoAgouro> = {
  LUA_DE_SANGUE: { nome: "Lua de Sangue", cor: "#ff6b6b", dica: "Inimigos curam 10% da vida máxima quando um golpe passa pela sua defesa (o PERFEITO impede)." },
  NEVOA_ARCANA: { nome: "Névoa Arcana", cor: "#9b8cff", dica: "Habilidades custam 30% mais mana e energia." },
  FOME: { nome: "Fome", cor: "#e8a33d", dica: "Curas e poções curam 50% menos." },
  ECLIPSE: { nome: "Eclipse", cor: "#c77dff", dica: "Janela dourada da defesa 20% menor." },
  PESTE: { nome: "Peste", cor: "#a9e34b", dica: "Condições duram +1 turno, nos dois lados." },
  MARE_CAOTICA: { nome: "Maré Caótica", cor: "#4dabf7", dica: "A cada 3 turnos, um inimigo ataca uma vez a mais." },
  GANANCIA: { nome: "Ganância", cor: "#fcc419", dica: "+40% de ouro, mas o mercador cobra 50% a mais." },
  VIGILIA: { nome: "Vigília", cor: "#adb5bd", dica: "Sem fogueira neste andar; ao derrotar o chefe, +1 baú Épico." },
};

export const CURA_LUA_DE_SANGUE = 0.10;
export const MULT_CUSTO_NEVOA = 1.3;
export const MULT_CURA_FOME = 0.5;
export const MULT_JANELA_ECLIPSE = 0.8;
export const BONUS_DURACAO_PESTE = 1;
export const CICLO_MARE_CAOTICA = 3;
export const MULT_OURO_GANANCIA = 1.4;
export const MULT_PRECO_GANANCIA = 1.5;

/** Sorteia `qtd` Agouros diferentes. */
export function sortearAgouros(qtd: number): IdAgouro[] {
  const ids = (Object.keys(AGOUROS) as IdAgouro[]).sort(() => Math.random() - 0.5);
  return ids.slice(0, Math.max(0, Math.min(ids.length, qtd)));
}

/** Etiquetas dos Agouros ativos, com a regra no title. */
export function renderTagsAgourosHTML(agouros: IdAgouro[]): string {
  return agouros.map(id => {
    const a = AGOUROS[id];
    return `<span class="tag-agouro" style="color:${a.cor};border-color:${a.cor};" title="${a.dica}">☾ ${a.nome}</span>`;
  }).join("");
}

// ---------------------------------------------------------------------
// Estado do andar atual (lido por enemies.ts, mainCharacter.ts e enemyIntents.ts)
// ---------------------------------------------------------------------

export const estadoAndar = {
  agouros: [] as IdAgouro[],
  /** Marca da Calamidade: multiplicador de dano dos inimigos (1 = sem marca). */
  multMarca: 1,
};

export function temAgouro(id: IdAgouro): boolean {
  return estadoAndar.agouros.includes(id);
}

export function definirAgourosDoAndar(ids: IdAgouro[]) { estadoAndar.agouros = [...ids]; }
export function definirMultMarca(v: number) { estadoAndar.multMarca = v; }

/** Duração de uma condição com a Peste aplicada. */
export function duracaoComPeste(duracao: number): number {
  return temAgouro("PESTE") && duracao > 0 ? duracao + BONUS_DURACAO_PESTE : duracao;
}

/** Custo de mana/energia com a Névoa Arcana aplicada. */
export function custoComNevoa(custo: number): number {
  return temAgouro("NEVOA_ARCANA") && custo > 0 ? Math.ceil(custo * MULT_CUSTO_NEVOA) : custo;
}
