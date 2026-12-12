// enemyIntents.ts — Sistema de Intenção dos Inimigos (Telegraphing)
//
// Cada inimigo vivo anuncia, durante o turno do jogador, o que fará no próximo turno inimigo.
// A intenção aparece como uma tag retrô ao lado do nome: [ATQ 18], [PESADO 29], [GUARDA], [VENENO 12], [CURA].

import type { enemy } from "./enemies.js";
import type { Condicao } from "./conditions.js";
import type { ModoParry } from "./parry.js";
import { reducaoPorDefesa } from "./balance.js";
import { MULT_FRENETICO, LIMIAR_FRENETICO } from "./affixes.js";
import { estadoAndar } from "./agouros.js";
import {
  ehSoberano,
  getArquetipoSubBoss,
  rolarIntencaoSoberano,
  type PadraoArenaEsquiva,
} from "./bossMechanics.js";

export type TipoIntencao = "ATAQUE" | "PESADO" | "GUARDA" | "ESPECIAL" | "CURA" | "AREA" | "SELO" | "RAJADA";

/** Minigame defensivo disparado por cada intenção tática (Fase 4.1). */
export type MinigameIntencao = "ESQUIVA" | "SELO" | "MIRA";
export const MINIGAME_DA_INTENCAO: Partial<Record<TipoIntencao, MinigameIntencao>> = {
  AREA: "ESQUIVA",
  SELO: "SELO",
  RAJADA: "MIRA",
};

export interface IntencaoInimigo {
  tipo: TipoIntencao;
  /** Multiplicador sobre o attackPower do inimigo (0 = não causa dano). */
  multDano: number;
  /** Condição aplicada ao jogador se o golpe conectar (ESPECIAL e SELO). */
  condicao?: Condicao;
  /** Rótulo curto exibido na tag (ex.: "ATQ", "PESADO", "VENENO", "ÁREA ❖"). */
  rotulo: string;
  /** Número fixo de batidas na barra de Parry (Fase 4.3: 2 ou 3 nos Soberanos). */
  batidas?: 1 | 2 | 3;
  /** Modo especial da barra de Parry (GLACIAL, ERUPCAO, ECLIPSE). */
  modoParry?: ModoParry;
  /** Redução customizada de dano quando em GUARDA (ex.: Guarda Imperial -60%). */
  reducaoGuarda?: number;
  /** Multiplicador adicional na velocidade do cursor (ex.: Erupção resfriada = 0.8). */
  multVelocidadeParry?: number;
  /** Se verdadeiro, cura o atacante em 100% do dano causado ao jogador (Colheita de Almas). */
  drenarVida?: boolean;
  /** Duração de Vulnerável aplicada no Boss se o jogador acertar todas as batidas perfeitas. */
  vulneravelPerfeitoTurnos?: number;
  /** Padrão temático da Micro-Arena de Esquiva (RUINA, AVALANCHE, VULCAO, VAZIO). */
  padraoArena?: PadraoArenaEsquiva;
  /** Quantidade exata de miras/runas no minigame. */
  qtdAlvosFixo?: number;
  /** Multiplicador de velocidade no minigame Mira Reflexa. */
  velMiraMult?: number;
}

/** Multiplicadores de dano de cada tipo de intenção. */
export const MULT_INTENCAO: Record<TipoIntencao, number> = {
  ATAQUE: 1.0,
  PESADO: 1.6,
  ESPECIAL: 0.8,
  GUARDA: 0,
  CURA: 0,
  AREA: 1.4,
  SELO: 1.2,
  RAJADA: 1.3,
};

/** Redução de dano recebida por um inimigo em GUARDA. */
export const REDUCAO_GUARDA = 0.5;

/** Fração da vida máxima do aliado restaurada pela intenção CURA. */
export const FRACAO_CURA = 0.2;

interface PerfilEspecial {
  rotulo: string;
  criarCondicao: (atk: number) => Condicao;
}

const ESPECIAL_FOGO: PerfilEspecial = {
  rotulo: "QUEIMAR",
  criarCondicao: (atk) => ({ nome: "Queimando", duracao: 2, danoOpcional: Math.max(5, Math.floor(atk * 0.3)) }),
};
const ESPECIAL_VENENO: PerfilEspecial = {
  rotulo: "VENENO",
  criarCondicao: (atk) => ({ nome: "Envenenado", duracao: 3, danoOpcional: Math.max(4, Math.floor(atk * 0.2)) }),
};
const ESPECIAL_PARALISIA: PerfilEspecial = {
  rotulo: "PARALISAR",
  criarCondicao: () => ({ nome: "Paralisado", duracao: 1 }),
};
const ESPECIAL_DERRUBAR: PerfilEspecial = {
  rotulo: "DERRUBAR",
  criarCondicao: () => ({ nome: "Caído", duracao: 1 }),
};
const ESPECIAL_GELO: PerfilEspecial = {
  rotulo: "CONGELAR",
  criarCondicao: () => ({ nome: "Lentidão", duracao: 2 }),
};
const ESPECIAL_TERROR: PerfilEspecial = {
  rotulo: "TERROR",
  criarCondicao: () => ({ nome: "Amedrontado", duracao: 2 }),
};

/** Descobre o golpe especial (condição) de um arquétipo de monstro pelo nome. */
function perfilEspecial(nome: string): PerfilEspecial | null {
  if (["Dragão", "Dragão Negro", "Serpente de Fogo", "Diabrete"].includes(nome) || /(Fogo|Lava|Flamejante|Infernal|Magma|Fênix|Efreet|Salamandra|Brasa|Cinzas|Chamas)/i.test(nome)) return ESPECIAL_FOGO;
  if (["Rainha da Praga", "Centopeia Anciã", "Verme da Areia", "Gosma Ácida"].includes(nome) || /(Aranha|Veneno|Praga|Serpente)/i.test(nome)) return ESPECIAL_VENENO;
  if (["Medusa", "Banshee", "Rainha Banshee", "Ghoul"].includes(nome)) return ESPECIAL_PARALISIA;
  if (["Minotauro", "Minotauro Furioso", "Behemoth", "Troll da Montanha", "Troll Ancião"].includes(nome) || /(Titã|Gigante|Golem|Yeti)/i.test(nome)) return ESPECIAL_DERRUBAR;
  if (["Zumbi", "Múmia", "Lich", "ArquLich", "O Segundo Dedo", "Wendigo"].includes(nome) || /(Gelo|Frio|Congelado|Inverno|Permafrost|Ártico|Glacial)/i.test(nome)) return ESPECIAL_GELO;
  if (["O Errante", "Servo das Sombras", "Necromante"].includes(nome) || /(Sombra|Sombrio|Pesadelo|Espectro|Wraith|Trevas|Ceifador)/i.test(nome)) return ESPECIAL_TERROR;
  return null;
}

// --- Intenções táticas (minigames defensivos) ---

interface PerfilTatico {
  tipo: "AREA" | "SELO" | "RAJADA";
  rotulo: string;
  criarCondicao?: (atk: number) => Condicao;
}

const TATICO_AREA: PerfilTatico = { tipo: "AREA", rotulo: "ÁREA ❖" };
const TATICO_RAJADA: PerfilTatico = { tipo: "RAJADA", rotulo: "RAJADA ◎" };
const TATICO_MALDICAO: PerfilTatico = {
  tipo: "SELO", rotulo: "MALDIÇÃO ⌘",
  criarCondicao: () => ({ nome: "Lentidão", duracao: 2 }),
};
const TATICO_AGARRAO: PerfilTatico = {
  tipo: "SELO", rotulo: "AGARRÃO ⌘",
  criarCondicao: () => ({ nome: "Paralisado", duracao: 1 }),
};

/**
 * Arquétipo tático de cada monstro:
 *   Arqueiros, morcegos, cristais e enxames → [RAJADA ◎]
 *   Magos, liches, banshees, sacerdotes      → [MALDIÇÃO ⌘]
 *   Aranhas, mímicos, hidras, vermes         → [AGARRÃO ⌘]
 *   Golens, elementais, titãs, dragões       → [ÁREA ❖]
 */
function perfilTatico(nome: string): PerfilTatico | null {
  if (/(Arqueiro|Atirador|Morcego|Cristal|Enxame|Harpia|Vespa|Diabrete)/i.test(nome)) return TATICO_RAJADA;
  if (/(Lich|Banshee|Necromante|Sacerdote|Bruxa|Xamã|Feiticeir|Mago|Súcubo|Medusa|Sereia)/i.test(nome)) return TATICO_MALDICAO;
  if (/(Aranha|Mímico|Hidra|Centopeia|Verme|Abominação|Polvo|Tentáculo)/i.test(nome)) return TATICO_AGARRAO;
  if (/(Golem|Elemental|Titã|Gárgula|Behemoth|Colosso|Dragão)/i.test(nome)) return TATICO_AREA;
  return null;
}

/** Predadores velozes cujos golpes pesados exigem Parry Duplo mesmo fora de Elite. */
const PREDADOR_AGIL = /(Assassino|Lobo Alfa|Lobo Sombrio|Vampiro)/i;

/**
 * Quantas batidas de Parry o golpe exige: [PESADO] de Elites e predadores ágeis = Parry Duplo.
 * (Parry Triplo fica reservado aos Soberanos da Fase 4.3.)
 */
export function batidasDoGolpe(ini: enemy, tipo: TipoIntencao): number {
  if (ini.intencao?.batidas) return ini.intencao.batidas;
  if (tipo !== "PESADO") return 1;
  if (getArquetipoSubBoss(ini) === "PREDADOR_IMPLACAVEL") return 2;
  return ini.isElite || PREDADOR_AGIL.test(ini.name) ? 2 : 1;
}

/** Inimigos com capacidade de curar aliados. */
function ehCurandeiro(nome: string): boolean {
  return /(Sacerdote|Necromante|Xamã|Clérigo|Druida|Bruxa|Lich)/i.test(nome);
}

/** Retorna o aliado (incluindo o próprio) mais ferido, ou null se ninguém estiver ferido. */
export function escolherAlvoCura(grupo: enemy[]): enemy | null {
  const feridos = grupo.filter((i) => i.life > 0 && i.life < i.maxLife * 0.85);
  if (feridos.length === 0) return null;
  feridos.sort((a, b) => a.life / a.maxLife - b.life / b.maxLife);
  return feridos[0] ?? null;
}

function sortearPonderado<T extends string>(pesos: Record<T, number>): T {
  const entradas = (Object.entries(pesos) as [T, number][]).filter(([, p]) => p > 0);
  const soma = entradas.reduce((acc, [, p]) => acc + p, 0);
  let r = Math.random() * soma;
  for (const [chave, peso] of entradas) {
    r -= peso;
    if (r <= 0) return chave;
  }
  return entradas[0]![0];
}

/** Sorteia a próxima intenção de um inimigo, considerando arquétipo, Boss/Elite e a intenção anterior. */
export function rolarIntencao(ini: enemy, grupo: enemy[]): IntencaoInimigo {
  if (ini.isBoss && ehSoberano(ini.name)) {
    const intSoberano = rolarIntencaoSoberano(ini, grupo);
    if (intSoberano) return intSoberano;
  }

  // 2ª fase das dificuldades: um golpe PESADO a cada 3 turnos
  if (ini.forcaPesadoFase2()) {
    return { tipo: "PESADO", multDano: MULT_INTENCAO.PESADO, rotulo: "PESADO" };
  }

  const especial = perfilEspecial(ini.name);
  let tatico = perfilTatico(ini.name);
  const arqSubBoss = ini.isBoss ? getArquetipoSubBoss(ini) : null;
  if (arqSubBoss === "COURACA_PESADA") {
    tatico = TATICO_AREA;
  } else if (arqSubBoss === "PREDADOR_IMPLACAVEL" && (!tatico || tatico.tipo === "AREA")) {
    tatico = TATICO_RAJADA;
  }
  const curandeiro = ehCurandeiro(ini.name) && escolherAlvoCura(grupo) !== null;

  const pesos: Record<TipoIntencao, number> = {
    ATAQUE: 55,
    PESADO: ini.isBoss ? 30 : ini.isElite ? 28 : 18,
    GUARDA: ini.isBoss ? 6 : 10,
    ESPECIAL: especial ? (ini.isBoss ? 22 : 17) : 0,
    CURA: curandeiro ? 25 : 0,
    AREA: 0,
    SELO: 0,
    RAJADA: 0,
  };
  if (tatico) pesos[tatico.tipo] = ini.isBoss ? 20 : ini.isElite ? 18 : 9;

  // Evita repetir ações de destaque em sequência (golpe pesado, guarda, cura)
  if (ini.ultimaIntencao && ini.ultimaIntencao !== "ATAQUE") {
    pesos[ini.ultimaIntencao] = 0;
  }

  const tipo = sortearPonderado(pesos);
  switch (tipo) {
    case "PESADO":
      return { tipo, multDano: MULT_INTENCAO.PESADO, rotulo: "PESADO" };
    case "GUARDA":
      return { tipo, multDano: 0, rotulo: "GUARDA" };
    case "CURA":
      return { tipo, multDano: 0, rotulo: "CURA" };
    case "AREA":
    case "SELO":
    case "RAJADA": {
      const base = { tipo, multDano: MULT_INTENCAO[tipo], rotulo: tatico!.rotulo };
      return tatico!.criarCondicao ? { ...base, condicao: tatico!.criarCondicao(ini.attackPower) } : base;
    }
    case "ESPECIAL":
      return {
        tipo,
        multDano: MULT_INTENCAO.ESPECIAL,
        condicao: especial!.criarCondicao(ini.attackPower),
        rotulo: especial!.rotulo,
      };
    default:
      return { tipo: "ATAQUE", multDano: MULT_INTENCAO.ATAQUE, rotulo: "ATQ" };
  }
}

/**
 * Dano que um golpe com o multiplicador informado causará ao jogador (antes do Parry),
 * já descontada a Defesa e aplicado o multiplicador de dano sofrido (Pactos).
 */
export function calcularDanoContraJogador(
  ini: enemy,
  multDano: number,
  defesaJogador: number,
  multDanoSofrido: number
): number {
  if (multDano <= 0) return 0;
  const reducao = reducaoPorDefesa(defesaJogador);
  const multFrenetico = ini.temAfixo("FRENETICO") && ini.life < ini.maxLife * LIMIAR_FRENETICO ? MULT_FRENETICO : 1;
  return Math.max(1, Math.floor(ini.attackPower * multDano * multFrenetico * estadoAndar.multMarca * (1 - reducao) * multDanoSofrido));
}

const CLASSE_TAG: Record<TipoIntencao, string> = {
  ATAQUE: "ataque",
  PESADO: "pesado",
  GUARDA: "guarda",
  ESPECIAL: "especial",
  CURA: "cura",
  AREA: "tatico area",
  SELO: "tatico selo",
  RAJADA: "tatico rajada",
};

const DICA_TATICA: Record<"AREA" | "SELO" | "RAJADA", string> = {
  AREA: "Ataque em área: no turno inimigo, desvie com WASD/Setas na Micro-Arena",
  SELO: "Selo: no turno inimigo, digite a sequência W/A/S/D/Q/E antes do tempo acabar",
  RAJADA: "Rajada: no turno inimigo, clique em cada [◎] quando o anel ficar dourado",
};

/** Gera a tag HTML retrô exibida ao lado do nome do inimigo. */
export function formatarTagIntencao(
  ini: enemy,
  defesaJogador: number,
  multDanoSofrido: number,
  ocultarNoBreu: boolean = false
): string {
  const intencao = ini.intencao;
  if (!intencao) return "";

  // Inimigos incapacitados não executarão a intenção anunciada
  const incapacitado = ini.condicoes.some((c) => ["Paralisado", "Atordoado", "Caído", "Amedrontado"].includes(c.nome));
  if (incapacitado) return `<span class="enemy-intent inativo">[---]</span>`;

  if (ocultarNoBreu) {
    return `<span class="enemy-intent breu" title="Breu Abissal: intenção oculta! Ilumine com Crítico, Fogo (Queimando), Parry Perfeito, INT ≥ 20 ou Véu das Sombras.">[??? BREU]</span>`;
  }

  const classe = CLASSE_TAG[intencao.tipo];
  if (intencao.tipo === "GUARDA") {
    const red = Math.round((intencao.reducaoGuarda ?? REDUCAO_GUARDA) * 100);
    let dicaGuarda = `Em guarda: recebe ${red}% menos dano e não ataca`;
    if (intencao.rotulo === "INSPIRAR NEVASCA") {
      dicaGuarda += " · Carregando ZERO ABSOLUTO! Atinja com Fogo ou Golpe Atordoante/Derrubada para rachar o gelo!";
    } else if (intencao.rotulo === "COURAÇA DE MAGMA") {
      dicaGuarda += " · Ataques básicos não-glaciais sofrem queimadura residual";
    }
    return `<span class="enemy-intent ${classe}" title="${dicaGuarda}">[${intencao.rotulo} -${red}%]</span>`;
  }
  if (intencao.tipo === "CURA") {
    return `<span class="enemy-intent ${classe}" title="Vai curar o aliado mais ferido">[CURA]</span>`;
  }

  const dano = calcularDanoContraJogador(ini, intencao.multDano, defesaJogador, multDanoSofrido);
  if (intencao.tipo === "AREA" || intencao.tipo === "SELO" || intencao.tipo === "RAJADA") {
    const c = intencao.condicao;
    let extra = c ? ` · falha aplica ${c.nome} (${c.duracao}t)` : "";
    if (intencao.drenarVida) extra += " · drena 100% do dano causado";
    return `<span class="enemy-intent ${classe}" title="${DICA_TATICA[intencao.tipo]}${extra}">[${intencao.rotulo} ${dano}]</span>`;
  }
  const batidas = batidasDoGolpe(ini, intencao.tipo);
  if (intencao.tipo === "PESADO" && (batidas > 1 || intencao.modoParry)) {
    const sufixoBatidas = batidas > 1 ? ` ×${batidas}` : "";
    const sufixoModo = intencao.modoParry && intencao.modoParry !== "NORMAL" ? ` · Barra ${intencao.modoParry}` : "";
    const dicaCombo = batidas > 1
      ? `Combo de ${batidas} batidas (dano dividido)${sufixoModo}`
      : `Golpe especial${sufixoModo}`;
    return `<span class="enemy-intent ${classe}" title="${dicaCombo}">[${intencao.rotulo}${sufixoBatidas} ${dano}]</span>`;
  }
  if (intencao.tipo === "ESPECIAL" && intencao.condicao) {
    const c = intencao.condicao;
    const extra = c.danoOpcional ? ` +${c.danoOpcional}/t` : "";
    return `<span class="enemy-intent ${classe}" title="Golpe especial: aplica ${c.nome} (${c.duracao}t) se não for aparado">[${intencao.rotulo} ${dano}${extra}]</span>`;
  }
  return `<span class="enemy-intent ${classe}">[${intencao.rotulo} ${dano}]</span>`;
}

/** Lista resumida das ameaças/intenções características de uma criatura para o Diário do Explorador (Fase 4.5). */
export function listarAmeacasDaCriatura(nome: string, ehBoss: boolean = false): string[] {
  if (ehSoberano(nome)) {
    switch (nome) {
      case "Senhor da Masmorra":
        return ["[SOBERANO · 2 FASES]", "[GUARDA IMPERIAL -60%]", "[ADAGAS ◎]", "[EXECUÇÃO REAL ×3]", "[RUÍNA ❖]"];
      case "Dragão de Gelo":
        return ["[SOBERANO · 2 FASES]", "[GEADA +1]", "[ESTILHAÇOS ◎]", "[ZERO ABSOLUTO · GLACIAL]", "[AVALANCHE ❖]"];
      case "Dragão de Fogo":
        return ["[SOBERANO · 2 FASES]", "[COURAÇA DE MAGMA]", "[FAGULHAS ◎]", "[CATACLISMO ❖]", "[ERUPÇÃO ×2]"];
      case "Senhor das Trevas":
        return ["[SOBERANO · 2 FASES]", "[COLHEITA DE ALMAS ⌘ · DRENO]", "[ECLIPSE ×2]", "[PRISÃO DO VAZIO ❖]"];
    }
  }

  const tags: string[] = ["[ATAQUE]"];
  if (PREDADOR_AGIL.test(nome)) tags.push("[PESADO ×2]");
  else tags.push("[PESADO]");

  const esp = perfilEspecial(nome);
  if (esp) tags.push(`[${esp.rotulo}]`);

  const tat = perfilTatico(nome);
  if (tat) tags.push(`[${tat.rotulo}]`);

  if (ehCurandeiro(nome)) tags.push("[CURA]");
  if (!ehBoss) tags.push("[GUARDA]");
  return tags;
}
