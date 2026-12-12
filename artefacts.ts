import type { Habilidade, Raridade } from "./actions.js";
import { mainCharacter } from "./mainCharacter.js";
import { enemy } from "./enemies.js";
import { pushCombatLog } from "./combatLog.js";
import { aquecerGeada } from "./climate.js";
import { registrarContrajogoSoberano } from "./bossMechanics.js";
import { andarEfetivoLoot, bauDoChefe, aplicarTetoLoot, type TetoLoot } from "./balance.js";

export interface ActiveBuff {
  name: string;
  duration: number;
  apply?: (jogador: mainCharacter) => void;
  remove?: (jogador: mainCharacter) => void;
  onTurn?: (jogador: mainCharacter) => void;
  onExpire?: (jogador: mainCharacter) => void;
}

export interface IConsumivel {
  name: string;
  description: string;
  price: number;
  requiresTarget?: boolean;
  usar: (jogador: mainCharacter, alvo?: enemy) => ActiveBuff | void;
}

export type ScalingGrade = "S" | "A" | "B" | "C" | "D" | "E";

export interface IWeapons {
  name: string;
  description: string;
  habilidade: Habilidade | undefined;
  raridade: Raridade;
  price: number;
  damage: number;
  levelRequired: number;
  scaling: {
    strength: ScalingGrade;
    dexterity: ScalingGrade;
    intelligence: ScalingGrade;
    luck?: ScalingGrade;
  };
  calcularDano: (jogador: mainCharacter) => number;
  /** Efeito ao acertar um ataque básico. Retorna uma tag curta para o log (ex.: "Queimando!"). */
  aoAcertar?: (jogador: mainCharacter, alvo: enemy, inimigos: enemy[], danoCausado: number) => string | void;
  /** Recompensa Exclusiva de Expedição: nunca aparece em baús, drops comuns ou na Loja. */
  exclusivaDe?: string;
  /** Materiais para forjar no Ferreiro. */
  receita?: Record<string, number>;
  /** Atributo mínimo para o dano cheio. Abaixo dele a arma causa 30% menos dano. */
  requisito?: RequisitoArma;
}

export type AtributoRequisito = "strength" | "dexterity" | "intelligence" | "luck";
export interface RequisitoArma { atributo: AtributoRequisito; valor: number }

/** Penalidade de dano ao empunhar uma arma sem o atributo exigido. */
export const PENALIDADE_REQUISITO = 0.30;
const SIGLA_REQUISITO: Record<AtributoRequisito, string> = { strength: "FOR", dexterity: "DES", intelligence: "INT", luck: "SOR" };

export function atendeRequisito(arma: Pick<IWeapons, "requisito">, jogador: mainCharacter): boolean {
  return !arma.requisito || jogador[arma.requisito.atributo] >= arma.requisito.valor;
}

/** Ex.: "Requer 14 FOR". Vazio se a arma não tem requisito. */
export function textoRequisito(arma: Pick<IWeapons, "requisito">): string {
  return arma.requisito ? `Requer ${arma.requisito.valor} ${SIGLA_REQUISITO[arma.requisito.atributo]}` : "";
}

// Multiplicadores de escalonamento por grau (% do atributo adicionado ao dano)
const SCALING_MULT: Record<ScalingGrade, number> = {
  S: 0.25,
  A: 0.18,
  B: 0.12,
  C: 0.07,
  D: 0.03,
  E: 0.01,
};

const calcAttrBonus = (attr: number, mult: number) => {
  return Math.floor((attr * 2 + Math.pow(attr, 2) * 0.6) * mult);
};

const calcDano = (arma: Pick<IWeapons, "damage" | "scaling" | "requisito">, jogador: mainCharacter): number => {
  const luckScaling = arma.scaling.luck ? SCALING_MULT[arma.scaling.luck] : 0;
  const bonus =
    calcAttrBonus(jogador.strength, SCALING_MULT[arma.scaling.strength]) +
    calcAttrBonus(jogador.dexterity, SCALING_MULT[arma.scaling.dexterity]) +
    calcAttrBonus(jogador.intelligence, SCALING_MULT[arma.scaling.intelligence]) +
    calcAttrBonus(jogador.luck, luckScaling);
  const total = arma.damage + bonus;
  return atendeRequisito(arma, jogador) ? total : Math.floor(total * (1 - PENALIDADE_REQUISITO));
};

export const listaArmas: Record<string, IWeapons> = {
  // === COMUNS ===
  "Espada Quebrada": {
    name: "Espada Quebrada",
    description: "Uma espada velha e lascada. Sua arma de partida.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 0,
    damage: 18,
    levelRequired: 1,
    scaling: { strength: "C", dexterity: "D", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Adaga": {
    name: "Adaga",
    description: "Uma adaga veloz. Escala bem com Destreza.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 350,
    damage: 20,
    levelRequired: 1,
    scaling: { strength: "D", dexterity: "C", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Espada Longa": {
    name: "Espada Longa",
    description: "Uma espada equilibrada. Escala com Força e Destreza.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 350,
    damage: 20,
    levelRequired: 1,
    scaling: { strength: "C", dexterity: "D", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Cajado de Madeira": {
    name: "Cajado de Madeira",
    description: "Um cajado arcano. Escala com Inteligência.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 350,
    damage: 20,
    levelRequired: 2,
    scaling: { strength: "E", dexterity: "D", intelligence: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Arco Curto": {
    name: "Arco Curto",
    description: "Um arco ágil. Exige Destreza para aproveitar ao máximo.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 500,
    damage: 20,
    levelRequired: 5,
    scaling: { strength: "E", dexterity: "B", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Punhal Enferrujado": {
    name: "Punhal Enferrujado",
    description: "A arma mais barata. Escala com Destreza e um pouco de Sorte.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 150,
    damage: 15,
    levelRequired: 1,
    scaling: { strength: "E", dexterity: "C", intelligence: "E", luck: "D" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Maça de Ferro": {
    name: "Maça de Ferro",
    description: "Alternativa à Espada Longa para focar apenas em Força.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 400,
    damage: 22,
    levelRequired: 1,
    scaling: { strength: "C", dexterity: "E", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Adaga Venenosa": {
    name: "Adaga Venenosa",
    description: "Uma adaga revestida de toxinas letais. Tem chance de envenenar o alvo.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 400,
    damage: 18,
    levelRequired: 3,
    scaling: { strength: "E", dexterity: "B", intelligence: "D" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Harpa Arcana": {
    name: "Harpa Arcana",
    description: "Instrumento musical focado em Inteligência e Sorte.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 250,
    damage: 16,
    levelRequired: 1,
    scaling: { strength: "E", dexterity: "D", intelligence: "D", luck: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Bastão de Viajante": {
    name: "Bastão de Viajante",
    description: "Arma equilibrada para iniciantes sem rumo.",
    habilidade: undefined,
    raridade: "COMUM",
    price: 200,
    damage: 18,
    levelRequired: 1,
    scaling: { strength: "D", dexterity: "D", intelligence: "D" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },

  // === RARAS ===
  "Trompete do Bardo": {
    name: "Trompete do Bardo",
    description: "Um trompete arcano. Escala com sorte.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1200,
    damage: 21,
    levelRequired: 0,
    scaling: { strength: "E", dexterity: "D", intelligence: "E", luck: "B" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Tomo Antigo": {
    name: "Tomo Antigo",
    description: "Um livro antigo. Escala com Inteligência.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1300,
    damage: 23,
    levelRequired: 0,
    scaling: { strength: "E", dexterity: "D", intelligence: "B", luck: "D" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Cajado do Aprendiz": {
    name: "Cajado do Aprendiz",
    description: "Um cajado típico de iniciantes na magia.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1500,
    damage: 27,
    levelRequired: 6,
    scaling: { strength: "E", dexterity: "D", intelligence: "B" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Machado Anão": {
    name: "Machado Anão",
    description: "Um machado pesado forjado por anões. Exige muita Força.",
    habilidade: undefined,
    raridade: "RARA",
    price: 2200,
    damage: 41,
    levelRequired: 5,
    scaling: { strength: "B", dexterity: "E", intelligence: "E" },
    requisito: { atributo: "strength", valor: 8 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Clarinete Sombrio": {
    name: "Clarinete Sombrio",
    description: "Um clarinete sombrio. Escala com Sorte e Inteligência.",
    habilidade: undefined,
    raridade: "RARA",
    price: 900,
    damage: 15,
    levelRequired: 5,
    scaling: { strength: "E", dexterity: "D", intelligence: "B", luck: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Katana": {
    name: "Katana",
    description: "Arma de alta velocidade, perfeita para cortes rápidos.",
    habilidade: undefined,
    raridade: "RARA",
    price: 2000,
    damage: 37,
    levelRequired: 4,
    scaling: { strength: "D", dexterity: "B", intelligence: "E" },
    requisito: { atributo: "dexterity", valor: 8 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Foice Negra": {
    name: "Foice Negra",
    description: "Arma para magos obscuros que lutam de perto.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1800,
    damage: 40,
    levelRequired: 5,
    scaling: { strength: "C", dexterity: "D", intelligence: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Besta de Repetição": {
    name: "Besta de Repetição",
    description: "Dispara rapidamente. Escala com Destreza e Sorte.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1650,
    damage: 30,
    levelRequired: 4,
    scaling: { strength: "E", dexterity: "B", intelligence: "E", luck: "D" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Cajado de Cristal": {
    name: "Cajado de Cristal",
    description: "Excelente foco mágico antes dos grandes artefatos.",
    habilidade: undefined,
    raridade: "RARA",
    price: 2300,
    damage: 34,
    levelRequired: 6,
    scaling: { strength: "E", dexterity: "D", intelligence: "A" },
    requisito: { atributo: "intelligence", valor: 9 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Espada Bastarda": {
    name: "Espada Bastarda",
    description: "Versátil espada de duas mãos. Boa força e agilidade razoável.",
    habilidade: undefined,
    raridade: "RARA",
    price: 2500,
    damage: 47,
    levelRequired: 6,
    scaling: { strength: "B", dexterity: "C", intelligence: "E" },
    requisito: { atributo: "strength", valor: 10 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Flauta Espectral": {
    name: "Flauta Espectral",
    description: "Um instrumento místico focado em encantar pela sorte.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1100,
    damage: 19,
    levelRequired: 5,
    scaling: { strength: "E", dexterity: "D", intelligence: "C", luck: "B" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Lança do Sentinela": {
    name: "Lança do Sentinela",
    description: "Uma lança equilibrada para defesas e estocadas.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1400,
    damage: 32,
    levelRequired: 3,
    scaling: { strength: "C", dexterity: "C", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },

  // === ÉPICAS ===
  "Martelo de Guerra": {
    name: "Martelo de Guerra",
    description: "Um martelo colossal. Escalonamento A em Força e tem chance de derrubar os inimigos.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 8000,
    damage: 58,
    levelRequired: 10,
    scaling: { strength: "A", dexterity: "C", intelligence: "E" },
    requisito: { atributo: "strength", valor: 11 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Kris Venenoso": {
    name: "Kris Venenoso",
    description: "Adaga élfica de precisão letal e mortífera.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 6000,
    damage: 44,
    levelRequired: 8,
    scaling: { strength: "E", dexterity: "A", intelligence: "D", luck: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Grimório Profano": {
    name: "Grimório Profano",
    description: "Tomo de magia negra que aumenta exponencialmente o poder arcano.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 7000,
    damage: 48,
    levelRequired: 8,
    scaling: { strength: "E", dexterity: "D", intelligence: "A", luck: "D" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Machado do Carrasco": {
    name: "Machado do Carrasco",
    description: "O machado mais pesado do reino. Focado puramente em Força brutal.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 10000,
    damage: 74,
    levelRequired: 9,
    scaling: { strength: "A", dexterity: "D", intelligence: "E" },
    requisito: { atributo: "strength", valor: 13 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Violino da Perdição": {
    name: "Violino da Perdição",
    description: "Tocar este violino traz miséria aos inimigos, e muita sorte a quem toca.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 5000,
    damage: 36,
    levelRequired: 8,
    scaling: { strength: "E", dexterity: "C", intelligence: "C", luck: "A" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Espada do Crepúsculo": {
    name: "Espada do Crepúsculo",
    description: "Espada perfeitamente balanceada entre peso, velocidade e poder mágico.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 9000,
    damage: 72,
    levelRequired: 9,
    scaling: { strength: "B", dexterity: "B", intelligence: "C" },
    requisito: { atributo: "strength", valor: 11 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },

  // === LENDÁRIAS ===
  "Lâmina da Sombra": {
    name: "Lâmina da Sombra",
    description: "Uma lâmina forjada nas sombras do além. Escala com Destreza e Força.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 14000,
    damage: 93,
    levelRequired: 7,
    scaling: { strength: "B", dexterity: "A", intelligence: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Cetro do Arcano": {
    name: "Cetro do Arcano",
    description: "Um cetro imbuído com magia ancestral. Escalonamento A em Inteligência.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 12500,
    damage: 85,
    levelRequired: 8,
    scaling: { strength: "E", dexterity: "B", intelligence: "A" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Osso do Lich": {
    name: "Osso do Lich",
    description: "Um osso amaldiçoado que irradia pura magia corrompida.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 19000,
    damage: 109,
    levelRequired: 10,
    scaling: { strength: "D", dexterity: "C", intelligence: "S" },
    requisito: { atributo: "intelligence", valor: 15 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Arco Longo Élfico": {
    name: "Arco Longo Élfico",
    description: "Arco quase perfeito que responde perfeitamente à maestria de quem o usa.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 17000,
    damage: 99,
    levelRequired: 9,
    scaling: { strength: "D", dexterity: "S", intelligence: "E" },
    requisito: { atributo: "dexterity", valor: 14 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Harpa dos Reinos": {
    name: "Harpa dos Reinos",
    description: "O instrumento definitivo, cujos acordes mudam as probabilidades do universo.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 15000,
    damage: 88,
    levelRequired: 10,
    scaling: { strength: "D", dexterity: "C", intelligence: "B", luck: "S" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Mandoble do Titã": {
    name: "Mandoble do Titã",
    description: "Uma espada colossal pesando toneladas. Só os mais fortes conseguem levantá-la.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 24000,
    damage: 134,
    levelRequired: 10,
    scaling: { strength: "S", dexterity: "E", intelligence: "E" },
    requisito: { atributo: "strength", valor: 17 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },

  // === ÚNICAS ===
  "Excalibur": {
    name: "Excalibur",
    description: "A espada lendária dos reis. Escala com Força, Destreza e Inteligência.",
    habilidade: undefined,
    raridade: "UNICA",
    price: 102000,
    damage: 201,
    levelRequired: 10,
    scaling: { strength: "B", dexterity: "A", intelligence: "S" },
    requisito: { atributo: "strength", valor: 20 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Agulha do Destino": {
    name: "Agulha do Destino",
    description: "Uma lâmina tão fina que é quase impossível de ser vista no ar.",
    habilidade: undefined,
    raridade: "UNICA",
    price: 63500,
    damage: 147,
    levelRequired: 10,
    scaling: { strength: "D", dexterity: "S", intelligence: "D", luck: "A" },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },
  "Báculo do Vazio": {
    name: "Báculo do Vazio",
    description: "Um cajado que absorve a própria luz ao seu redor.",
    habilidade: undefined,
    raridade: "UNICA",
    price: 77500,
    damage: 168,
    levelRequired: 10,
    scaling: { strength: "E", dexterity: "D", intelligence: "S", luck: "B" },
    requisito: { atributo: "intelligence", valor: 18 },
    calcularDano(jogador) { return calcDano(this, jogador); },
  },

  // =================================================================
  // RECOMPENSAS EXCLUSIVAS DE EXPEDIÇÃO (forjadas com a essência do chefe final)
  // =================================================================
  // ── Masmorra Antiga ──
  "Espada das Ruínas": {
    name: "Espada das Ruínas",
    description: "Lâmina de pedra e bronze dos antigos reis da masmorra. Seus golpes racham armaduras.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 0,
    damage: 62,
    levelRequired: 1,
    scaling: { strength: "B", dexterity: "B", intelligence: "E" },
    exclusivaDe: "ancient_dungeon",
    receita: { "Selo do Senhor da Masmorra": 1, "Placa de Ferro Assombrada": 3, "Lasca de Granito Rúnico": 3 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo) {
      if (alvo.life > 0 && Math.random() < 0.25) {
        alvo.adicionarCondicao({ nome: "Vulnerável", duracao: 2 });
        return "Armadura Rachada: Vulnerável!";
      }
    },
  },
  // ── Montanha de Gelo ──
  "Lâmina de Gelo Eterno": {
    name: "Lâmina de Gelo Eterno",
    description: "Forjada no coração do Dragão de Gelo. Pode congelar o alvo no lugar.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 0,
    damage: 108,
    levelRequired: 1,
    scaling: { strength: "B", dexterity: "A", intelligence: "E" },
    exclusivaDe: "frost_mountain",
    receita: { "Coração do Dragão de Gelo": 1, "Lágrima de Permafrost": 3, "Núcleo Glacial": 4 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo) {
      if (alvo.life > 0) registrarContrajogoSoberano(alvo, "GELO");
      if (alvo.life > 0 && !alvo.isBoss && Math.random() < 0.15) {
        alvo.adicionarCondicao({ nome: "Paralisado", duracao: 1 });
        return "Congelado!";
      }
    },
  },
  "Arco do Inverno": {
    name: "Arco do Inverno",
    description: "Arco de chifre de Yeti com cordas de permafrost. Dispara flechas glaciais adicionais.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 0,
    damage: 99,
    levelRequired: 1,
    scaling: { strength: "E", dexterity: "S", intelligence: "E" },
    exclusivaDe: "frost_mountain",
    receita: { "Coração do Dragão de Gelo": 1, "Pelo Ártico": 5, "Lágrima de Permafrost": 2 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, _inimigos, danoCausado) {
      if (alvo.life > 0) registrarContrajogoSoberano(alvo, "GELO");
      if (alvo.life > 0 && Math.random() < 0.30) {
        const extra = alvo.receberDano(Math.max(1, Math.floor(danoCausado * 0.4)));
        return `Flecha Glacial +${extra}`;
      }
    },
  },
  // ── Reino das Chamas ──
  "Espada Incandescente": {
    name: "Espada Incandescente",
    description: "O metal ainda brilha em brasa. Cada corte deixa o inimigo em chamas.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 0,
    damage: 124,
    levelRequired: 1,
    scaling: { strength: "A", dexterity: "C", intelligence: "E" },
    exclusivaDe: "flame_kingdom",
    receita: { "Coração do Dragão de Fogo": 1, "Núcleo de Magma": 4, "Escama Calcinada": 5 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, _inimigos, danoCausado) {
      if (alvo.life > 0) registrarContrajogoSoberano(alvo, "FOGO");
      if (alvo.life > 0 && Math.random() < 0.35) {
        alvo.adicionarCondicao({ nome: "Queimando", duracao: 2, danoOpcional: Math.max(5, Math.floor(danoCausado * 0.2)) });
        aquecerGeada(1, "Espada Incandescente");
        return "Queimando!";
      }
    },
  },
  "Cajado do Vulcão": {
    name: "Cajado do Vulcão",
    description: "Um cajado de obsidiana com magma vivo no núcleo. Golpes podem entrar em erupção.",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 0,
    damage: 94,
    levelRequired: 1,
    scaling: { strength: "E", dexterity: "D", intelligence: "S" },
    exclusivaDe: "flame_kingdom",
    receita: { "Coração do Dragão de Fogo": 1, "Pena de Fênix": 2, "Brasa Viva": 6 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, inimigos, danoCausado) {
      if (alvo.life > 0) registrarContrajogoSoberano(alvo, "FOGO");
      const outros = inimigos.filter(i => i !== alvo && i.life > 0);
      if (outros.length > 0 && Math.random() < 0.30) {
        const respingo = Math.max(1, Math.floor(danoCausado * 0.35));
        outros.forEach(i => i.receberDano(respingo));
        return `Erupção ${respingo} em área`;
      }
    },
  },
  // ── Reino das Trevas ──
  "Foice do Ceifeiro": {
    name: "Foice do Ceifeiro",
    description: "A foice que colhe almas. Ceifa instantaneamente criaturas à beira da morte.",
    habilidade: undefined,
    raridade: "UNICA",
    price: 0,
    damage: 188,
    levelRequired: 1,
    scaling: { strength: "A", dexterity: "B", intelligence: "E", luck: "C" },
    exclusivaDe: "shadow_realm",
    receita: { "Coroa do Senhor das Trevas": 1, "Cristal de Alma": 4, "Pó de Alma Condensada": 2 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo) {
      if (alvo.life > 0 && !alvo.isBoss && alvo.life <= alvo.maxLife * 0.15) {
        alvo.life = 0;
        return "CEIFADO!";
      }
    },
  },
  "Cajado do Abismo": {
    name: "Cajado do Abismo",
    description: "Bebe a essência do alvo a cada golpe, devolvendo Mana ao portador.",
    habilidade: undefined,
    raridade: "UNICA",
    price: 0,
    damage: 159,
    levelRequired: 1,
    scaling: { strength: "E", dexterity: "D", intelligence: "S", luck: "C" },
    exclusivaDe: "shadow_realm",
    receita: { "Coroa do Senhor das Trevas": 1, "Sangue Vampírico": 4, "Fragmento de Sombra": 6 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(jogador, _alvo, _inimigos, danoCausado) {
      if (jogador.maxMana <= 0) return;
      const antes = jogador.mana;
      jogador.mana = Math.min(jogador.maxMana, jogador.mana + Math.max(3, Math.floor(danoCausado * 0.1)));
      const ganho = jogador.mana - antes;
      if (ganho > 0) return `Abismo +${ganho} MP`;
    },
  },
  // ---- Armas novas (dez/2026) ----
  "Machadinha de Lenhador": {
    name: "Machadinha de Lenhador",
    description: "Machado curto de cabo gasto. Ao acertar: 12% de chance de causar Sangramento (2t).",
    habilidade: undefined,
    raridade: "COMUM",
    price: 450,
    damage: 22,
    levelRequired: 1,
    scaling: { strength: "C", dexterity: "D", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, _inimigos, danoCausado) {
      if (alvo.life > 0 && Math.random() < 0.12) {
        alvo.adicionarCondicao({ nome: "Sangrando", duracao: 2, danoOpcional: Math.max(3, Math.floor(danoCausado * 0.15)) });
        return "Sangrando!";
      }
    },
  },
  "Varinha de Faíscas": {
    name: "Varinha de Faíscas",
    description: "Varinha de aprendiz que solta fagulhas. Ao acertar: 15% de chance de Queimar (2t).",
    habilidade: undefined,
    raridade: "COMUM",
    price: 400,
    damage: 19,
    levelRequired: 1,
    scaling: { strength: "E", dexterity: "D", intelligence: "C" },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, _inimigos, danoCausado) {
      if (alvo.life > 0 && Math.random() < 0.15) {
        alvo.adicionarCondicao({ nome: "Queimando", duracao: 2, danoOpcional: Math.max(3, Math.floor(danoCausado * 0.15)) });
        registrarContrajogoSoberano(alvo, "FOGO");
        return "Queimando!";
      }
    },
  },
  "Florete do Duelista": {
    name: "Florete do Duelista",
    description: "Lâmina fina de esgrimista. Ao acertar: 20% de chance de abrir a guarda do alvo (Vulnerável 1t).",
    habilidade: undefined,
    raridade: "RARA",
    price: 2050,
    damage: 29,
    levelRequired: 4,
    scaling: { strength: "E", dexterity: "A", intelligence: "D" },
    requisito: { atributo: "dexterity", valor: 9 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo) {
      if (alvo.life > 0 && Math.random() < 0.20) {
        alvo.adicionarCondicao({ nome: "Vulnerável", duracao: 1 });
        return "Brecha!";
      }
    },
  },
  "Cetro de Sangue": {
    name: "Cetro de Sangue",
    description: "Cetro de osso com uma gema rubra pulsante. Ao acertar: recupera 6% do dano causado como Vida.",
    habilidade: undefined,
    raridade: "RARA",
    price: 1600,
    damage: 29,
    levelRequired: 4,
    scaling: { strength: "D", dexterity: "E", intelligence: "B" },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(j, _alvo, _inimigos, danoCausado) {
      const antes = j.life;
      j.curar(Math.max(1, Math.floor(danoCausado * 0.06)));
      const ganho = j.life - antes;
      if (ganho > 0) return `+${ganho} HP`;
    },
  },
  "Alabarda do Vigia": {
    name: "Alabarda do Vigia",
    description: "Haste longa da guarda das muralhas. Ao acertar: varre os inimigos ao lado do alvo com 30% do dano.",
    habilidade: undefined,
    raridade: "EPICA",
    price: 8000,
    damage: 64,
    levelRequired: 8,
    scaling: { strength: "B", dexterity: "B", intelligence: "E" },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, inimigos, danoCausado) {
      const idx = inimigos.indexOf(alvo);
      const vizinhos = [inimigos[idx - 1], inimigos[idx + 1]].filter((i): i is enemy => !!i && i.life > 0);
      for (const v of vizinhos) v.receberDano(Math.max(1, Math.floor(danoCausado * 0.3)));
      if (vizinhos.length > 0) return "Varredura!";
    },
  },
  "Orbe da Tempestade": {
    name: "Orbe da Tempestade",
    description: "Esfera de vidro com uma tempestade presa dentro. Ao acertar: 25% de chance de um raio atingir outro inimigo (50% do dano).",
    habilidade: undefined,
    raridade: "EPICA",
    price: 7500,
    damage: 54,
    levelRequired: 8,
    scaling: { strength: "E", dexterity: "D", intelligence: "A", luck: "C" },
    requisito: { atributo: "intelligence", valor: 11 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, inimigos, danoCausado) {
      const outros = inimigos.filter((i) => i !== alvo && i.life > 0);
      if (outros.length > 0 && Math.random() < 0.25) {
        const r = outros[Math.floor(Math.random() * outros.length)]!;
        r.receberDano(Math.max(1, Math.floor(danoCausado * 0.5)));
        return `Raio em ${r.name}!`;
      }
    },
  },
  "Arco da Aurora": {
    name: "Arco da Aurora",
    description: "Arco de madeira dourada que brilha ao amanhecer. Ao acertar: 25% de chance de disparar uma segunda flecha (50% do dano).",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 18500,
    damage: 106,
    levelRequired: 12,
    scaling: { strength: "E", dexterity: "S", intelligence: "D" },
    requisito: { atributo: "dexterity", valor: 15 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, _inimigos, danoCausado) {
      if (alvo.life > 0 && Math.random() < 0.25) {
        const c = alvo.receberDano(Math.max(1, Math.floor(danoCausado * 0.5)));
        return `Flecha dupla! +${c}`;
      }
    },
  },
  "Martelo Rúnico do Trovão": {
    name: "Martelo Rúnico do Trovão",
    description: "Martelo coberto de runas que trovejam a cada impacto. Ao acertar: 15% de chance de Atordoar (1t; bosses resistem).",
    habilidade: undefined,
    raridade: "LENDARIA",
    price: 21500,
    damage: 122,
    levelRequired: 12,
    scaling: { strength: "S", dexterity: "E", intelligence: "C" },
    requisito: { atributo: "strength", valor: 16 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo) {
      if (alvo.life > 0 && Math.random() < 0.15) {
        alvo.adicionarCondicao({ nome: "Atordoado", duracao: 1 });
        return alvo.isBoss ? "Trovão!" : "Atordoado!";
      }
    },
  },
  "Lâmina do Eclipse": {
    name: "Lâmina do Eclipse",
    description: "Espada forjada no instante em que o sol se apagou. Ao acertar: recupera 8% do dano como Vida e tem 15% de chance de deixar o alvo Vulnerável (2t).",
    habilidade: undefined,
    raridade: "UNICA",
    price: 82500,
    damage: 183,
    levelRequired: 16,
    scaling: { strength: "D", dexterity: "A", intelligence: "A", luck: "B" },
    requisito: { atributo: "dexterity", valor: 18 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(j, alvo, _inimigos, danoCausado) {
      j.curar(Math.max(1, Math.floor(danoCausado * 0.08)));
      if (alvo.life > 0 && Math.random() < 0.15) {
        alvo.adicionarCondicao({ nome: "Vulnerável", duracao: 2 });
        return "Eclipse!";
      }
    },
  },
  "Cetro do Primeiro Rei": {
    name: "Cetro do Primeiro Rei",
    description: "O cetro do soberano que fundou a masmorra. Ao acertar: 20% de chance de um eco arcano atingir todos os outros inimigos (40% do dano).",
    habilidade: undefined,
    raridade: "UNICA",
    price: 92000,
    damage: 188,
    levelRequired: 16,
    scaling: { strength: "E", dexterity: "D", intelligence: "S", luck: "A" },
    requisito: { atributo: "intelligence", valor: 19 },
    calcularDano(jogador) { return calcDano(this, jogador); },
    aoAcertar(_j, alvo, inimigos, danoCausado) {
      const outros = inimigos.filter((i) => i !== alvo && i.life > 0);
      if (outros.length > 0 && Math.random() < 0.20) {
        for (const o of outros) o.receberDano(Math.max(1, Math.floor(danoCausado * 0.4)));
        return "Eco real!";
      }
    },
  },
};

// =================================================================
// SISTEMA DE ARMADURAS
// =================================================================

export interface EquipmentPassive {
  nome: string;
  descricao: string;
  /** Chamado ao equipar/início da run. Aplica o efeito no jogador. */
  aplicar: (jogador: mainCharacter) => void;
  /** Chamado ao remover/fim da run. Reverte o efeito no jogador. */
  remover: (jogador: mainCharacter) => void;
  /** Chamado a cada turno da batalha. */
  onTurn?: (jogador: mainCharacter, inimigos: enemy[]) => void;
  /** Chamado ao receber dano de inimigos. */
  onTakeDamage?: (jogador: mainCharacter, inimigos: enemy[], danoSofrido: number, addLog: (msg: string) => void) => void;
}

export interface IArmadura {
  name: string;
  description: string;
  raridade: Raridade;
  price: number;         // Custo na loja (0 = não disponível na loja)
  bonusVida: number;     // Bônus de vida máxima
  bonusDefesa: number;   // Bônus de defesa
  passiva?: EquipmentPassive;
  receita?: Record<string, number>; // Materiais para forjar
  exclusivaDe?: string; // Recompensa Exclusiva de Expedição
}

export interface IAcessorio {
  name: string;
  description: string;
  raridade: Raridade;
  price: number;
  bonusStats?: {
    strength?: number;
    dexterity?: number;
    intelligence?: number;
    luck?: number;
    defense?: number;
  };
  passiva?: EquipmentPassive;
  receita?: Record<string, number>; // Materiais para forjar
  exclusivaDe?: string; // Recompensa Exclusiva de Expedição
  /** Fase 6: Relíquia Calamitosa (só cai do chefe final na Calamidade). */
  reliquia?: boolean;
}

/** Fase 6: a Relíquia Calamitosa de cada expedição. */
export const RELIQUIAS: Record<string, string> = {
  ancient_dungeon: "Coroa do Eclipse",
  frost_mountain: "Coração do Inverno Eterno",
  flame_kingdom: "Brasa Primordial",
  shadow_realm: "Olho do Vazio",
};
export const RELIQUIA_COROA_POR_SALA = 0.04;
export const RELIQUIA_BRASA_EXPLOSAO = 0.25;
export const RELIQUIA_OLHO_ROUBO = 0.10;

export const listaArmaduras: Record<string, IArmadura> = {
  // ── Conjunto Inicial (disponível na loja) ─────────────────────────
  "Robes Rasgados": {
    name: "Robes Rasgados",
    description: "Trajes desgastados. Oferecem proteção mínima.",
    raridade: "COMUM",
    price: 0,
    bonusVida: 0,
    bonusDefesa: 0,
  },
  "Vestes de Couro": {
    name: "Vestes de Couro",
    description: "Couro curtido que oferece proteção básica.",
    raridade: "COMUM",
    price: 300,
    bonusVida: 30,
    bonusDefesa: 2,
  },
  "Cota de Malha": {
    name: "Cota de Malha",
    description: "Armadura de elos metálicos. Equilibrada entre proteção e mobilidade.",
    raridade: "RARA",
    price: 800,
    bonusVida: 60,
    bonusDefesa: 5,
    receita: { "Placa de Ferro Assombrada": 3, "Rebite Encantado": 2 },
  },
  "Armadura de Placas": {
    name: "Armadura de Placas",
    description: "Proteção máxima, mas reduz levemente a agilidade.",
    raridade: "EPICA",
    price: 2500,
    bonusVida: 120,
    bonusDefesa: 12,
    receita: { "Cascalho Endurecido": 5, "Placa de Ferro Assombrada": 4, "Cinzas Sacrílegas": 2 },
    passiva: {
      nome: "Bastião",
      descricao: "Enquanto com mais de 50% de vida, recebe 10% menos dano.",
      aplicar: (j) => { j._armorPassivaAtiva = "Bastião"; },
      remover: (j) => { j._armorPassivaAtiva = undefined; },
    },
  },
  "Manto do Feiticeiro": {
    name: "Manto do Feiticeiro",
    description: "Manto imbuído de magia. Aumenta a Inteligência.",
    raridade: "RARA",
    price: 900,
    bonusVida: 20,
    bonusDefesa: 2,
    receita: { "Resíduo de Alquimia": 4, "Essência Sulfurosa": 3 },
    passiva: {
      nome: "Mente Afiada",
      descricao: "+3 de Inteligência durante a run.",
      aplicar: (j) => { j.intelligence += 3; },
      remover: (j) => { j.intelligence -= 3; },
    },
  },
  "Gibão de Ladrão": {
    name: "Gibão de Ladrão",
    description: "Veste leve que favorece agilidade e furtividade.",
    raridade: "RARA",
    price: 750,
    bonusVida: 25,
    bonusDefesa: 3,
    receita: { "Couro Rasgado": 5, "Pelo Misto Impregnado": 2 },
    passiva: {
      nome: "Furtivo",
      descricao: "+3 de Destreza durante a run.",
      aplicar: (j) => { j.dexterity += 3; },
      remover: (j) => { j.dexterity -= 3; },
    },
  },
  // ── Crafting ─────────────────────────
  "Couraça do Errante": {
    name: "Couraça do Errante",
    description: "Uma armadura formidável que exala uma aura destrutiva constante.",
    raridade: "LENDARIA",
    price: 0,
    bonusVida: 150,
    bonusDefesa: 15,
    receita: { "Fragmento de Osso Denso": 5, "Cauda Farpada": 3, "Placa de Ferro Assombrada": 2, "Escama Dracônica Ancestral": 2 },
    passiva: {
      nome: "Aura do Errante",
      descricao: "Causa 5 (+10% FOR +10% SOR) de dano em todos os inimigos por turno.",
      aplicar: (j) => { /* passiva atuando onTurn */ },
      remover: (j) => { },
      onTurn: (j, inimigos) => {
        const vivos = inimigos.filter(i => i.life > 0);
        if (vivos.length === 0) return;
        const danoBase = 5 + Math.floor(j.strength * 0.1) + Math.floor(j.luck * 0.1);
        let ls = 0;
        vivos.forEach(ini => {
          const causado = ini.receberDano(danoBase);
          ls += j.aplicarRouboDeVida(causado);
        });
        let msg = `* [Aura do Errante] ${danoBase} de dano em todos os inimigos!`;
        if (ls > 0) msg += ` (+${ls} HP roubado)`;
        pushCombatLog(msg);
      }
    }
  },
  "Armadura de Espinhos": {
    name: "Armadura de Espinhos",
    description: "Uma armadura pesada revestida de espinhos. Reflete o dano recebido aos atacantes com base na sua Defesa.",
    raridade: "EPICA",
    price: 0,
    bonusVida: 50,
    bonusDefesa: 15,
    passiva: {
      nome: "Espinhos",
      descricao: "Quando você sofre dano de ataques inimigos, reflete 10% do dano sofrido + (1.5x sua Defesa) como Dano Mágico a todos os inimigos vivos.",
      aplicar: (j) => { j._armorPassivaAtiva = "Espinhos"; },
      remover: (j) => { if (j._armorPassivaAtiva === "Espinhos") j._armorPassivaAtiva = undefined; },
      onTakeDamage: (jogador, inimigos, danoSofrido, addLog) => {
        const reflectDamage = Math.floor((danoSofrido * 0.1) + (jogador.defense * 1.5));
        if (reflectDamage > 0) {
          // Fase 4.1: o Controller passa apenas o atacante do golpe em `inimigos`
          const atingidos: string[] = [];
          inimigos.forEach(ini => {
            if (ini.life > 0) {
              ini.life -= reflectDamage;
              atingidos.push(ini.name);
            }
          });
          if (atingidos.length > 0) {
            addLog(`<br>🌵 Espinhos refletiram ${reflectDamage} de dano em ${atingidos.join(", ")}!`);
          }
        }
      }
    },
    receita: { "Placa de Ferro Assombrada": 2, "Carapaça Quirina": 1, "Chifre Congelado": 1 }
  },
  "Manto de Pele de Yeti": {
    name: "Manto de Pele de Yeti",
    description: "Pelagem espessa da Montanha de Gelo costurada sobre couro rígido. Conserva o calor do corpo nas piores nevascas.",
    raridade: "EPICA",
    price: 0,
    bonusVida: 85,
    bonusDefesa: 9,
    receita: { "Pelo Ártico": 5, "Cristal de Gelo Bruto": 3, "Núcleo Glacial": 1 },
    passiva: {
      nome: "Pelagem Térmica",
      descricao: "Limita a Geada máxima da Montanha de Gelo ao Nv.1.",
      aplicar: () => { },
      remover: () => { },
    },
  },
  "Armadura de Magma": {
    name: "Armadura de Magma",
    description: "Placas de obsidiana e escamas vulcânicas que isolam o portador do calor sufocante das caldeiras.",
    raridade: "EPICA",
    price: 0,
    bonusVida: 95,
    bonusDefesa: 11,
    receita: { "Escama Calcinada": 5, "Brasa Viva": 3, "Núcleo de Magma": 1 },
    passiva: {
      nome: "Isolamento Vulcânico",
      descricao: "Isola o Calor Abrasador do Reino das Chamas (curas em combate mantêm 100%) e reduz o dano de Queimando sofrido em 30%.",
      aplicar: () => { },
      remover: () => { },
    },
  },
  // ── Recompensas Exclusivas de Expedição ─────────────────────────
  "Escudo de Pedra Antiga": {
    name: "Escudo de Pedra Antiga",
    description: "Placas de pedra rúnica da guarda real da masmorra, presas ao corpo como uma muralha.",
    raridade: "EPICA",
    price: 0,
    bonusVida: 90,
    bonusDefesa: 14,
    exclusivaDe: "ancient_dungeon",
    receita: { "Selo do Senhor da Masmorra": 1, "Cascalho Endurecido": 5, "Núcleo Sísmico": 2 },
    passiva: {
      nome: "Muralha Antiga",
      descricao: "Bloqueios Parciais deixam passar apenas 30% do dano (em vez de 50%).",
      aplicar: (j) => { j._armorPassivaAtiva = "Muralha Antiga"; },
      remover: (j) => { if (j._armorPassivaAtiva === "Muralha Antiga") j._armorPassivaAtiva = undefined; },
    },
  },
  "Véu das Sombras": {
    name: "Véu das Sombras",
    description: "Um manto tecido com a escuridão do próprio Senhor das Trevas. Golpes atravessam o vazio.",
    raridade: "UNICA",
    price: 0,
    bonusVida: 110,
    bonusDefesa: 12,
    exclusivaDe: "shadow_realm",
    receita: { "Coroa do Senhor das Trevas": 1, "Véu Espectral": 3, "Pedaço de Capa Sombria": 3 },
    passiva: {
      nome: "Entre Sombras",
      descricao: "+4 de Destreza, 20% de chance de atravessar golpes não aparados e visão plena através do Breu Abissal.",
      aplicar: (j) => { j._armorPassivaAtiva = "Entre Sombras"; j.dexterity += 4; },
      remover: (j) => { if (j._armorPassivaAtiva === "Entre Sombras") j._armorPassivaAtiva = undefined; j.dexterity -= 4; },
    },
  },
};

export const listaAcessorios: Record<string, IAcessorio> = {
  // ── Conjunto Inicial (disponível na loja) ─────────────────────────
  "Sem Acessório": {
    name: "Sem Acessório",
    description: "Nenhum acessório equipado.",
    raridade: "COMUM",
    price: 0,
  },
  "Amuleto da Vitalidade": {
    name: "Amuleto da Vitalidade",
    description: "Aumenta a vida máxima em 50.",
    raridade: "COMUM",
    price: 350,
    passiva: {
      nome: "Vitalidade",
      descricao: "+50 de Vida Máxima.",
      aplicar: (j) => { j.maxLife += 50; j.life += 50; },
      remover: (j) => { j.maxLife -= 50; if (j.life > j.maxLife) j.life = j.maxLife; },
    },
  },
  "Anel da Força": {
    name: "Anel da Força",
    description: "Anel simples que amplifica a força física.",
    raridade: "COMUM",
    price: 400,
    bonusStats: { strength: 2 },
  },
  "Anel da Sorte": {
    name: "Anel da Sorte",
    description: "Um anel com uma moeda de ouro incrustada. Aumenta a Sorte.",
    raridade: "COMUM",
    price: 400,
    bonusStats: { luck: 2 },
  },
  "Pingente do Estudioso": {
    name: "Pingente do Estudioso",
    description: "Amplifica o poder mágico do portador.",
    raridade: "RARA",
    price: 700,
    bonusStats: { intelligence: 3 },
    receita: { "Núcleo Biológico Instável": 3, "Essência Sulfurosa": 2 },
  },
  "Bracelete do Arqueiro": {
    name: "Bracelete do Arqueiro",
    description: "Aumenta a precisão e a chance de crítico.",
    raridade: "RARA",
    price: 700,
    bonusStats: { dexterity: 3 },
    receita: { "Tendão Fino": 4, "Garra das Sombras": 2 },
  },
  "Amuleto da Resistência": {
    name: "Amuleto da Resistência",
    description: "Aumenta a defesa passivamente.",
    raridade: "RARA",
    price: 600,
    bonusStats: { defense: 4 },
    receita: { "Lasca de Granito Rúnico": 4, "Pelo Umbrático": 2 },
  },
  "Anel Polivalente": {
    name: "Anel Polivalente",
    description: "+1 em todos os atributos.",
    raridade: "EPICA",
    price: 1500,
    bonusStats: { strength: 1, dexterity: 1, intelligence: 1, luck: 1, defense: 1 },
    receita: { "Fragmento de Rosário Profano": 2, "Ferrão de Serpente": 2, "Escama de Serpente Venenosa": 1 },
  },
  // ── Crafting ─────────────────────────
  "Anel da Sangria": {
    name: "Anel da Sangria",
    description: "Anel de cor rubi que suga a vitalidade do alvo. Concede 10% de roubo de vida físico.",
    raridade: "EPICA",
    price: 0,
    receita: { "Sangue Regenerativo Menor": 5, "Dente Podre": 3, "Ponta de Chifre Bruto": 2 },
    passiva: {
      nome: "Sangria",
      descricao: "10% de Lifesteal em ataques físicos.",
      aplicar: (j) => { j._accessoryPassivaAtiva = "Sangria"; },
      remover: (j) => { j._accessoryPassivaAtiva = undefined; }
    }
  },
  "Colar da Revigoração": {
    name: "Colar da Revigoração",
    description: "Pingente que pulsa com vida. Cura vida todo turno, escalando com DEF e INT.",
    raridade: "LENDARIA",
    price: 0,
    receita: { "Pó Cadavérico": 5, "Núcleo Biológico Instável": 3, "Poeira de Embalsamamento": 2, "Sangue Regenerativo Puro": 3 },
    passiva: {
      nome: "Revigoração",
      descricao: "Cura 15 de vida (+2% DEF + 1% INT) por turno.",
      aplicar: () => { },
      remover: () => { },
      onTurn: (j) => {
        const curaBase = 15;
        const curaTotal = Math.floor(curaBase * (1 + (j.defense * 0.02) + (j.intelligence * 0.01)));
        const antes = j.life;
        j.curar(curaTotal);
        const real = j.life - antes;
        if (real > 0) {
          pushCombatLog(`* [Colar da Revigoração] +${real} HP regenerado.`);
        }
      }
    }
  },
  "Aura de Vaas": {
    name: "Aura de Vaas",
    description: "Você cria uma pressão gravitacional em volta de você. Passivamente no início do turno, causa dano em área.",
    raridade: "EPICA",
    price: 0,
    receita: { "Núcleo Sísmico": 2, "Véu Espectral": 1 },
    passiva: {
      nome: "Pressão Gravitacional",
      descricao: "No início do turno, causa 20 + 4% da Vida Máxima em todos os inimigos.",
      aplicar: () => { },
      remover: () => { },
      onTurn: (j, inimigos) => {
        const vivos = (inimigos || []).filter(i => i.life > 0);
        if (vivos.length === 0) return;
        const danoBase = Math.floor(20 + (j.maxLife * 0.04));
        let ls = 0;
        for (const ini of vivos) {
          const causado = ini.receberDano(danoBase);
          ls += j.aplicarRouboDeVida(causado);
        }
        let msg = `* 🌀 [Aura de Vaas] ${danoBase} de dano gravitacional em área!`;
        if (ls > 0) msg += ` (+${ls} HP roubado)`;
        pushCombatLog(msg);
      }
    }
  },
  // ── Recompensas Exclusivas de Expedição ─────────────────────────
  "Amuleto do Explorador": {
    name: "Amuleto do Explorador",
    description: "Bússola de bronze dos primeiros exploradores da masmorra. Fareja tesouros.",
    raridade: "EPICA",
    price: 0,
    bonusStats: { luck: 3 },
    exclusivaDe: "ancient_dungeon",
    receita: { "Selo do Senhor da Masmorra": 1, "Couro Rasgado": 6, "Pelo Umbrático": 2 },
    passiva: {
      nome: "Faro do Explorador",
      descricao: "+3 Sorte e +20% de Ouro coletado na run.",
      aplicar: (j) => { j.goldMultiplier += 0.20; },
      remover: (j) => { j.goldMultiplier -= 0.20; },
    },
  },
  "Amuleto do Frio": {
    name: "Amuleto do Frio",
    description: "Um floco de neve eterno preso em prata. O frio não te alcança mais.",
    raridade: "LENDARIA",
    price: 0,
    bonusStats: { defense: 5, intelligence: 2 },
    exclusivaDe: "frost_mountain",
    receita: { "Coração do Dragão de Gelo": 1, "Cristal de Gelo Bruto": 6, "Chifre Congelado": 2 },
    passiva: {
      nome: "Coração Gélido",
      descricao: "+5 DEF, +2 INT e imunidade a Lentidão e à perda de janela de Parry pela Geada.",
      aplicar: () => { },
      remover: () => { },
    },
  },
  "Anel de Cinzas": {
    name: "Anel de Cinzas",
    description: "Anel forjado com as cinzas do Dragão de Fogo. Inflama corpo e mente.",
    raridade: "LENDARIA",
    price: 0,
    bonusStats: { strength: 3, intelligence: 3 },
    exclusivaDe: "flame_kingdom",
    receita: { "Coração do Dragão de Fogo": 1, "Brasa Abissal": 2, "Essência Sulfurosa": 4 },
    passiva: {
      nome: "Fúria das Cinzas",
      descricao: "+3 FOR, +3 INT e +12% de dano de armas e habilidades.",
      aplicar: (j) => { j.multDanoArma += 0.12; j.multDanoSkill += 0.12; },
      remover: (j) => { j.multDanoArma -= 0.12; j.multDanoSkill -= 0.12; },
    },
  },
  // ── Relíquias Calamitosas (Fase 6): troféus da Calamidade que definem a build ──
  "Coroa do Eclipse": {
    name: "Coroa do Eclipse",
    description: "Um diadema negro que bebe a luz do sol morto. A Marca da Calamidade agora também é sua.",
    raridade: "UNICA",
    price: 0,
    bonusStats: { strength: 3, dexterity: 3 },
    exclusivaDe: "ancient_dungeon",
    reliquia: true,
    passiva: {
      nome: "Eclipse",
      descricao: `+3 FOR, +3 DES. Seu dano cresce ${Math.round(RELIQUIA_COROA_POR_SALA * 100)}% a cada sala do andar (zera ao derrotar o chefe do andar).`,
      aplicar: () => { },
      remover: () => { },
    },
  },
  "Coração do Inverno Eterno": {
    name: "Coração do Inverno Eterno",
    description: "Um cristal que nunca derreteu, nem no fim do mundo. Cada golpe certeiro congela a carne do inimigo.",
    raridade: "UNICA",
    price: 0,
    bonusStats: { defense: 6, intelligence: 3 },
    exclusivaDe: "frost_mountain",
    reliquia: true,
    passiva: {
      nome: "Inverno Eterno",
      descricao: "+6 DEF, +3 INT. Seus críticos deixam o alvo Vulnerável por 2 turnos (chefes incluídos).",
      aplicar: () => { },
      remover: () => { },
    },
  },
  "Brasa Primordial": {
    name: "Brasa Primordial",
    description: "A primeira chama, ainda viva dentro de uma pedra. Quem cai perto dela explode.",
    raridade: "UNICA",
    price: 0,
    bonusStats: { strength: 3, intelligence: 3 },
    exclusivaDe: "flame_kingdom",
    reliquia: true,
    passiva: {
      nome: "Combustão",
      descricao: `+3 FOR, +3 INT. Inimigos derrotados explodem: ${Math.round(RELIQUIA_BRASA_EXPLOSAO * 100)}% da vida máxima deles em dano aos outros inimigos.`,
      aplicar: () => { },
      remover: () => { },
    },
  },
  "Olho do Vazio": {
    name: "Olho do Vazio",
    description: "Um olho que não pisca, arrancado do próprio Vazio. Tudo o que você fere alimenta você.",
    raridade: "UNICA",
    price: 0,
    bonusStats: { intelligence: 4, luck: 3 },
    exclusivaDe: "shadow_realm",
    reliquia: true,
    passiva: {
      nome: "Fome do Vazio",
      descricao: `+4 INT, +3 SOR. ${Math.round(RELIQUIA_OLHO_ROUBO * 100)}% de roubo de vida, e a cura que passaria da vida máxima vira Mana.`,
      aplicar: (j) => { j.lifesteal += RELIQUIA_OLHO_ROUBO; },
      remover: (j) => { j.lifesteal -= RELIQUIA_OLHO_ROUBO; },
    },
  }
};

export const listaConsumiveis: Record<string, IConsumivel> = {
  "Poção de Cura": {
    name: "Poção de Cura",
    description: "Recupera 25% da Vida máxima (mínimo 30) imediatamente.",
    price: 50,
    usar: (jogador: mainCharacter) => {
      const antes = jogador.life;
      jogador.curar(Math.floor(Math.max(30, Math.floor(jogador.maxLife * 0.25)) * jogador.multCuraPocao));
      pushCombatLog(`> 🧪 Poção de Cura usada: +${jogador.life - antes} HP.`);
    }
  },
  "Fogo Líquido": {
    name: "Fogo Líquido",
    description: "Frasco arremessável que causa 20 de dano (+6 por nível) e incendeia o alvo (15 +3 por nível, por turno, 2 turnos).",
    price: 80,
    requiresTarget: true,
    usar: (jogador: mainCharacter, alvo?: enemy) => {
      aquecerGeada(1, "Fogo Líquido");
      if (alvo) {
        const nv = Math.max(0, jogador.level - 1);
        const causado = alvo.receberDano(20 + nv * 6);
        alvo.adicionarCondicao({ nome: "Queimando", duracao: 2, danoOpcional: 15 + nv * 3 });
        registrarContrajogoSoberano(alvo, "FOGO");
        pushCombatLog(`> 💥 Fogo Líquido em ${alvo.name}: ${causado} de dano + 🔥 Queimando (2t)!`);
      }
    }
  },
  "Poção de Cura Gradual": {
    name: "Poção de Cura Gradual",
    description: "Recupera 10% da Vida máxima (mínimo 15) por turno durante 3 turnos.",
    price: 75,
    usar: (_jogador: mainCharacter) => {
      pushCombatLog(`> 🧪 Poção de Cura Gradual ativada (3 turnos).`);
      return {
        name: "Cura Gradual",
        duration: 3,
        onTurn: (j: mainCharacter) => {
          const antes = j.life;
          j.curar(Math.floor(Math.max(15, Math.floor(j.maxLife * 0.10)) * j.multCuraPocao));
          pushCombatLog(`* [Cura Gradual] +${j.life - antes} HP.`);
        }
      };
    }
  },
  "Poção de Força": {
    name: "Poção de Força",
    description: "Aumenta a Força em +5 por 4 turnos.",
    price: 90,
    usar: (_jogador: mainCharacter) => {
      pushCombatLog(`> 🧪 Poção de Força: +5 FOR por 4 turnos!`);
      return {
        name: "Força Aumentada",
        duration: 4,
        apply: (j: mainCharacter) => { j.strength += 5; },
        onExpire: (j: mainCharacter) => {
          j.strength -= 5;
          pushCombatLog(`! [Fim] Efeito da Poção de Força terminou (-5 FOR).`);
        }
      };
    }
  },
  "Poção de Armadura": {
    name: "Poção de Armadura",
    description: "Aumenta a Defesa em +10 por 3 turnos.",
    price: 90,
    usar: (_jogador: mainCharacter) => {
      pushCombatLog(`> 🧪 Poção de Armadura: +10 DEF por 3 turnos!`);
      return {
        name: "Armadura Aumentada",
        duration: 3,
        apply: (j: mainCharacter) => { j.defense += 10; },
        onExpire: (j: mainCharacter) => {
          j.defense -= 10;
          pushCombatLog(`! [Fim] Efeito da Poção de Armadura terminou (-10 DEF).`);
        }
      };
    }
  },
  "Poção de Mana": {
    name: "Poção de Mana",
    description: "Recupera 35% da Mana máxima (mínimo 35).",
    price: 55,
    usar: (jogador: mainCharacter) => {
      const antes = jogador.mana;
      jogador.mana = Math.min(jogador.maxMana, jogador.mana + Math.max(35, Math.floor(jogador.maxMana * 0.35)));
      pushCombatLog(`> 🧪 Poção de Mana usada: +${jogador.mana - antes} MP.`);
    }
  },
  "Poção de Energia": {
    name: "Poção de Energia",
    description: "Recupera 35% da Energia máxima (mínimo 35).",
    price: 55,
    usar: (jogador: mainCharacter) => {
      const antes = jogador.energy;
      jogador.energy = Math.min(jogador.maxEnergy, jogador.energy + Math.max(35, Math.floor(jogador.maxEnergy * 0.35)));
      pushCombatLog(`> 🧪 Poção de Energia usada: +${jogador.energy - antes} EP.`);
    }
  }
};


// =================================================================
// SISTEMA DE BAÚS
// =================================================================

export type RaridadeBau = "COMUM" | "RARO" | "EPICO" | "LENDARIO" | "UNICO";

export interface IBau {
  nome: string;
  raridade: RaridadeBau;
  descricao: string;
}

export const listaBaus: Record<RaridadeBau, IBau> = {
  COMUM: { nome: "Baú Comum", raridade: "COMUM", descricao: "Um baú simples de madeira. Guarda itens comuns." },
  RARO: { nome: "Baú Raro", raridade: "RARO", descricao: "Um baú com fechadura prateada. Itens raros em seu interior." },
  EPICO: { nome: "Baú Épico", raridade: "EPICO", descricao: "Um baú de ferro gravado com runas. Promete grandes recompensas." },
  LENDARIO: { nome: "Baú Lendário", raridade: "LENDARIO", descricao: "Um baú antigo emanando energia mística. Itens de lenda aguardam." },
  UNICO: { nome: "Baú Único", raridade: "UNICO", descricao: "Um baú Único, visto apenas uma vez. O que ele escondeá?" },
};

// Tabela de pesos por raridade do baú → quais raridades de item podem sair e com qual peso
// Calibrado em balance.ts (Masmorra): Rara até o andar 3, Épica garantida no 7, Lendária ao concluir, Única ~13% por run completa.
const TABELA_BAU: Record<RaridadeBau, { raridade: Raridade; peso: number }[]> = {
  COMUM: [
    { raridade: "COMUM", peso: 80 },
    { raridade: "RARA", peso: 19 },
    { raridade: "EPICA", peso: 1 },
  ],
  RARO: [
    { raridade: "RARA", peso: 86 },
    { raridade: "EPICA", peso: 13 },
    { raridade: "LENDARIA", peso: 1 },
  ],
  EPICO: [
    { raridade: "EPICA", peso: 86 },
    { raridade: "LENDARIA", peso: 13 },
    { raridade: "UNICA", peso: 1 },
  ],
  LENDARIO: [
    { raridade: "LENDARIA", peso: 92 },
    { raridade: "UNICA", peso: 8 },
  ],
  UNICO: [
    { raridade: "UNICA", peso: 100 },
  ],
};

// Rolagem ponderada: retorna uma raridade de item com base nos pesos e na Sorte do jogador
function rolarRaridade(tabela: { raridade: Raridade; peso: number }[], luck: number = 0): Raridade {
  const bonusLuck = Math.min(20, Math.max(0, luck) * 1.0);
  const ajustada = tabela.map((entrada, idx) => {
    if (tabela.length > 1) {
      if (idx === 0) return { ...entrada, peso: Math.max(15, entrada.peso - bonusLuck) };
      if (idx === 1) return { ...entrada, peso: entrada.peso + bonusLuck * 0.7 };
      return { ...entrada, peso: entrada.peso + bonusLuck * 0.3 };
    }
    return entrada;
  });

  const total = ajustada.reduce((s, e) => s + e.peso, 0);
  let roll = Math.random() * total;
  for (const entrada of ajustada) {
    roll -= entrada.peso;
    if (roll <= 0) return entrada.raridade;
  }
  return ajustada[ajustada.length - 1]!.raridade;
}

// Abre o baú e retorna um item (arma ou consumível) da raridade rolada
export function abrirBau(
  bau: IBau,
  player: mainCharacter,
  teto?: TetoLoot
): { tipo: "arma"; item: IWeapons } | { tipo: "consumivel"; item: IConsumivel } {
  const tabela = TABELA_BAU[bau.raridade];
  const raridadeRolada = aplicarTetoLoot(rolarRaridade(tabela, player.luck), teto);

  // Filtra armas e consumíveis pela raridade rolada
  const armasDisponiveis = Object.values(listaArmas).filter(
    (a) => a.raridade === raridadeRolada && a.name !== "Espada Quebrada" && !a.exclusivaDe
  );

  // Para consumíveis, todos são COMUM por ora — se raridade > COMUM, cai para arma
  const consumiveisDisponiveis = raridadeRolada === "COMUM"
    ? Object.values(listaConsumiveis)
    : [];

  const todasOpcoes = [
    ...armasDisponiveis.map((a) => ({ tipo: "arma" as const, item: a })),
    ...consumiveisDisponiveis.map((c) => ({ tipo: "consumivel" as const, item: c })),
  ];

  // Se não encontrou nada dessa raridade, cai para COMUM
  if (todasOpcoes.length === 0) {
    const fallback = Object.values(listaConsumiveis);
    const escolhido = fallback[Math.floor(Math.random() * fallback.length)]!;
    return { tipo: "consumivel", item: escolhido };
  }

  const escolhido = todasOpcoes[Math.floor(Math.random() * todasOpcoes.length)]!;
  return escolhido;
}

// Retorna qual baú um boss do andar X deve dar (expedições difíceis antecipam o loot)
export function bauDoAndar(andar: number, multDificuldade: number = 1): IBau {
  return listaBaus[bauDoChefe(andarEfetivoLoot(andar, multDificuldade))];
}