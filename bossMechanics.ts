// bossMechanics.ts — Fase 4.3: Soberanos de Duas Fases (Andar 10) & Arquétipos de Sub-Bosses (Andares 1–9)
//
// 4 Soberanos Finais (Andar 10, Sala 7):
//   1. Senhor da Masmorra  (Masmorra Antiga)  → Guarda Real Esqueleto, Adagas ◎, Fase 2: Execução Real ×3 + Ruína ❖
//   2. Dragão de Gelo      (Montanha de Gelo) → Geada +1, Cristais ◎, Fase 2: Inspirar Nevasca ➔ Zero Absoluto (GLACIAL) + Avalanche ❖
//   3. Dragão de Fogo      (Reino das Chamas) → Couraça de Magma, Fagulhas ◎, Fase 2: Cataclismo Vulcânico ❖ + Garra em Erupção ×2
//   4. Senhor das Trevas   (Reino das Trevas) → Eco Abissal, Colheita de Almas ⌘ (dreno), Fase 2: Eclipse Abissal ×2 + Prisão do Vazio ❖
//
// 4 Arquétipos Passivos para Sub-Bosses (Andares 1–9, Sala 7):
//   • [REGENERAÇÃO]         → Cura 5% HP/turno se não estiver Queimando nem Envenenado
//   • [COURAÇA PESADA]      → Inicia Turno 1 em [GUARDA] e usa ataque [ÁREA ❖]
//   • [CINZAS ETERNAS]      → Renasce 1 única vez com 20% HP (anulado se Paralisado ou sob Nevasca)
//   • [PREDADOR IMPLACÁVEL] → Golpes [PESADO] usam Parry Duplo e rotação com [RAJADA ◎] / [AGARRÃO ⌘]

import type { enemy } from "./enemies.js";
import type { mainCharacter } from "./mainCharacter.js";
import type { IntencaoInimigo } from "./enemyIntents.js";
import { pushCombatLog } from "./combatLog.js";
import { elevarGeada } from "./climate.js";

export type NomeSoberano =
  | "Senhor da Masmorra"
  | "Dragão de Gelo"
  | "Dragão de Fogo"
  | "Senhor das Trevas";

export type ArquetipoSubBoss =
  | "REGENERACAO"
  | "COURACA_PESADA"
  | "CINZAS_ETERNAS"
  | "PREDADOR_IMPLACAVEL";

export type PadraoArenaEsquiva = "PADRAO" | "RUINA" | "AVALANCHE" | "VULCAO" | "VAZIO";

export interface CenaEntradaBoss {
  titulo: string;
  subtitulo: string;
  texto: string;
  cor: string;
}

interface EstadoBossIndividual {
  soberano?: NomeSoberano;
  arquetipo?: ArquetipoSubBoss;
  fase: 1 | 2 | 3;
  indiceCiclo: number;
  nevascaRachada: boolean;
  erupcaoResfriada: boolean;
  jaRenasceu: boolean;
  ecoExtraInvocado: boolean;
  avisoRegenSuprimida: boolean;
  forcarIntencaoFase2: boolean;
}

const estadosBoss = new WeakMap<enemy, EstadoBossIndividual>();

const SOBERANOS_SET = new Set<string>([
  "Senhor da Masmorra",
  "Dragão de Gelo",
  "Dragão de Fogo",
  "Senhor das Trevas",
]);

export function ehSoberano(nome: string): nome is NomeSoberano {
  return SOBERANOS_SET.has(nome);
}

/** Determina o arquétipo passivo de qualquer Sub-Boss (Andares 1–9). */
export function identificarArquetipoSubBoss(nome: string): ArquetipoSubBoss {
  if (/Fênix Ancestral/i.test(nome)) {
    return "CINZAS_ETERNAS";
  }
  if (/(Hidra|Troll|Yeti|Salamandra|Serpente de Lava|Vampiro|Rainha da Praga)/i.test(nome)) {
    return "REGENERACAO";
  }
  if (/(Golem|Titã|Campeão Caído|Rei Perdido|Cavaleiro|Gigante|Arquidemônio Selado|O Segundo Dedo)/i.test(nome)) {
    return "COURACA_PESADA";
  }
  return "PREDADOR_IMPLACAVEL";
}

export const INFO_ARQUETIPO_SUBBOSS: Record<ArquetipoSubBoss, { tag: string; cor: string; dica: string }> = {
  REGENERACAO: {
    tag: "[REGENERAÇÃO]",
    cor: "#69db7c",
    dica: "Regenera 5% da Vida Máxima por turno, exceto quando estiver Queimando ou Envenenado.",
  },
  COURACA_PESADA: {
    tag: "[COURAÇA PESADA]",
    cor: "#74c0fc",
    dica: "Inicia o combate em Guarda (-50% dano no 1º turno) e desfere ataques sísmicos [ÁREA ❖].",
  },
  CINZAS_ETERNAS: {
    tag: "[CINZAS ETERNAS]",
    cor: "#ff922b",
    dica: "Ao cair pela 1ª vez, renasce das cinzas com 20% HP (impedido se abatida Paralisada ou sob Nevasca).",
  },
  PREDADOR_IMPLACAVEL: {
    tag: "[PREDADOR IMPLACÁVEL]",
    cor: "#ffa8a8",
    dica: "Seus golpes [PESADO] exigem Parry Duplo (×2) e combina ataques táticos velozes.",
  },
};

/** Registra o estado mecânico de um Boss (Soberano ou Sub-Boss) ao entrar na sala 7. */
export function inicializarBossNoCombate(
  boss: enemy,
  jogador: mainCharacter,
  criarEscolta?: (nome: string, multAtk: number, multHp: number) => enemy
): enemy[] {
  const escoltas: enemy[] = [];
  if (!boss.isBoss) return escoltas;

  if (ehSoberano(boss.name)) {
    estadosBoss.set(boss, {
      soberano: boss.name,
      fase: 1,
      indiceCiclo: 0,
      nevascaRachada: false,
      erupcaoResfriada: false,
      jaRenasceu: false,
      ecoExtraInvocado: false,
      avisoRegenSuprimida: false,
      forcarIntencaoFase2: false,
    });

    if (boss.name === "Senhor da Masmorra" && criarEscolta) {
      escoltas.push(criarEscolta("Guarda Real Esqueleto", 0.42, 0.24));
    } else if (boss.name === "Dragão de Gelo") {
      elevarGeada(1, jogador, "aura glacial do Dragão de Gelo");
    } else if (boss.name === "Senhor das Trevas" && criarEscolta) {
      escoltas.push(criarEscolta("Eco Abissal", 0.48, 0.18));
    }
    return escoltas;
  }

  const arquetipo = identificarArquetipoSubBoss(boss.name);
  estadosBoss.set(boss, {
    arquetipo,
    fase: 1,
    indiceCiclo: 0,
    nevascaRachada: false,
    erupcaoResfriada: false,
    jaRenasceu: false,
    ecoExtraInvocado: false,
    avisoRegenSuprimida: false,
    forcarIntencaoFase2: false,
  });

  // [COURAÇA PESADA]: abre o Turno 1 em Guarda garantida
  if (arquetipo === "COURACA_PESADA") {
    boss.intencao = { tipo: "GUARDA", multDano: 0, rotulo: "GUARDA" };
  }

  return escoltas;
}

/** Calamidade: o Soberano ganha a 3ª fase a 25% de vida. Definido no início de cada run. */
let faseTresSoberanos = false;
export function setFaseTresSoberanos(v: boolean) { faseTresSoberanos = v; }
export const LIMIAR_FASE_TRES = 0.25;

export function getFaseSoberano(ini: enemy): 1 | 2 | 3 | null {
  const st = estadosBoss.get(ini);
  return st?.soberano ? st.fase : null;
}

export function getArquetipoSubBoss(ini: enemy): ArquetipoSubBoss | null {
  return estadosBoss.get(ini)?.arquetipo ?? null;
}

/** Gera a tag HTML retrô exibida ao lado do nome do Boss na lista de combate. */
export function renderTagMecanicaBossHTML(ini: enemy): string {
  const st = estadosBoss.get(ini);
  if (!st) return "";

  if (st.soberano) {
    const cor = st.fase === 3 ? "#ffd43b" : st.fase === 2 ? "#ff6b6b" : "#ffd43b";
    const rotulo = st.fase === 3 ? "[SOBERANO · FASE III]" : st.fase === 2 ? "[SOBERANO · FASE II]" : "[SOBERANO · FASE I]";
    const dica = faseTresSoberanos
      ? "Soberano Final da Expedição — muda de padrão a 50% e de novo a 25% de Vida (Calamidade)"
      : "Soberano Final da Expedição — muda de padrão ao atingir 50% de Vida";
    return ` <span class="boss-trait-tag soberano-f${st.fase}" style="color:${cor};" title="${dica}">${rotulo}</span>`;
  }

  if (st.arquetipo) {
    const info = INFO_ARQUETIPO_SUBBOSS[st.arquetipo];
    const extra = st.arquetipo === "CINZAS_ETERNAS" && st.jaRenasceu ? " (Consumido)" : "";
    return ` <span class="boss-trait-tag" style="color:${info.cor};" title="${info.dica}">${info.tag}${extra}</span>`;
  }
  return "";
}

/** Cenas de entrada atmosféricas exclusivas para EVENTO_BOSS. */
export function obterCenaEntradaBoss(boss: enemy): CenaEntradaBoss {
  switch (boss.name) {
    case "Senhor da Masmorra":
      return {
        titulo: "[SOBERANO DO ANDAR 10]",
        subtitulo: "Senhor da Masmorra — O General Imortal",
        cor: "#c0c0c0",
        texto:
          "Os portões de ferro ancestral se trancam às suas costas. Do trono de pedra rachada, o Senhor da Masmorra ergue sua Espada Rúnica e bate o escudo no chão — convocando um Guarda Real Esqueleto das sombras para flanqueá-lo.",
      };
    case "Dragão de Gelo":
      return {
        titulo: "[SOBERANO DO ANDAR 10]",
        subtitulo: "Dragão de Gelo — A Tempestade do Cume",
        cor: "#4fc3f7",
        texto:
          "A nevasca cessa num silêncio sepulcral sobre a cratera de permafrost. Duas asas cristalinas encobrem o céu; quando o Dragão de Gelo pousa diante de você, a temperatura despenca e uma camada de Geada cobre sua lâmina.",
      };
    case "Dragão de Fogo":
      return {
        titulo: "[SOBERANO DO ANDAR 10]",
        subtitulo: "Dragão de Fogo — O Titã da Caldeira",
        cor: "#ff6b35",
        texto:
          "O lago de magma no coração da cratera se ergue em ondas incandescentes. Escamas em brasa reluzem sobre o basalto negro enquanto o Dragão de Fogo abre as mandíbulas, transformando toda a câmara em uma fornalha viva.",
      };
    case "Senhor das Trevas":
      return {
        titulo: "[SOBERANO DO ANDAR 10]",
        subtitulo: "Senhor das Trevas — O Monarca do Eclipse",
        cor: "#c77dff",
        texto:
          "Sua própria sombra se desprende do chão e recua. No trono de vazio absoluto, uma coroa sem luz desperta: o Senhor das Trevas toma forma e arranca um Eco Abissal da penumbra para caçar sua alma.",
      };
    default: {
      const arq = getArquetipoSubBoss(boss);
      const info = arq ? INFO_ARQUETIPO_SUBBOSS[arq] : null;
      const detalheArq = info ? `<br><small style="color:${info.cor};">${info.tag} — ${info.dica}</small>` : "";
      return {
        titulo: "GUARDIÃO DO ANDAR",
        subtitulo: boss.name,
        cor: "#ff6b6b",
        texto: `Uma presença esmagadora bloqueia a passagem para o próximo andar. <strong>${boss.name}</strong> avança para o combate!${detalheArq}`,
      };
    }
  }
}

// =====================================================================
// TRANSIÇÃO DE FASE 2 (50% HP) & CONTRAJOGOS ELEMENTAIS / TÁTICOS
// =====================================================================

/**
 * Verifica se um Soberano cruzou o limiar de 50% HP pela primeira vez.
 * Mantém a telegrafia justa: marca o anúncio dramático e agenda o golpe assinatura de Fase 2
 * para a próxima rolagem de intenção (ou imediatamente caso o Boss esteja em Guarda/sem intenção).
 */
export function verificarTransicaoFase2Soberano(ini: enemy): boolean {
  const st = estadosBoss.get(ini);
  if (!st?.soberano || ini.life <= 0) return false;
  if (st.fase === 2) return verificarTransicaoFase3Soberano(ini);
  if (st.fase !== 1 || ini.life > ini.maxLife * 0.5) return false;

  st.fase = 2;
  st.indiceCiclo = 0;
  st.forcarIntencaoFase2 = true;

  switch (st.soberano) {
    case "Senhor da Masmorra":
      pushCombatLog(`! ⚔️ [FASE II] O Senhor da Masmorra finca o escudo no chão e empunha a Espada Rúnica com as duas mãos!`);
      break;
    case "Dragão de Gelo":
      pushCombatLog(`! ❄️ [FASE II] As escamas do Dragão de Gelo brilham em azul translúcido — o ar começa a congelar rumo ao Zero Absoluto!`);
      break;
    case "Dragão de Fogo":
      pushCombatLog(`! 🔥 [FASE II] Fendas de magma rasgam o basalto! O Dragão de Fogo ergue voo sobre a cratera em erupção!`);
      break;
    case "Senhor das Trevas":
      pushCombatLog(`! 🌑 [FASE II] As últimas centelhas se apagam. O Trono Abissal mergulha no Eclipse Eterno!`);
      break;
  }

  return true;
}

/**
 * Calamidade: a 25% de vida o Soberano entra na Fase III, com uma mecânica nova por expedição.
 * Chamada pela própria verificação da Fase II (todos os pontos que checam a fase já cobrem a III).
 */
function verificarTransicaoFase3Soberano(ini: enemy): boolean {
  const st = estadosBoss.get(ini);
  if (!faseTresSoberanos || !st?.soberano || st.fase !== 2) return false;
  if (ini.life <= 0 || ini.life > ini.maxLife * LIMIAR_FASE_TRES) return false;

  st.fase = 3;
  st.indiceCiclo = 0;
  st.forcarIntencaoFase2 = true;
  // A Fase III limpa o que prendia o Soberano: ele volta inteiro para o último ato.
  ini.condicoes = ini.condicoes.filter((c) => !["Atordoado", "Paralisado", "Caído", "Amedrontado"].includes(c.nome));

  switch (st.soberano) {
    case "Senhor da Masmorra":
      pushCombatLog(`! 👑 [FASE III · DECRETO FINAL] A coroa racha ao meio. O Senhor da Masmorra condena você — cada golpe dele agora deixa a sua guarda aberta!`);
      break;
    case "Dragão de Gelo":
      pushCombatLog(`! ❄️ [FASE III · INVERNO SEM FIM] O Dragão de Gelo congela o próprio coração. A nevasca não para mais — tudo fica mais lento!`);
      break;
    case "Dragão de Fogo":
      pushCombatLog(`! 🌋 [FASE III · CORAÇÃO DO VULCÃO] O Dragão de Fogo explode em lava viva. As chamas dele não se apagam!`);
      break;
    case "Senhor das Trevas":
      pushCombatLog(`! 🌑 [FASE III · NOITE ETERNA] O Senhor das Trevas devora a última luz. Cada golpe dele bebe a sua vida!`);
      break;
  }
  return true;
}

/** Ciclos da Fase III (Calamidade), um por Soberano. */
function intencaoFaseTres(ini: enemy, st: EstadoBossIndividual, passo: number): IntencaoInimigo {
  const mod = passo % 3;
  switch (st.soberano) {
    case "Senhor da Masmorra":
      // DECRETO FINAL: o combo triplo deixa você Vulnerável; o PERFEITO devolve a Vulnerabilidade a ele.
      if (mod === 0) return { tipo: "PESADO", multDano: 1.9, rotulo: "SENTENÇA DO TRONO", batidas: 3, vulneravelPerfeitoTurnos: 2, condicao: { nome: "Vulnerável", duracao: 2 } };
      if (mod === 1) return { tipo: "RAJADA", multDano: 1.5, rotulo: "LÂMINAS DA COROA ◎", qtdAlvosFixo: 6 };
      return { tipo: "AREA", multDano: 1.6, rotulo: "RUÍNA TOTAL ❖", padraoArena: "RUINA" };
    case "Dragão de Gelo":
      // INVERNO SEM FIM: todo golpe que passa deixa Lentidão, e a mira fica mais rápida.
      if (mod === 0) return { tipo: "PESADO", multDano: 2.0, rotulo: "ZERO ABSOLUTO ETERNO", batidas: 2, modoParry: "GLACIAL", condicao: { nome: "Lentidão", duracao: 3 } };
      if (mod === 1) return { tipo: "RAJADA", multDano: 1.5, rotulo: "TEMPESTADE DE CRISTAIS ◎", qtdAlvosFixo: 6, velMiraMult: 1.25 };
      return { tipo: "AREA", multDano: 1.6, rotulo: "AVALANCHE SEM FIM ❖", padraoArena: "AVALANCHE" };
    case "Dragão de Fogo":
      // CORAÇÃO DO VULCÃO: Erupção em combo triplo e queimadura longa.
      if (mod === 0) return { tipo: "PESADO", multDano: 1.85, rotulo: "ERUPÇÃO FINAL", batidas: 3, modoParry: "ERUPCAO", condicao: { nome: "Queimando", duracao: 3, danoOpcional: Math.max(8, Math.floor(ini.attackPower * 0.3)) } };
      if (mod === 1) return { tipo: "AREA", multDano: 1.65, rotulo: "CATACLISMO SOLAR ❖", padraoArena: "VULCAO" };
      return { tipo: "ESPECIAL", multDano: 1.3, rotulo: "CHAMA ETERNA", condicao: { nome: "Queimando", duracao: 4, danoOpcional: Math.max(8, Math.floor(ini.attackPower * 0.32)) } };
    case "Senhor das Trevas":
    default:
      // NOITE ETERNA: tudo drena vida.
      if (mod === 0) return { tipo: "PESADO", multDano: 1.9, rotulo: "ECLIPSE TOTAL", batidas: 3, modoParry: "ECLIPSE", drenarVida: true };
      if (mod === 1) return { tipo: "SELO", multDano: 1.5, rotulo: "COLHEITA FINAL ⌘", qtdAlvosFixo: 6, drenarVida: true, condicao: { nome: "Lentidão", duracao: 2 } };
      return { tipo: "AREA", multDano: 1.6, rotulo: "PRISÃO ETERNA ❖", padraoArena: "VAZIO" };
  }
}

/**
 * Registra contrajogos elementais ou de impacto contra os Soberanos:
 * - Dragão de Gelo durante [INSPIRAR NEVASCA]: Fogo ou tentativa de Atordoar/Derrubar/Paralisar racha o gelo!
 * - Dragão de Fogo na Fase 2 / [GARRA EM ERUPÇÃO]: Gelo ou Mata-Gigantes resfria a couraça, aplicando Vulnerável e reduzindo velocidade!
 */
export function registrarContrajogoSoberano(
  ini: enemy,
  tipo: "FOGO" | "IMPACTO_CC" | "GELO" | "MATA_GIGANTES"
): boolean {
  const st = estadosBoss.get(ini);
  if (!st?.soberano || ini.life <= 0) return false;

  // Contrajogo 1: Dragão de Gelo carregando [INSPIRAR NEVASCA]
  if (
    st.soberano === "Dragão de Gelo" &&
    ini.intencao?.rotulo === "INSPIRAR NEVASCA" &&
    !st.nevascaRachada &&
    (tipo === "FOGO" || tipo === "IMPACTO_CC")
  ) {
    st.nevascaRachada = true;
    const fonte = tipo === "FOGO" ? "O calor intenso" : "O impacto contundente";
    pushCombatLog(`* 🔥 [CONTRAJOGO!] ${fonte} rachou o gelo na garganta do Dragão — Zero Absoluto enfraquecido (-30% dano e barra normal)!`);
    return true;
  }

  // Contrajogo 2: Dragão de Fogo preparando Erupção / Fase 2
  if (
    st.soberano === "Dragão de Fogo" &&
    (st.fase >= 2 || ini.intencao?.rotulo === "COURAÇA DE MAGMA") &&
    !st.erupcaoResfriada &&
    (tipo === "GELO" || tipo === "MATA_GIGANTES")
  ) {
    st.erupcaoResfriada = true;
    ini.adicionarCondicao({ nome: "Vulnerável", duracao: 1 });
    if (ini.intencao?.modoParry === "ERUPCAO") {
      ini.intencao.multVelocidadeParry = 0.8;
    }
    pushCombatLog(`* ❄️ [CONTRAJOGO!] A couraça vulcânica resfriou e rachou: Dragão de Fogo ficou Vulnerável (1t) e sua Erupção perdeu velocidade!`);
    return true;
  }

  return false;
}

/** Contato corpo a corpo não-glacial contra [COURAÇA DE MAGMA] do Dragão de Fogo queima levemente o atacante. */
export function verificarContatoCouracaMagma(ini: enemy, jogador: mainCharacter): void {
  if (ini.life <= 0 || ini.name !== "Dragão de Fogo") return;
  if (ini.intencao?.rotulo !== "COURAÇA DE MAGMA") return;
  const arma = jogador.equippedWeapon?.name ?? "";
  if (arma === "Lâmina de Gelo Eterno" || arma === "Arco do Inverno") return;
  if (jogador.equippedArmor?.name === "Armadura de Magma") return;

  const tick = Math.max(4, Math.floor(ini.attackPower * 0.12));
  jogador.adicionarCondicao({ nome: "Queimando", duracao: 1, danoOpcional: tick });
  pushCombatLog(`! 🔥 [Couraça de Magma] Golpear o Dragão de Fogo em guarda chamuscou você (Queimando 1t)!`);
}

// =====================================================================
// CICLOS DE INTENÇÕES DOS 4 SOBERANOS
// =====================================================================

export function rolarIntencaoSoberano(ini: enemy, grupo: enemy[]): IntencaoInimigo | null {
  const st = estadosBoss.get(ini);
  if (!st?.soberano) return null;

  if (st.forcarIntencaoFase2) {
    st.forcarIntencaoFase2 = false;
    st.indiceCiclo = 0;
  }

  const passo = st.indiceCiclo;
  st.indiceCiclo += 1;

  if (st.fase === 3) return intencaoFaseTres(ini, st, passo);

  switch (st.soberano) {
    case "Senhor da Masmorra": {
      if (st.fase === 1) {
        const escoltaViva = grupo.some((e) => e !== ini && e.life > 0);
        const mod = passo % 3;
        if (mod === 0) {
          return {
            tipo: "ATAQUE",
            multDano: escoltaViva ? 1.25 : 1.1,
            rotulo: escoltaViva ? "ORDEM REAL" : "CORTE REAL",
          };
        }
        if (mod === 1) {
          return {
            tipo: "RAJADA",
            multDano: 1.3,
            rotulo: "ADAGAS ESPECTRAIS ◎",
            qtdAlvosFixo: 4,
          };
        }
        return {
          tipo: "GUARDA",
          multDano: 0,
          rotulo: "GUARDA IMPERIAL",
          reducaoGuarda: 0.6,
        };
      }
      // Fase 2 (≤ 50% HP)
      const mod2 = passo % 3;
      if (mod2 === 0) {
        return {
          tipo: "PESADO",
          multDano: 1.75,
          rotulo: "EXECUÇÃO REAL",
          batidas: 3,
          vulneravelPerfeitoTurnos: 2,
        };
      }
      if (mod2 === 1) {
        return {
          tipo: "AREA",
          multDano: 1.45,
          rotulo: "RUÍNA DA ABÓBADA ❖",
          padraoArena: "RUINA",
        };
      }
      return {
        tipo: "ATAQUE",
        multDano: 1.2,
        rotulo: "CORTE REAL",
      };
    }

    case "Dragão de Gelo": {
      if (st.fase === 1) {
        const mod = passo % 3;
        if (mod === 0) {
          return {
            tipo: "ESPECIAL",
            multDano: 0.95,
            rotulo: "CONGELAR",
            condicao: { nome: "Lentidão", duracao: 2 },
          };
        }
        if (mod === 1) {
          return {
            tipo: "RAJADA",
            multDano: 1.35,
            rotulo: "ESTILHAÇOS DE CRISTAL ◎",
            qtdAlvosFixo: 5,
          };
        }
        return {
          tipo: "PESADO",
          multDano: 1.5,
          rotulo: "GARRA GLACIAL",
        };
      }
      // Fase 2: [INSPIRAR NEVASCA] ➔ [ZERO ABSOLUTO] ➔ [AVALANCHE ❖]
      const mod2 = passo % 3;
      if (mod2 === 0) {
        st.nevascaRachada = false;
        return {
          tipo: "GUARDA",
          multDano: 0,
          rotulo: "INSPIRAR NEVASCA",
          reducaoGuarda: 0.35,
        };
      }
      if (mod2 === 1) {
        const rachada = st.nevascaRachada;
        st.nevascaRachada = false;
        if (rachada) {
          return {
            tipo: "ATAQUE",
            multDano: 1.25,
            rotulo: "ZERO ABSOLUTO (RACHADO)",
            modoParry: "NORMAL",
          };
        }
        return {
          tipo: "PESADO",
          multDano: 1.8,
          rotulo: "ZERO ABSOLUTO",
          modoParry: "GLACIAL",
          condicao: { nome: "Lentidão", duracao: 2 },
        };
      }
      return {
        tipo: "AREA",
        multDano: 1.45,
        rotulo: "AVALANCHE ❖",
        padraoArena: "AVALANCHE",
      };
    }

    case "Dragão de Fogo": {
      if (st.fase === 1) {
        const mod = passo % 3;
        if (mod === 0) {
          return {
            tipo: "RAJADA",
            multDano: 1.35,
            rotulo: "FAGULHAS TELEGUIADAS ◎",
            qtdAlvosFixo: 4,
            velMiraMult: 1.2,
          };
        }
        if (mod === 1) {
          return {
            tipo: "GUARDA",
            multDano: 0,
            rotulo: "COURAÇA DE MAGMA",
            reducaoGuarda: 0.5,
          };
        }
        return {
          tipo: "ESPECIAL",
          multDano: 1.15,
          rotulo: "QUEIMAR",
          condicao: { nome: "Queimando", duracao: 2, danoOpcional: Math.max(6, Math.floor(ini.attackPower * 0.28)) },
        };
      }
      // Fase 2: [CATACLISMO VULCÂNICO ❖] ⇄ [GARRA EM ERUPÇÃO ×2]
      const mod2 = passo % 2;
      if (mod2 === 0) {
        return {
          tipo: "AREA",
          multDano: 1.5,
          rotulo: "CATACLISMO VULCÂNICO ❖",
          padraoArena: "VULCAO",
        };
      }
      const resfriada = st.erupcaoResfriada;
      st.erupcaoResfriada = false;
      return {
        tipo: "PESADO",
        multDano: resfriada ? 1.45 : 1.7,
        rotulo: "GARRA EM ERUPÇÃO",
        batidas: 2,
        modoParry: "ERUPCAO",
        multVelocidadeParry: resfriada ? 0.8 : 1.0,
      };
    }

    case "Senhor das Trevas": {
      if (st.fase === 1) {
        const mod = passo % 3;
        if (mod === 0) {
          return {
            tipo: "SELO",
            multDano: 1.3,
            rotulo: "COLHEITA DE ALMAS ⌘",
            qtdAlvosFixo: 5,
            drenarVida: true,
            condicao: { nome: "Lentidão", duracao: 2 },
          };
        }
        if (mod === 1) {
          return {
            tipo: "PESADO",
            multDano: 1.55,
            rotulo: "LÂMINA DO VAZIO",
          };
        }
        return {
          tipo: "ESPECIAL",
          multDano: 0.95,
          rotulo: "TERROR",
          condicao: { nome: "Amedrontado", duracao: 2 },
        };
      }
      // Fase 2: [ECLIPSE ABISSAL ×2] ➔ [PRISÃO DO VAZIO ❖] ➔ [COLHEITA DE ALMAS ⌘]
      const mod2 = passo % 3;
      if (mod2 === 0) {
        return {
          tipo: "PESADO",
          multDano: 1.75,
          rotulo: "ECLIPSE ABISSAL",
          batidas: 2,
          modoParry: "ECLIPSE",
        };
      }
      if (mod2 === 1) {
        return {
          tipo: "AREA",
          multDano: 1.5,
          rotulo: "PRISÃO DO VAZIO ❖",
          padraoArena: "VAZIO",
        };
      }
      return {
        tipo: "SELO",
        multDano: 1.35,
        rotulo: "COLHEITA DE ALMAS ⌘",
        qtdAlvosFixo: 5,
        drenarVida: true,
        condicao: { nome: "Lentidão", duracao: 2 },
      };
    }
  }
}

// =====================================================================
// PASSIVAS DE SUB-BOSSES (TURNOS E RENASCIMENTO)
// =====================================================================

/** Executa efeitos passivos de início de ação do Boss (ex.: [REGENERAÇÃO]). */
export function processarTurnoPassivaBoss(ini: enemy): void {
  if (ini.life <= 0) return;
  const st = estadosBoss.get(ini);
  if (!st || st.arquetipo !== "REGENERACAO") return;

  const suprimido = ini.condicoes.some((c) => c.nome === "Queimando" || c.nome === "Envenenado");
  if (suprimido) {
    if (!st.avisoRegenSuprimida) {
      st.avisoRegenSuprimida = true;
      pushCombatLog(`* 🔥 [Regeneração Suprimida] Fogo/Veneno impediu ${ini.name} de regenerar vida!`);
    }
    return;
  }

  st.avisoRegenSuprimida = false;
  if (ini.life < ini.maxLife) {
    const cura = Math.max(1, Math.floor(ini.maxLife * 0.05));
    const antes = ini.life;
    ini.life = Math.min(ini.maxLife, ini.life + cura);
    const ganho = ini.life - antes;
    if (ganho > 0) {
      pushCombatLog(`* 💚 [Regeneração] ${ini.name} regenerou +${ganho} HP!`);
    }
  }
}

/**
 * Tenta acionar [CINZAS ETERNAS] antes que a morte do Boss seja contabilizada.
 * Retorna `true` se o Boss renasceu (não deve morrer nem dropar itens ainda).
 */
export function tentarRenascerSubBoss(ini: enemy, jogador: mainCharacter): boolean {
  const st = estadosBoss.get(ini);
  if (!st || st.arquetipo !== "CINZAS_ETERNAS" || st.jaRenasceu) return false;

  const congeladaOuParalisada =
    ini.condicoes.some((c) => c.nome === "Paralisado") ||
    jogador.activeBuffs.some((b) => b.name === "Nevasca") ||
    jogador.equippedWeapon?.name === "Lâmina de Gelo Eterno";

  if (congeladaOuParalisada) {
    st.jaRenasceu = true;
    pushCombatLog(`* ❄️ [Cinzas Extintas!] O frio/paralisia apagou as Cinzas Eternas de ${ini.name} — o renascimento falhou!`);
    return false;
  }

  st.jaRenasceu = true;
  ini.condicoes = [];
  ini.life = Math.max(1, Math.floor(ini.maxLife * 0.2));
  ini.intencao = {
    tipo: "AREA",
    multDano: 1.35,
    rotulo: "CHAMAS DO RENASCIMENTO ❖",
    padraoArena: "VULCAO",
  };
  pushCombatLog(`! 🔥 [CINZAS ETERNAS] ${ini.name} irrompe das próprias cinzas com ${ini.life} HP!`);
  return true;
}
