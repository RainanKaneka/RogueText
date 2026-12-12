const SAVE_KEY = 'roguetext_save';

export interface AlvoDeCaca {
  tipo: "RECEITA" | "MATERIAL";
  nome: string;
}

export interface SaveData {
  andarMaxAlcancado: number;
  gold: number;
  armasExtras: string[];
  armadurasExtras: string[];
  acessoriosExtras: string[];
  consumiveisExtras: string[];
  flags?: string[];
  drops?: Record<string, number>;
  armaduraEquipada?: string;
  acessorioEquipado?: string; // Legacy
  acessoriosEquipados?: string[];
  itemSeguroEquipado?: string | undefined;
  armaEquipada?: string;
  /** Legado: chegadas por andar sem separar expedição/dificuldade (vale só para o Normal). */
  historicoAndares?: Record<number, number>;
  /** Chegadas por andar em cada "expedição#dificuldade" — base da Viagem Rápida. */
  historicoAndaresPorModo?: Record<string, Record<number, number>>;
  expedicoesConcluidas?: string[];
  /** Maior dificuldade concluída em cada expedição (0 = Normal … 4 = Calamidade). */
  dificuldadeConcluida?: Record<string, number>;
  /** Última dificuldade escolhida em cada expedição, para o cartaz lembrar. */
  dificuldadeEscolhida?: Record<string, number>;
  monstrosVistos?: string[];
  /** Chefes finais (andar 10) derrotados em qualquer expedição — marco Caçador de Chefes. */
  chefesFinaisDerrotados?: number;
  itensVistos?: string[];
  /** Nível de refinamento (+1 a +5) por nome de arma. Perder a última cópia da arma perde o refino. */
  refinos?: Record<string, number>;
  /** Grau (0–4) por nome de item. Perder a última cópia do item perde o Grau. */
  graus?: Record<string, number>;
  /** Ecos (moeda do Altar dos Juramentos). */
  ecos?: number;
  /** Nível de cada nó do Altar dos Juramentos. */
  juramentos?: Record<string, number>;
  /** Runas encaixadas por nome de item (na ordem dos encaixes). Perder a última cópia perde as runas. */
  encaixes?: Record<string, string[]>;
  /** Habilidades fixadas como favoritas no menu de combate (ocupam as primeiras teclas). */
  skillsFavoritas?: string[];
  /** Última expedição jogada (o Lobby sugere voltar nela). */
  ultimaExpedicao?: { id: string; andar: number; resultado: string };
  /** Andar mais fundo alcançado em cada expedição. */
  andarMaxPorExpedicao?: Record<string, number>;
  /** Expedições que o jogador já iniciou pelo menos uma vez (Fase 4.5). */
  expedicoesVisitadas?: string[];
  /** Receita do Ferreiro ou Material fixado como Alvo de Caça no Diário (Fase 4.5). */
  alvoDeCaca?: AlvoDeCaca | null;
}

const DEFAULT_SAVE: SaveData = {
  andarMaxAlcancado: 0,
  gold: 0,
  armasExtras: [],
  armadurasExtras: [],
  acessoriosExtras: [],
  consumiveisExtras: [],
  flags: [],
  drops: {},
  historicoAndares: {},
  expedicoesConcluidas: [],
  monstrosVistos: [],
  itensVistos: [],
};

export function lerSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
    }
  } catch (e) {
    // Se estiver corrompido ou erro de parse, retorna default
    console.error('Erro ao ler save:', e);
  }
  return { ...DEFAULT_SAVE };
}

export function salvarSave(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Erro ao salvar progresso:', e);
  }
}

export function atualizarAndarMax(andarAtual: number): void {
  const save = lerSave();
  if (andarAtual > save.andarMaxAlcancado) {
    save.andarMaxAlcancado = andarAtual;
    salvarSave(save);
  }
}

/**
 * Registra a vitória sobre o chefe final na dificuldade jogada.
 * Devolve true se isso liberou uma dificuldade nova nessa expedição.
 */
export function registrarExpedicaoConcluida(expedicaoId: string, dificuldade = 0, dificuldadeMax = 4): boolean {
  const save = lerSave();
  if (!save.expedicoesConcluidas) {
    save.expedicoesConcluidas = [];
  }
  const antes = maiorDificuldadeConcluida(save, expedicaoId);
  if (!save.expedicoesConcluidas.includes(expedicaoId)) save.expedicoesConcluidas.push(expedicaoId);
  save.dificuldadeConcluida = { ...(save.dificuldadeConcluida ?? {}), [expedicaoId]: Math.max(antes, dificuldade) };
  if (!save.expedicoesVisitadas) save.expedicoesVisitadas = [];
  if (!save.expedicoesVisitadas.includes(expedicaoId)) {
    save.expedicoesVisitadas.push(expedicaoId);
  }
  salvarSave(save);
  return dificuldade > antes && dificuldade < dificuldadeMax;
}

/** Maior dificuldade concluída na expedição: -1 se nunca concluiu. Saves antigos contam como Normal. */
export function maiorDificuldadeConcluida(save: SaveData, expedicaoId: string): number {
  const reg = save.dificuldadeConcluida?.[expedicaoId];
  if (typeof reg === "number") return reg;
  return (save.expedicoesConcluidas ?? []).includes(expedicaoId) ? 0 : -1;
}

/** Maior dificuldade que o jogador pode escolher na expedição (Normal sempre; cada vitória libera a próxima). */
export function dificuldadeMaxLiberada(save: SaveData, expedicaoId: string, dificuldadeMax = 4): number {
  return Math.min(dificuldadeMax, maiorDificuldadeConcluida(save, expedicaoId) + 1);
}

/** Dificuldade escolhida no cartaz da expedição (sempre dentro do que está liberado). */
export function lerDificuldadeEscolhida(expedicaoId: string, dificuldadeMax = 4): number {
  const save = lerSave();
  const d = save.dificuldadeEscolhida?.[expedicaoId] ?? 0;
  return Math.max(0, Math.min(d, dificuldadeMaxLiberada(save, expedicaoId, dificuldadeMax)));
}

export function salvarDificuldadeEscolhida(expedicaoId: string, dificuldade: number): void {
  const save = lerSave();
  save.dificuldadeEscolhida = { ...(save.dificuldadeEscolhida ?? {}), [expedicaoId]: dificuldade };
  salvarSave(save);
}

/** Soma 1 chefe final derrotado e devolve o novo total. */
export function registrarChefeFinalDerrotado(): number {
  const save = lerSave();
  save.chefesFinaisDerrotados = (save.chefesFinaisDerrotados ?? 0) + 1;
  salvarSave(save);
  return save.chefesFinaisDerrotados;
}

export function registrarMonstroVisto(monstroId: string): void {
  const save = lerSave();
  if (!save.monstrosVistos) {
    save.monstrosVistos = [];
  }
  if (!save.monstrosVistos.includes(monstroId)) {
    save.monstrosVistos.push(monstroId);
    salvarSave(save);
  }
}

export function registrarItemVisto(itemId: string): void {
  const save = lerSave();
  if (!save.itensVistos) {
    save.itensVistos = [];
  }
  if (!save.itensVistos.includes(itemId)) {
    save.itensVistos.push(itemId);
    salvarSave(save);
  }
}

/** Chave do histórico de andares: cada expedição em cada dificuldade tem o seu. */
export const chaveModoAndares = (expedicaoId: string, dificuldade: number): string => `${expedicaoId}#${dificuldade}`;

/** Chegadas para um andar liberar a Viagem Rápida até ele. */
export const CHEGADAS_VIAGEM_RAPIDA = 10;

export function registrarChegadaAndar(andar: number, expedicaoId: string, dificuldade: number): void {
  const save = lerSave();
  const chave = chaveModoAndares(expedicaoId, dificuldade);
  const porModo = save.historicoAndaresPorModo ?? {};
  const hist = porModo[chave] ?? {};
  hist[andar] = (hist[andar] || 0) + 1;
  porModo[chave] = hist;
  save.historicoAndaresPorModo = porModo;
  salvarSave(save);
}

/**
 * Andares (>1) liberados para a Viagem Rápida nesta expedição e dificuldade, do maior para o menor.
 * O histórico antigo (sem dificuldade) só conta no Normal, onde ele foi feito.
 */
export function andaresViagemRapida(expedicaoId: string, dificuldade: number, maxAndar: number): number[] {
  const save = lerSave();
  const hist = save.historicoAndaresPorModo?.[chaveModoAndares(expedicaoId, dificuldade)] ?? {};
  const legado = dificuldade === 0 ? (save.historicoAndares ?? {}) : {};
  const andares = new Set([...Object.keys(hist), ...Object.keys(legado)].map(Number));
  return [...andares]
    .filter(a => a > 1 && a <= maxAndar && ((hist[a] ?? 0) + (legado[a] ?? 0)) >= CHEGADAS_VIAGEM_RAPIDA)
    .sort((a, b) => b - a);
}

export function adicionarGold(quantidade: number): void {
  const save = lerSave();
  save.gold += quantidade;
  salvarSave(save);
}

export function gastarGold(quantidade: number): boolean {
  const save = lerSave();
  if (save.gold >= quantidade) {
    save.gold -= quantidade;
    salvarSave(save);
    return true;
  }
  return false;
}

export function adicionarArmaExtra(nomeArma: string): void {
  const save = lerSave();
  save.armasExtras.push(nomeArma);
  salvarSave(save);
}

export function adicionarArmaduraExtra(nome: string): void {
  const save = lerSave();
  save.armadurasExtras.push(nome);
  salvarSave(save);
}

export function adicionarAcessorioExtra(nome: string): void {
  const save = lerSave();
  save.acessoriosExtras.push(nome);
  salvarSave(save);
}

export function removerItemExtra(nomeItem: string): void {
  const save = lerSave();
  let removido = false;
  const iArma = save.armasExtras.indexOf(nomeItem);
  if (iArma !== -1) {
    save.armasExtras.splice(iArma, 1);
    removido = true;
    // Sem cópias restantes da arma: o refinamento se perde junto com ela
    if (!save.armasExtras.includes(nomeItem) && save.refinos?.[nomeItem]) {
      delete save.refinos[nomeItem];
    }
  }
  
  const iArmadura = save.armadurasExtras.indexOf(nomeItem);
  if (!removido && iArmadura !== -1) { save.armadurasExtras.splice(iArmadura, 1); removido = true; }
  
  const iAcc = save.acessoriosExtras.indexOf(nomeItem);
  if (!removido && iAcc !== -1) { save.acessoriosExtras.splice(iAcc, 1); removido = true; }

  // Sem cópias restantes do item: o Grau se perde junto
  const aindaTem = save.armasExtras.includes(nomeItem) || save.armadurasExtras.includes(nomeItem) || save.acessoriosExtras.includes(nomeItem);
  if (removido && !aindaTem && save.graus?.[nomeItem]) delete save.graus[nomeItem];
  if (removido && !aindaTem && save.encaixes?.[nomeItem]) delete save.encaixes[nomeItem];
  
  if (removido) salvarSave(save);
}

export function limparArmasExtras(): void {
  const save = lerSave();
  save.armasExtras = [];
  salvarSave(save);
}

export function adicionarConsumivelExtra(nomeItem: string): void {
  const save = lerSave();
  save.consumiveisExtras.push(nomeItem);
  salvarSave(save);
}

export function removerConsumivelExtra(nomeItem: string): boolean {
  const save = lerSave();
  const idx = save.consumiveisExtras.indexOf(nomeItem);
  if (idx !== -1) {
    save.consumiveisExtras.splice(idx, 1);
    salvarSave(save);
    return true;
  }
  return false;
}

export function limparConsumiveisExtras(): void {
  const save = lerSave();
  save.consumiveisExtras = [];
  salvarSave(save);
}

export function desbloquearFlag(flagName: string): void {
  const save = lerSave();
  if (!save.flags) save.flags = [];
  if (!save.flags.includes(flagName)) {
    save.flags.push(flagName);
    salvarSave(save);
  }
}

export function temFlag(flagName: string): boolean {
  const save = lerSave();
  return !!save.flags?.includes(flagName);
}

export function adicionarDrop(nome: string, quantidade: number = 1): void {
  const save = lerSave();
  if (!save.drops) save.drops = {};
  save.drops[nome] = (save.drops[nome] ?? 0) + quantidade;
  salvarSave(save);
}

export function lerDrops(): Record<string, number> {
  const save = lerSave();
  return save.drops ?? {};
}

export function consumirDrops(receita: Record<string, number>): boolean {
  const save = lerSave();
  if (!save.drops) save.drops = {};
  const dropsSeguros = save.drops;
  
  // Verifica se tem todos os materiais
  for (const [material, qtdReq] of Object.entries(receita)) {
    const qtdPossui = dropsSeguros[material] ?? 0;
    if (qtdPossui < qtdReq) return false;
  }
  
  // Consome
  for (const [material, qtdReq] of Object.entries(receita)) {
    const atual = (dropsSeguros[material] ?? 0) - qtdReq;
    if (atual <= 0) delete dropsSeguros[material];
    else dropsSeguros[material] = atual;
  }
  
  salvarSave(save);
  return true;
}

export interface LoadoutSalvo {
  arma: string;
  armadura: string;
  acessorios: string[];
  itemSeguro?: string | undefined;
}

export function salvarLoadout(loadout: LoadoutSalvo): void {
  const save = lerSave();
  save.armaEquipada = loadout.arma;
  save.armaduraEquipada = loadout.armadura;
  save.acessoriosEquipados = loadout.acessorios;
  save.itemSeguroEquipado = loadout.itemSeguro;
  salvarSave(save);
}

export function lerLoadout(): LoadoutSalvo {
  const save = lerSave();
  let accs = save.acessoriosEquipados;
  // Migração legacy se o array não existir mas o acessorio único existir
  if (!accs && save.acessorioEquipado) {
    accs = [save.acessorioEquipado];
  }

  return {
    arma: save.armaEquipada ?? "Espada Quebrada",
    armadura: save.armaduraEquipada ?? "Robes Rasgados",
    acessorios: accs ?? ["Sem Acessório"],
    itemSeguro: save.itemSeguroEquipado
  };
}

export function lerRefinos(): Record<string, number> {
  return { ...(lerSave().refinos ?? {}) };
}

export function definirRefino(nomeArma: string, nivel: number): void {
  const save = lerSave();
  if (!save.refinos) save.refinos = {};
  if (nivel <= 0) delete save.refinos[nomeArma];
  else save.refinos[nomeArma] = nivel;
  salvarSave(save);
}

export function lerGraus(): Record<string, number> {
  return { ...(lerSave().graus ?? {}) };
}

export function definirGrau(nomeItem: string, grau: number): void {
  const save = lerSave();
  if (!save.graus) save.graus = {};
  if (grau <= 0) delete save.graus[nomeItem];
  else save.graus[nomeItem] = grau;
  salvarSave(save);
}

/** Item trazido de uma run: fica com o maior Grau entre o que já tinha e o da dificuldade. */
export function registrarGrauItem(nomeItem: string, grau: number): void {
  if (grau <= 0) return;
  const save = lerSave();
  const atual = save.graus?.[nomeItem] ?? 0;
  if (grau <= atual) return;
  save.graus = { ...(save.graus ?? {}), [nomeItem]: grau };
  salvarSave(save);
}

export function lerSkillsFavoritas(): string[] {
  return [...(lerSave().skillsFavoritas ?? [])];
}

export function alternarSkillFavorita(nome: string): string[] {
  const save = lerSave();
  const atual = save.skillsFavoritas ?? [];
  save.skillsFavoritas = atual.includes(nome) ? atual.filter(n => n !== nome) : [...atual, nome];
  salvarSave(save);
  return [...save.skillsFavoritas];
}

/** Registra o fim de uma run: última expedição jogada e recorde de andar dela. */
export function registrarFimDeRun(expedicaoId: string, andar: number, resultado: string): void {
  const save = lerSave();
  save.ultimaExpedicao = { id: expedicaoId, andar, resultado };
  const recordes = save.andarMaxPorExpedicao ?? {};
  recordes[expedicaoId] = Math.max(recordes[expedicaoId] ?? 0, andar);
  save.andarMaxPorExpedicao = recordes;
  if (!save.expedicoesVisitadas) save.expedicoesVisitadas = [];
  if (!save.expedicoesVisitadas.includes(expedicaoId)) {
    save.expedicoesVisitadas.push(expedicaoId);
  }
  salvarSave(save);
}

/** Marca uma expedição como visitada logo ao iniciá-la (libera sua página no Diário 2.0). */
export function registrarExpedicaoVisitada(expedicaoId: string): void {
  const save = lerSave();
  if (!save.expedicoesVisitadas) save.expedicoesVisitadas = [];
  if (!save.expedicoesVisitadas.includes(expedicaoId)) {
    save.expedicoesVisitadas.push(expedicaoId);
    salvarSave(save);
  }
}

/** Retorna todas as expedições já visitadas (retrocompatível com saves anteriores à Fase 4.5). */
export function lerExpedicoesVisitadas(): string[] {
  const save = lerSave();
  const visitadas = new Set<string>(save.expedicoesVisitadas ?? []);
  (save.expedicoesConcluidas ?? []).forEach((id) => visitadas.add(id));
  if (save.ultimaExpedicao?.id) visitadas.add(save.ultimaExpedicao.id);
  Object.keys(save.andarMaxPorExpedicao ?? {}).forEach((id) => visitadas.add(id));
  if (save.andarMaxAlcancado > 0 || (save.monstrosVistos?.length ?? 0) > 0) {
    visitadas.add("ancient_dungeon");
  }
  const ordemCanonica = ["ancient_dungeon", "frost_mountain", "flame_kingdom", "shadow_realm"];
  return ordemCanonica.filter((id) => visitadas.has(id));
}

export function lerAlvoDeCaca(): AlvoDeCaca | null {
  return lerSave().alvoDeCaca ?? null;
}

export function definirAlvoDeCaca(alvo: AlvoDeCaca | null): void {
  const save = lerSave();
  save.alvoDeCaca = alvo;
  salvarSave(save);
}

/** Fixa ou desfixa uma Receita ou Material como [★ Alvo de Caça]. */
export function alternarAlvoDeCaca(tipo: AlvoDeCaca["tipo"], nome: string): AlvoDeCaca | null {
  const atual = lerAlvoDeCaca();
  if (atual && atual.tipo === tipo && atual.nome === nome) {
    definirAlvoDeCaca(null);
    return null;
  }
  const novo: AlvoDeCaca = { tipo, nome };
  definirAlvoDeCaca(novo);
  return novo;
}

// =====================================================================
// FASE 5 — Ecos, Juramentos, Runas encaixadas, Refino alto
// =====================================================================

export function lerEcos(): number {
  return lerSave().ecos ?? 0;
}

export function adicionarEcos(qtd: number): void {
  if (qtd <= 0) return;
  const save = lerSave();
  save.ecos = (save.ecos ?? 0) + qtd;
  salvarSave(save);
}

export function lerJuramentos(): Record<string, number> {
  return { ...(lerSave().juramentos ?? {}) };
}

/** Gasta `custo` Ecos e sobe o nó para `nivel`. Devolve false se faltar Ecos. */
export function comprarJuramento(id: string, nivel: number, custo: number): boolean {
  const save = lerSave();
  if ((save.ecos ?? 0) < custo) return false;
  save.ecos = (save.ecos ?? 0) - custo;
  save.juramentos = { ...(save.juramentos ?? {}), [id]: nivel };
  salvarSave(save);
  return true;
}

export function lerEncaixes(): Record<string, string[]> {
  const e = lerSave().encaixes ?? {};
  return Object.fromEntries(Object.entries(e).map(([k, v]) => [k, [...v]]));
}

/**
 * Encaixa uma runa (tirada dos materiais do Lobby) no encaixe `slot` do item.
 * Se o encaixe já tinha runa, a antiga é destruída. Devolve o nome da runa destruída (ou null).
 */
export function encaixarRuna(item: string, slot: number, runa: string): { ok: boolean; destruida: string | null } {
  const save = lerSave();
  const drops = save.drops ?? {};
  if ((drops[runa] ?? 0) <= 0) return { ok: false, destruida: null };
  drops[runa] = (drops[runa] ?? 0) - 1;
  if (drops[runa]! <= 0) delete drops[runa];
  save.drops = drops;
  const lista = [...(save.encaixes?.[item] ?? [])];
  const destruida = lista[slot] ?? null;
  while (lista.length < slot) lista.push("");
  lista[slot] = runa;
  save.encaixes = { ...(save.encaixes ?? {}), [item]: lista };
  salvarSave(save);
  return { ok: true, destruida: destruida || null };
}

/** Refino +6 a +10: liberado ao concluir qualquer expedição no Arcano (ou acima). */
export function refinoAltoLiberado(save: SaveData = lerSave()): boolean {
  return Object.values(save.dificuldadeConcluida ?? {}).some(d => d >= 3);
}
