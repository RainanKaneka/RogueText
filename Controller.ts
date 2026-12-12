import { mainCharacter } from "./mainCharacter.js";
import { enemy, battleEnemies } from "./enemies.js";
import { RELIQUIAS as RELIQUIAS_CALAMITOSAS, RELIQUIA_COROA_POR_SALA, RELIQUIA_BRASA_EXPLOSAO } from "./artefacts.js";
import { listaConsumiveis, listaArmas, listaArmaduras, listaAcessorios, abrirBau, bauDoAndar, listaBaus, atendeRequisito, textoRequisito, PENALIDADE_REQUISITO, type IWeapons, type IArmadura, type IAcessorio, type IConsumivel, type EquipmentPassive, type ScalingGrade } from "./artefacts.js";
import { sortearTresHabilidades, calcBonusAtributo, categoriaDaHabilidade, custoVidaDe, escalaMagiaPorNivel, EcoPrimordial, RenascerDasCinzas,
  ContragolpePerfeito, EcoInfinito, SangueFrio, DESPERTAS, podeDespertar, aplicarDesperta,
   type Habilidade, type Raridade, type CategoriaHabilidade } from "./actions.js";
import { getClassesDisponiveis, getClassesBloqueadas, aplicarClasse, listaClasses, type IClasse } from "./classes.js";
import { lerSave, salvarSave, atualizarAndarMax, adicionarGold, gastarGold, adicionarArmaExtra, adicionarConsumivelExtra, removerConsumivelExtra, desbloquearFlag, adicionarDrop, lerDrops, salvarLoadout, lerLoadout, removerItemExtra, consumirDrops, adicionarArmaduraExtra, adicionarAcessorioExtra, temFlag, registrarChegadaAndar, andaresViagemRapida, registrarExpedicaoConcluida, registrarMonstroVisto, registrarItemVisto, lerRefinos, definirRefino, lerGraus, definirGrau, registrarGrauItem, lerSkillsFavoritas, alternarSkillFavorita, registrarFimDeRun, lerAlvoDeCaca, definirAlvoDeCaca, alternarAlvoDeCaca, registrarExpedicaoVisitada, lerExpedicoesVisitadas, registrarChefeFinalDerrotado, lerEcos, adicionarEcos, lerJuramentos, comprarJuramento, lerEncaixes, encaixarRuna, refinoAltoLiberado, dificuldadeMaxLiberada, maiorDificuldadeConcluida, lerDificuldadeEscolhida, salvarDificuldadeEscolhida, type SaveData } from "./saveData.js";
import { temPesadeloVencido, temCalamidadeVencida, TITULO_CALAMIDADE, COR_TITULO_CALAMIDADE, ANDARES_DESPERTAR } from "./milestones.js";
import { temDesbravador, temCacadorDeChefes, temIntocavel, temMestreFerreiro, temEnciclopediaViva, TOTAL_EXPEDICOES, META_CHEFES_FINAIS, META_MONSTROS_DIARIO, BONUS_DANO_CHEFES, MULT_JANELA_INTOCAVEL, DESCONTO_REFINO, NIVEL_MAX_DESCONTO_REFINO, NIVEL_MESTRE_FERREIRO, FLAG_INTOCAVEL, FLAG_MESTRE_FERREIRO } from "./milestones.js";
import { rolarDrops, tabelaDrops, ehEssenciaDeChefe, getDropsDaCriatura, getInfoMaterial } from "./drops.js";
import { fatorPrecoAndar, RELIQUIAS_RUN, TEXTOS_PORTA_MERCADOR, TEXTOS_PORTA_MISTERIO, TIPOS_MISTERIO, sortear, type TipoMisterio } from "./dungeonEvents.js";
import { MAX_REFINO, MAX_REFINO_ALTO, BONUS_POR_REFINO, BONUS_POR_REFINO_ALTO, custoRefino, selecionarMateriaisRefino, multiplicadorRefino, nomeComRefino, MAX_GRAU, MULT_GRAU_ARMA, MULT_GRAU_ARMADURA, BONUS_GRAU_ACESSORIO, multiplicadorGrauArma, comGrauArmadura, comGrauAcessorio, custoGrau, marcaGrau, romanoGrau, nomeFragmentoGrau } from "./smithing.js";
import { initMusic, playMusic, playSfx, sfxFiles, updateHeartbeat, setMusicVolume, setSfxVolume, musicVolume, sfxVolume } from "./music.js";
import { rupturaAtual, tremerDanoRecebido } from "./parry.js";
import { showParryBar, setParryWindowBonus, setMultJanelaDourada, setRupturaAtual, setMultVelocidadeDefesa, parryStreak, FRACAO_DANO_PARCIAL, fecharOverlayDefesa, type ResultadoParry, type ModoParry } from "./parry.js";
import { iniciarMinigameDefesa } from "./defenseMinigames.js";
import { rolarIntencao, escolherAlvoCura, calcularDanoContraJogador, formatarTagIntencao, batidasDoGolpe, listarAmeacasDaCriatura, MULT_INTENCAO, MINIGAME_DA_INTENCAO, FRACAO_CURA, type TipoIntencao, type MinigameIntencao } from "./enemyIntents.js";
import type { Condicao } from "./conditions.js";
import { type Expedition, type RoomDescription, expeditions, getExpedicoesDesbloqueadas, getExpedicoesBloqueadas, sortearDescricaoSala, chaveGrupoMonstros } from "./expeditions.js";
import { pushCombatLog, clearCombatLog, getCombatLogEntries } from "./combatLog.js";
import {
  ecosDoAndar, RAMOS_JURAMENTO, JURAMENTOS, custoJuramento, bonusJuramentos, RUNAS, IDS_RUNA, RUNA_FURIA, RUNA_EGIDE, RUNA_ECO, RUNA_BASTIAO,
  encaixesDoGrau, somarRunas, sortearRuna, qtdRunasDoInimigo, chanceRunaNoBau, NOME_PO_ESTELAR, qtdPoEstelar, idRunaPorNome,
  type IdJuramento, type IdRuna,
} from "./meta.js";
import {
  sortearAgouros, renderTagsAgourosHTML, definirAgourosDoAndar, definirMultMarca, temAgouro, custoComNevoa, estadoAndar,
  AGOUROS, CURA_LUA_DE_SANGUE, MULT_JANELA_ECLIPSE, CICLO_MARE_CAOTICA, MULT_OURO_GANANCIA, MULT_PRECO_GANANCIA,
} from "./agouros.js";
import { sortearAfixos, renderTagsAfixosHTML, AFIXOS, ROUBO_VAMPIRICO, CICLO_VELOZ_INVOCADOR, MULT_EXPLOSAO, REFLEXO_ESPINHOSO, GOLPES_BLINDAGEM, REDUCAO_BLINDADO } from "./affixes.js";
import { fatorVidaAndar, fatorAtaqueAndar, recompensaInimigo, andarEfetivoLoot, DIFICULDADES, DIFICULDADE_MAX, infoDificuldade, formatarMult, regrasDificuldade, bauDaElite, bauDaSalaTesouro, raridadeArmaSolta, tetoLootExpedicao, bloqueioLoja, OURO_SEM_EVOLUCAO_POR_ANDAR } from "./balance.js";
import {
  inicializarBossNoCombate,
  renderTagMecanicaBossHTML,
  obterCenaEntradaBoss,
  verificarContatoCouracaMagma,
  verificarTransicaoFase2Soberano,
  setFaseTresSoberanos,
  tentarRenascerSubBoss,
  type PadraoArenaEsquiva,
} from "./bossMechanics.js";
import {
  iniciarClimaExpedicao,
  penalidadeJanelaParryClima,
  multiplicadorVelocidadeAvatarClima,
  multiplicadorRegenEnergiaSalaClima,
  multiplicadorCuraClima,
  elevarGeada,
  registrarAvancoSalaClima,
  prepararBreuCombate,
  intencaoOcultaNoBreu,
  iluminarInimigoNoBreu,
  golpeEhDeSombra,
  atualizarBreuFimTurnoInimigo,
  visaoPortasPenumbraAtiva,
  aplicarPenumbraNaPorta,
  renderBadgeClimaHTML,
  avisoClimaEscolhaSala,
  descricaoMecanicaClimaDiario,
  getNivelGeada,
  tetoGeada,
} from "./climate.js";

import {
  resumirLocalizacaoCriatura,
  criaturaEhBoss,
  obterReceitaEquipamento,
  listarReceitasQueUsamMaterial,
  descreverFontesDoMaterial,
  calcularStatusAlvoDeCaca,
  dropsRelevantesParaAlvo,
  calcularProgressoFaunaExpedicao,
} from "./diaryGuide.js";

// Dados Globais
let estadoRetornoDiario: GameState = "LOBBY";

function abrirDiario(origem: GameState) {
  if (isTyping) finalizarTypewriterImediato();
  estadoRetornoDiario = origem;
  estadoAtual = "DIARIO";
  render();
}

function fecharDiario() {
  estadoAtual = estadoRetornoDiario;
  render();
}

function rotuloRetornoDiario(): string {
  switch (estadoRetornoDiario) {
    case "ESCOLHA_SALA": return "[D / Esc] Voltar às Portas";
    case "EVENTO_FOGUEIRA": return "[D / Esc] Voltar à Fogueira";
    case "FERREIRO": return "[D / Esc] Voltar ao Ferreiro";
    default: return "[D / Esc] Voltar à Vila";
  }
}
function getWeaponTooltip(arma: any): string {
  if (!arma || !arma.scaling) return "";
  const s = arma.scaling;
  let t = `<strong style="color:var(--accent-color)">Scaling</strong><br>FOR: ${s.strength} | DES: ${s.dexterity} | INT: ${s.intelligence}`;
  if (s.luck) t += ` | SOR: ${s.luck}`;
  return `<div class="btn-tooltip">${t}</div>`;
}

export let runStats = {
  danoCausado: 0,
  danoRecebido: 0,
  vidaCurada: 0,
  esquivas: 0,
  acertosCriticos: 0,
  parryAcertos: 0,
  parryParciais: 0,
  parryErros: 0,
  mortoPor: "",
  andarDaMorte: 0,
  salaDaMorte: 0,
  resultado: "", // "VITÓRIA", "MORTE" ou "FUGA"
  ouroExtraido: 0,
  ouroPerdido: 0,
  materiaisSalvos: [] as string[],
  materiaisPerdidos: [] as string[],
  itensExtraidos: [] as string[],
  itensPerdidos: [] as string[],
};

let triggerScreenShake = false;

export function resetRunStats() {
  runStats = {
    danoCausado: 0,
    danoRecebido: 0,
    vidaCurada: 0,
    esquivas: 0,
    acertosCriticos: 0,
    parryAcertos: 0,
    parryParciais: 0,
    parryErros: 0,
    mortoPor: "",
    andarDaMorte: 0,
    salaDaMorte: 0,
    resultado: "",
    ouroExtraido: 0,
    ouroPerdido: 0,
    materiaisSalvos: [],
    materiaisPerdidos: [],
    itensExtraidos: [],
    itensPerdidos: [],
  };
}

// Expedição ativa (definida ao selecionar uma expedição)
let expedicaoAtiva: Expedition = expeditions.ancient_dungeon;
let descricoesUsadasNaRun: Set<string> = new Set();
let altaresPegosNaRun: Set<string> = new Set();

// Sacola temporária da expedição (regra hardcore de extração)
let dropsColetadosNaRun: string[] = [];
let armasEncontradasNaRun: string[] = [];
let consumiveisEncontradosNaRun: string[] = [];
/** Armaduras/acessórios exclusivos achados na run (salvos só ao extrair). */
let equipamentosEncontradosNaRun: { tipo: "armadura" | "acessorio"; nome: string }[] = [];
let mensagemExclusiva = "";
let consumiveisLevadosNaRun: string[] = [];

// Lookup de monstros/bosses agora usa a expedição ativa
function getMonstrosPorAndar(): { [key: number]: string[] } {
  return expedicaoAtiva.monstrosPorAndar;
}
function getBossesPorAndar(): { [key: number]: string[] } {
  return expedicaoAtiva.bossesPorAndar;
}

// Estado da Aplicação
type GameState = "LOBBY" | "LOJA" | "FERREIRO" | "CLASSES" | "SELECAO_CLASSE" | "SELECAO_LOADOUT" | "EXPLORACAO" | "BATALHA" | "LEVEL_UP_SKILL" | "ALOCAR_ATRIBUTO" | "GAME_OVER" | "SOBRE" | "MOCHILA" | "MARCOS" | "FAST_TRAVEL" | "ESTATISTICAS_RUN" | "CONFIRMAR_VENDA" | "EVENTO_BOSS" | "EVENTO_RECOMPENSA" | "ESCOLHA_SALA" | "EVENTO_FOGUEIRA" | "EVENTO_ALTAR" | "EVENTO_PORTAL" | "EVENTO_MERCADOR" | "EVENTO_MISTERIO" | "EXPEDICOES" | "RESUMO_BATALHA" | "LEVEL_UP_SCREEN" | "DIARIO" | "UPGRADE_SKILLS" | "ALTAR";

let estadoAtual: GameState = "LOBBY";
let jogador: mainCharacter;
let inimigosAtuais: enemy[] = [];
let inimigosFugindo: enemy[] = [];
let aliadosAtuais: enemy[] = [];
let andarAtual: number = 1;
let multiplicadorDificuldade: number = 1; // 1 = Normal, >1 = Expedições (escala XP/Ouro por sala)
let multiplicadorStatusInimigos: number = 1; // escala suave de ATK/HP dos inimigos (Expedition.escalaInimigos)
/** Dificuldade da run atual: 0 Normal … 4 Calamidade (balance.ts → DIFICULDADES). */
let dificuldadeAtiva: number = 0;
const difAtiva = () => infoDificuldade(dificuldadeAtiva);
/** Andar efetivo do loot: escala da expedição + bônus da dificuldade. */
const andarLoot = () => andarEfetivoLoot(andarAtual, multiplicadorDificuldade) + difAtiva().bonusLoot;

/** Prepara a expedição e a dificuldade escolhida no cartaz dela; depois chama iniciarNovaRun(). */
function definirExpedicao(exp: Expedition): void {
  expedicaoAtiva = exp;
  multiplicadorDificuldade = exp.dificuldadeBase;
  multiplicadorStatusInimigos = exp.escalaInimigos;
  dificuldadeAtiva = lerDificuldadeEscolhida(exp.id, DIFICULDADE_MAX);
}
let salaAtual: number = 0;
let logMensagem: string = "Bem-vindo ao RogueText!";
let opcoesAcao: { texto: string, acao: () => void, descricao?: string }[] = [];
let lojaAba: "comprar" | "vender" = "comprar";
let ferreiroAba: "forjar" | "refinar" | "grau" | "runas" = "forjar";
let ferreiroRunaItemIdx = 0;
let ferreiroRunaSlot = 0;
/** Runa escolhida para um encaixe ocupado: o segundo clique confirma (a antiga é destruída). */
let ferreiroRunaPendente: string | null = null;
/** Teclas das runas na aba Runas (os números trocam de aba no Ferreiro). */
const TECLAS_RUNA = ["Q", "W", "E", "R", "T", "Y"];
let ferreiroGrauIdx = -1;
// Seleção atual nas telas do lobby (navegação por teclado/mouse)
let expedicaoSelIdx = -1;
let classeSelIdx = 0;
let marcoSelIdx = -1;
type AbaMochila = "armas" | "armaduras" | "acessorios" | "consumiveis" | "materiais";
let mochilaAba: AbaMochila = "armas";
let mochilaSelIdx = 0;
let ferreiroReceitaIdx = 0;
let ferreiroRefinoIdx = -1;
// Posição de rolagem das listas do lobby, preservada entre renders
const scrollsLobby: Record<string, number> = {};
/** Restaura a rolagem anterior de uma lista sem animar e só então desliza até o item selecionado (se ele estiver fora da vista). */
function manterScroll(lista: HTMLElement | null, chave: string, alvo: HTMLElement | null, eixo: "x" | "y"): void {
  if (!lista) return;
  lista.style.scrollBehavior = "auto";
  if (eixo === "x") lista.scrollLeft = scrollsLobby[chave] ?? 0; else lista.scrollTop = scrollsLobby[chave] ?? 0;
  lista.onscroll = () => { scrollsLobby[chave] = eixo === "x" ? lista.scrollLeft : lista.scrollTop; };
  if (!alvo) return;
  // A lista tem position:relative, então o offset do item já é relativo a ela
  const ini = eixo === "x" ? alvo.offsetLeft : alvo.offsetTop;
  const tam = eixo === "x" ? alvo.offsetWidth : alvo.offsetHeight;
  const vis = eixo === "x" ? lista.clientWidth : lista.clientHeight;
  const pos = eixo === "x" ? lista.scrollLeft : lista.scrollTop;
  if (ini >= pos && ini + tam <= pos + vis) return;
  const destino = Math.max(0, ini - vis / 2 + tam / 2);
  requestAnimationFrame(() => lista.scrollTo({ [eixo === "x" ? "left" : "top"]: destino, behavior: "smooth" }));
}
type CategoriaLoja = "ARMAS" | "ARMADURAS" | "ACESSORIOS" | "CONSUMIVEIS";
interface LinhaLoja {
  nome: string;
  raridade: string;
  atributo: string;
  delta: string;
  deltaCor: string;
  preco: number;
  possui: boolean;
  venda?: boolean;
  detalhe: string;
  acao?: (() => void) | undefined;
  /** Item ainda não liberado na Loja: texto do que falta. */
  bloqueio?: string;
}
const NOME_CATEGORIA_LOJA: Record<CategoriaLoja, string> = { ARMAS: "ARMAS", ARMADURAS: "ARMADURAS", ACESSORIOS: "ACESSÓRIOS", CONSUMIVEIS: "CONSUMÍVEIS" };
const COR_RARIDADE: Record<string, string> = { COMUM: "#adb5bd", RARA: "#4dabf7", EPICA: "#cc5de8", LENDARIA: "#fcc419", UNICA: "#f06595", MITICA: "#ff4d4d" };
const ROTULO_RARIDADE: Record<string, string> = { COMUM: "Comum", RARA: "Rara", EPICA: "Épica", LENDARIA: "Lendária", UNICA: "Única", MITICA: "Mítica" };
let lojaCategoria: CategoriaLoja = "ARMAS";
let lojaRaridade: Raridade | "TODAS" = "TODAS";
let lojaSelIdx = 0;
let vendaVoltarPara: GameState = "LOJA";
let itemParaConfirmarVenda: { tipo: "arma" | "armadura" | "acessorio" | "consumivel"; nome: string; raridade: string; preco: number } | null = null;
let raioNegroStack: number = 0; // Stack dinâmico de crit da passiva Raio Negro
let furiaPenalidade: boolean = false;    // Próximo combate terá penalidade
let furiaPenalidadeAtiva: boolean = false; // Penalidade ativa no combate atual
let furiaSkipouPrimeiroTurno: boolean = false; // Já pulou o 1º turno deste combate
let primeiroTurnoDoCombate: boolean = true;
let primeiraSalaCombate: boolean = true;
let assassinoCritou: boolean = false;

// Preços de revenda por raridade (em ouro)
const PRECO_REVENDA: Record<string, number> = {
  "COMUM": 80,
  "RARA": 200,
  "EPICA": 500,
  "LENDARIA": 1200,
  "UNICA": 3000,
};

// Funções de UI
const app = document.getElementById("game-container")!;

let battleEventTimeout: any = null;
let skillsPendenteDeEscolha: number = 0;
// Marcos: rerrolagem das cartas (Enciclopédia Viva), carta inicial (Desbravador) e dano no chefe final (Intocável)
let rerrolagensCartasRestantes = 0;
let cartaInicialDesbravador = false;
let danoNoChefeFinal = false;
const marcosRecemAlcancados: string[] = [];
// Fase 6: cartas de Despertar pendentes, Runa garantida (marco Pesadelo Vencido), título e Brasa Primordial
let despertarPendente = 0;
let modoDespertar = false;
let runaGarantidaPendente = false;
let tituloCalamidadeRun = false;
const explodidosBrasa = new WeakSet<enemy>();

/** Fase 6: chance (%) de carta Mítica no sorteio: só no Arcano (2%) e na Calamidade (3%). */
function chanceMiticaAtual(): number {
  return dificuldadeAtiva >= 4 ? 3 : dificuldadeAtiva >= 3 ? 2 : 0;
}

function anunciarMarco(nome: string, recompensa: string): void {
  pushCombatLog(`* 🏅 MARCO ALCANÇADO: ${nome}! ${recompensa}`);
  marcosRecemAlcancados.push(nome);
}

/** O combate atual é contra o chefe final da expedição (sala 7 do último andar). */
function emChefeFinal(): boolean {
  return salaAtual === 7 && andarAtual >= expedicaoAtiva.andares;
}

/** Registra o monstro no Diário e anuncia o marco Enciclopédia Viva quando ele é alcançado. */
function registrarMonstroNoDiario(nome: string): void {
  const antes = temEnciclopediaViva(lerSave());
  registrarMonstroVisto(nome);
  if (!antes && temEnciclopediaViva(lerSave())) anunciarMarco("Enciclopédia Viva", "1 rerrolagem das cartas de habilidade por run, a partir da próxima run.");
}
let ultimoEventoSala: string = "";

function iniciarExploracaoBase() {
  registrarChegadaAndar(1, expedicaoAtiva.id, dificuldadeAtiva);
  estadoAtual = "EXPLORACAO";
  opcoesAcao = [{ texto: "Iniciar Jornada", acao: () => avancarSala() }];
  atualizarLog(expedicaoAtiva.introducao);
  render();
}

function simularRunAte(andarDestino: number): { xp: number, gold: number } {
  // Mesmas fórmulas de recompensa do combate real (balance.ts): 9 salas × 2 monstros + boss + bônus de sala.
  let xpTotal = 0;
  let goldTotal = 0;
  const esc = multiplicadorStatusInimigos;

  for (let a = 1; a < andarDestino; a++) {
    const normais = getMonstrosPorAndar()[a] || [];
    if (normais.length > 0) {
      let somaXP = 0, somaOuro = 0;
      normais.forEach(nome => {
        const base = battleEnemies[nome as keyof typeof battleEnemies] || { attackPower: 10, life: 30 };
        const r = recompensaInimigo(base.attackPower * esc, base.life * esc, a);
        somaXP += r.xp; somaOuro += r.ouro;
      });
      xpTotal += (somaXP / normais.length) * 18;
      goldTotal += (somaOuro / normais.length) * 18;
    }

    const bosses = getBossesPorAndar()[a] || [];
    if (bosses.length > 0) {
      let somaXP = 0, somaOuro = 0;
      bosses.forEach(nome => {
        const base = battleEnemies[nome as keyof typeof battleEnemies] || { attackPower: 20, life: 60 };
        const r = recompensaInimigo(base.attackPower * 1.3 * esc, base.life * 2.0 * esc, a);
        somaXP += r.xp; somaOuro += r.ouro;
      });
      xpTotal += somaXP / bosses.length;
      goldTotal += somaOuro / bosses.length;
    }

    for (let sala = 1; sala <= 10; sala++) {
      xpTotal += Math.floor(((a * a * 20) + (sala * a * 5)) * multiplicadorDificuldade);
      goldTotal += Math.floor(((a * 5) + sala) * multiplicadorDificuldade);
    }
  }
  const dif = difAtiva();
  return { xp: Math.floor(xpTotal * dif.xp), gold: Math.floor(goldTotal * dif.ouro) };
}

let battleSummary = {
  inimigosDerrotados: [] as string[],
  drops: [] as string[],
  xpGanho: 0,
  ouroGanho: 0,
  armasEncontradas: [] as IWeapons[],
  consumiveisEncontrados: [] as IConsumivel[],
  manaRecuperada: 0,
  energiaRecuperada: 0
};

function resetBattleSummary() {
  battleSummary = {
    inimigosDerrotados: [],
    drops: [],
    xpGanho: 0,
    ouroGanho: 0,
    armasEncontradas: [],
    consumiveisEncontrados: [],
    manaRecuperada: 0,
    energiaRecuperada: 0
  };
}

let typeWriterTimeout: any = null;
let isTyping = false;
let currentOnComplete: (() => void) | undefined = undefined;

function finalizarTypewriterImediato(): boolean {
  if (!isTyping) return false;
  if (typeWriterTimeout) clearTimeout(typeWriterTimeout);
  isTyping = false;
  const logEl = document.querySelector(".action-log");
  if (logEl) logEl.innerHTML = logMensagem;
  const cb = currentOnComplete;
  currentOnComplete = undefined;
  if (cb) cb();
  return true;
}

function atualizarLog(msg: string, onComplete?: () => void) {
  if (typeWriterTimeout) clearTimeout(typeWriterTimeout);
  logMensagem = msg;
  currentOnComplete = onComplete;
  render(); // Initial render to update HUD

  const logEl = document.querySelector(".action-log");
  if (logEl) {
    logEl.innerHTML = "";
    isTyping = true;
    (logEl as HTMLElement).onclick = () => finalizarTypewriterImediato();
    let i = 0;
    function type() {
      if (i < msg.length) {
        if (msg.charAt(i) === "<") {
          const endTag = msg.indexOf(">", i);
          if (endTag !== -1) {
            i = endTag + 1;
          } else {
            i++;
          }
        } else {
          i++;
        }
        logEl!.innerHTML = msg.substring(0, i);
        typeWriterTimeout = setTimeout(type, 16);
      } else {
        isTyping = false;
        const cb = currentOnComplete;
        currentOnComplete = undefined;
        if (cb) cb();
      }
    }
    type();
  } else {
    isTyping = false;
    currentOnComplete = undefined;
    if (onComplete) onComplete();
  }
}

function renderCombatTerminalHTML(): string {
  const linhas = getCombatLogEntries();
  if (linhas.length === 0) {
    return `<div class="retro-combat-terminal"><div class="retro-log-line" style="color:#666;">&gt; Aguardando comando de combate...</div></div>`;
  }
  const htmlLinhas = linhas
    .map((l) => {
      let cls = "retro-log-line";
      if (l.startsWith(">")) cls += " cmd";
      else if (l.startsWith("*")) cls += " effect";
      else if (l.startsWith("!")) cls += " warn";
      return `<div class="${cls}">${l}</div>`;
    })
    .join("");
  return `<div class="retro-combat-terminal">${htmlLinhas}</div>`;
}

function getConditionIcons(condicoes: { nome: string, duracao: number, stacks?: number }[]): string {
  if (!condicoes || condicoes.length === 0) return "";
  const icones: Record<string, string> = {
    "Amedrontado": "😨",
    "Envenenado": "🤢",
    "Queimando": "🔥",
    "Paralisado": "⚡",
    "Caído": "💫",
    "Atordoado": "💫",
    "Lentidão": "🐌",
    "Vulnerável": "💔",
    "Sangrando": "🩸",
    "Quebra de Armadura": "🛡️",
    "Cegueira": "👁️‍🗨️"
  };
  return condicoes.map(c => `<span title="${c.nome} (${c.duracao} turnos${c.stacks ? `, ${c.stacks} stacks` : ''})">${icones[c.nome] || "❓"}</span>`).join(" ");
}

function getConditionBarColor(condicoes: { nome: string }[], defaultColor: string): string {
  if (!condicoes || condicoes.length === 0) return defaultColor;

  const prioridadesCor: Record<string, string> = {
    "Sangrando": "#c92a2a",
    "Envenenado": "#2b8a3e",
    "Queimando": "#e8590c",
    "Paralisado": "#fcc419",
    "Atordoado": "#ffd43b",
    "Vulnerável": "#f06595",
    "Caído": "#868e96",
    "Lentidão": "#339af0",
    "Quebra de Armadura": "#495057",
    "Cegueira": "#212529",
    "Amedrontado": "#845ef7"
  };

  for (const c of condicoes) {
    const cor = prioridadesCor[c.nome];
    if (cor) return cor;
  }
  return defaultColor;
}

const maiorDifVencida = (save: SaveData) => Math.max(0, ...Object.values(save.dificuldadeConcluida ?? {}));

interface MarcoInfo { nome: string; cond: string; rec: string; pct: number; prog: string; ok: boolean; dica: string }

/** Lista de marcos com progresso (tela de Marcos e resumo do lobby). */
function marcosDoJogo(save: SaveData): MarcoInfo[] {
  const andar = save.andarMaxAlcancado;
  const porAndar = (alvo: number, nome: string, rec: string, dica: string): MarcoInfo => ({
    nome, cond: `Alcance o andar ${alvo} em qualquer expedição.`, rec, dica,
    pct: Math.min(100, Math.round(andar / alvo * 100)), prog: andar >= alvo ? "Alcançado" : `Andar máximo: ${andar}/${alvo}`, ok: andar >= alvo,
  });
  const parry = (save.flags ?? []).includes("marco_10_parrys");
  const melhorRefino = Math.max(0, ...Object.values(save.refinos ?? {}));
  const porContagem = (nome: string, cond: string, rec: string, atual: number, meta: number, rotulo: string, ok: boolean, dica: string): MarcoInfo => ({
    nome, cond, rec, dica, ok, pct: ok ? 100 : Math.min(100, Math.round(atual / meta * 100)),
    prog: ok ? "Alcançado" : `${rotulo}: ${Math.min(atual, meta)}/${meta}`,
  });
  return [
    porAndar(5, "Andar 5", "+1 espaço de acessório no loadout (2 espaços).", "Vale para todas as classes."),
    porAndar(7, "Andar 7", "Libera o Espaço Seguro no loadout: o item Seguro não é perdido se você morrer antes do andar 7.", "Use o Espaço Seguro no seu item mais valioso."),
    porAndar(10, "Andar 10", "Libera o 3º espaço de acessório no loadout (3 espaços).", "Vale para todas as classes."),
    { nome: "Mestre do Parry", cond: "Faça 10 parrys seguidos sem errar.", rec: "+3 de Destreza permanente em qualquer classe.",
      pct: parry ? 100 : 0, prog: parry ? "Alcançado" : "Ainda não", ok: parry, dica: "Inimigos comuns dos primeiros andares são os melhores para treinar." },
    porContagem("Desbravador", `Conclua as ${TOTAL_EXPEDICOES} expedições.`, "Toda run começa com a escolha de 1 carta de habilidade.",
      new Set(save.expedicoesConcluidas ?? []).size, TOTAL_EXPEDICOES, "Expedições concluídas", temDesbravador(save), "A carta aparece logo depois de escolher a classe."),
    porContagem("Caçador de Chefes", `Derrote ${META_CHEFES_FINAIS} chefes finais (andar 10).`, `+${Math.round(BONUS_DANO_CHEFES * 100)}% de dano contra chefes.`,
      save.chefesFinaisDerrotados ?? 0, META_CHEFES_FINAIS, "Chefes finais derrotados", temCacadorDeChefes(save), "Vale para o chefe de todos os andares, não só o final."),
    { nome: "Intocável", cond: "Derrote um chefe final sem sofrer dano de golpes ou condições.", rec: `A janela dourada da defesa ativa fica ${Math.round((MULT_JANELA_INTOCAVEL - 1) * 100)}% maior.`,
      pct: temIntocavel(save) ? 100 : 0, prog: temIntocavel(save) ? "Alcançado" : "Ainda não", ok: temIntocavel(save), dica: "Custos de vida das suas habilidades não contam como dano." },
    { nome: "Mestre Ferreiro", cond: `Refine uma arma até +${NIVEL_MESTRE_FERREIRO}.`, rec: `Refinos até +${NIVEL_MAX_DESCONTO_REFINO} custam ${Math.round(DESCONTO_REFINO * 100)}% menos Ouro e materiais.`,
      pct: temMestreFerreiro(save) ? 100 : Math.round(melhorRefino / NIVEL_MESTRE_FERREIRO * 100), prog: temMestreFerreiro(save) ? "Alcançado" : `Melhor refino: +${melhorRefino}/+${NIVEL_MESTRE_FERREIRO}`,
      ok: temMestreFerreiro(save), dica: "O marco fica mesmo se a arma for perdida depois." },
    porContagem("Enciclopédia Viva", `Registre ${META_MONSTROS_DIARIO} monstros no Diário.`, "1 rerrolagem das cartas de habilidade por run (no level up).",
      (save.monstrosVistos ?? []).length, META_MONSTROS_DIARIO, "Monstros no Diário", temEnciclopediaViva(save), "Expedições diferentes têm monstros diferentes."),
    porContagem("Pesadelo Vencido", "Conclua qualquer expedição no Pesadelo.", "+1 Runa garantida por run (no 1º chefe de andar) e libera as Habilidades Despertas.",
      maiorDifVencida(save), 2, "Maior dificuldade vencida", temPesadeloVencido(save), "A carta de Despertar aparece ao chegar nos andares 4, 7 e 10."),
    porContagem("Calamidade Vencida", "Conclua qualquer expedição na Calamidade.", `Título "${TITULO_CALAMIDADE}" e nome dourado na ficha.`,
      maiorDifVencida(save), 4, "Maior dificuldade vencida", temCalamidadeVencida(save), "O chefe final da Calamidade pode deixar a Relíquia da expedição."),
  ];
}

function render() {
  const app = document.getElementById("app")!;
  if (triggerScreenShake) {
    app.classList.remove("shake-screen");
    void app.offsetWidth; // Force reflow
    app.classList.add("shake-screen");
    triggerScreenShake = false;
  }

  app.innerHTML = "";

  if (typeof jogador !== "undefined" && jogador) {
    updateHeartbeat(jogador.life / jogador.maxLife);
  } else {
    updateHeartbeat(1); // turn off if not initialized
  }

  if (estadoAtual === "LOBBY") {
    app.innerHTML = renderLobbyHTML();
    ligarLobby();
    playMusic("title");
    return;
  }

  if (estadoAtual === "ESTATISTICAS_RUN") {
    let titulo = runStats.resultado === "VITÓRIA" ? "EXPEDIÇÃO CONCLUÍDA" :
      runStats.resultado === "FUGA" ? "EXTRAÇÃO BEM-SUCEDIDA" : "VOCÊ MORREU";

    let color = runStats.resultado === "VITÓRIA" ? "#ffd700" :
      runStats.resultado === "FUGA" ? "#69db7c" : "#fa5252";

    let causaMorteHTML = "";
    if (runStats.resultado === "MORTE") {
      causaMorteHTML = `<p style="color: #ff8787; text-align: center;">Morto por <strong>${runStats.mortoPor}</strong> no Andar ${runStats.andarDaMorte}, Sala ${runStats.salaDaMorte}</p>`;
    }

    const agruparLista = (itens: string[]) => {
      const mapa: Record<string, number> = {};
      itens.forEach((it) => { mapa[it] = (mapa[it] || 0) + 1; });
      return Object.entries(mapa).map(([nome, qtd]) => `${qtd}x ${nome}`).join(", ");
    };

    let resumoExtracaoHTML = `<h3 style="border-bottom: 1px solid #444; padding-bottom: 5px; margin-top: 18px;">Relatório de Extração</h3>
      <ul style="list-style: none; padding: 0; margin: 10px 0; font-size: 1rem; line-height: 1.6;">
        <li><strong>Ouro Extraído:</strong> <span style="color:#ffd43b">+${runStats.ouroExtraido}G</span>${runStats.ouroPerdido > 0 ? ` <span style="color:#fa5252">(-${runStats.ouroPerdido}G perdidos)</span>` : ""}</li>
        <li><strong>Materiais Salvos (${runStats.materiaisSalvos.length}):</strong> <span style="color:#69db7c">${runStats.materiaisSalvos.length > 0 ? agruparLista(runStats.materiaisSalvos) : "Nenhum"}</span></li>
        ${runStats.materiaisPerdidos.length > 0 ? `<li><strong>Materiais Perdidos (${runStats.materiaisPerdidos.length}):</strong> <span style="color:#ff8787">${agruparLista(runStats.materiaisPerdidos)}</span></li>` : ""}
        ${runStats.itensExtraidos.length > 0 ? `<li><strong>Novos Itens Extraídos:</strong> <span style="color:#74c0fc">${agruparLista(runStats.itensExtraidos)}</span></li>` : ""}
        ${runStats.itensPerdidos.length > 0 ? `<li><strong>Loadout / Itens Perdidos:</strong> <span style="color:#fa5252">${agruparLista(runStats.itensPerdidos)}</span></li>` : ""}
      </ul>`;

    app.innerHTML = `
      <div style="max-width: 650px; margin: 0 auto; background: rgba(0,0,0,0.85); border: 2px solid ${color}; padding: 24px; border-radius: 8px; text-align: left;">
        <h1 style="color: ${color}; text-align: center; margin-top: 0;">${titulo}</h1>
        ${causaMorteHTML}
        
        <h3 style="border-bottom: 1px solid #444; padding-bottom: 5px;">Estatísticas de Combate</h3>
        <ul style="list-style: none; padding: 0; margin: 10px 0; font-size: 1.05rem; line-height: 1.6;">
          <li><strong>Dano Causado:</strong> <span style="color:#ffd43b">${runStats.danoCausado}</span></li>
          <li><strong>Dano Recebido:</strong> <span style="color:#fa5252">${runStats.danoRecebido}</span></li>
          <li><strong>Vida Curada:</strong> <span style="color:#69db7c">${runStats.vidaCurada}</span></li>
          <li><strong>Esquivas:</strong> <span style="color:#4dabf7">${runStats.esquivas}</span></li>
          <li><strong>Acertos Críticos:</strong> <span style="color:#ff922b">${runStats.acertosCriticos}</span></li>
          <li><strong>Parry (Perfeitos / Parciais / Erros):</strong> <span style="color:#fcc419">${runStats.parryAcertos}</span> / <span style="color:#a9e34b">${runStats.parryParciais}</span> / <span style="color:#ff8787">${runStats.parryErros}</span></li>
        </ul>

        ${resumoExtracaoHTML}
        
        <div style="text-align: center; margin-top: 20px;">
          <button class="btn-lobby" id="btn-voltar-lobby" style="width: 100%;">Voltar ao Lobby</button>
        </div>
      </div>
    `;

    document.getElementById("btn-voltar-lobby")!.onclick = () => {
      registrarFimDeRun(expedicaoAtiva.id, runStats.resultado === "MORTE" ? runStats.andarDaMorte : andarAtual, runStats.resultado);
      estadoAtual = "LOBBY";
      render();
    };

    return;
  }

  if (estadoAtual === "EXPEDICOES") {
    const save = lerSave();
    const concluidas = save.expedicoesConcluidas || [];
    const recordes = save.andarMaxPorExpedicao ?? {};
    const livres = new Set(getExpedicoesDesbloqueadas(concluidas).map(e => e.id));
    const todas = Object.values(expeditions);
    const ROMANOS = ["I", "II", "III", "IV", "V", "VI"];
    const NOME_RAR: Record<string, string> = { COMUM: "Comum", RARA: "Rara", EPICA: "Épica", LENDARIA: "Lendária", UNICA: "Única", MITICA: "Mítica" };
    // Seleção padrão: a primeira liberada e ainda não concluída
    if (expedicaoSelIdx < 0 || expedicaoSelIdx >= todas.length || !livres.has(todas[expedicaoSelIdx]!.id)) {
      const alvo = todas.findIndex(e => livres.has(e.id) && !concluidas.includes(e.id));
      expedicaoSelIdx = alvo >= 0 ? alvo : 0;
    }

    const cartazes = todas.map((exp, i) => {
      const livre = livres.has(exp.id);
      const feita = concluidas.includes(exp.id);
      const sel = i === expedicaoSelIdx;
      const andarMax = feita ? exp.andares : Math.min(exp.andares, recordes[exp.id] ?? 0);
      const torre = Array.from({ length: exp.andares }, (_, n) => {
        const cheio = n < andarMax;
        const chefe = n + 1 === exp.andares;
        return `<span class="exc-andar${chefe ? " chefe" : ""}" style="${cheio ? `background:${exp.corTema};` : ""}" title="Andar ${n + 1}${chefe ? " · chefe final" : ""}"></span>`;
      }).join("");
      const chefeFinal = livre ? (exp.bossesPorAndar[exp.andares] ?? []).join(" / ") || "—" : "???";
      const teto = tetoLootExpedicao(exp.id).maxima;
      const difMax = livre ? dificuldadeMaxLiberada(save, exp.id, DIFICULDADE_MAX) : 0;
      const difSel = livre ? lerDificuldadeEscolhida(exp.id, DIFICULDADE_MAX) : 0;
      const dif = infoDificuldade(difSel);
      const difFeita = maiorDificuldadeConcluida(save, exp.id);
      const pips = DIFICULDADES.map((d, n) => `<span class="exc-dif-pip${n <= difMax ? "" : " bloq"}" style="${n <= difSel ? `background:${d.cor};border-color:${d.cor};` : n <= difMax ? `border-color:${d.cor};` : ""}" title="${d.nome}${n > difMax ? " · bloqueada" : ""}"></span>`).join("");
      const proxBloq = difSel === difMax && difMax < DIFICULDADE_MAX ? infoDificuldade(difMax + 1) : undefined;
      const seletorDif = !livre ? "" : `
              <div class="exc-dif" style="--cd:${dif.cor};">
                <div class="exc-dif-linha">
                  <button class="exc-dif-seta" data-dif-exp="${i}" data-dif-passo="-1" ${difSel <= 0 ? "disabled" : ""} aria-label="Dificuldade mais fácil">◀</button>
                  <span class="exc-dif-nome">${dif.nome}</span>
                  <button class="exc-dif-seta" data-dif-exp="${i}" data-dif-passo="1" ${difSel >= difMax ? "disabled" : ""} aria-label="Dificuldade mais difícil">▶</button>
                </div>
                <div class="exc-dif-pips">${pips}</div>
                <span class="exc-dif-info">${difSel > 0 ? `Inimigos: vida ${formatarMult(dif.vida)} · ataque ${formatarMult(dif.ataque)}` : dif.frase}</span>
                ${difSel > 0 ? `<ul class="exc-dif-regras">${regrasDificuldade(dif).map(r => `<li>${r}</li>`).join("")}</ul>` : ""}
                ${proxBloq ? `<span class="exc-dif-req">🔒 Conclua no ${dif.nome} para liberar ${proxBloq.nome}</span>` : ""}
              </div>`;
      const req = exp.condicaoDesbloqueio ? expeditions[exp.condicaoDesbloqueio as keyof typeof expeditions] : undefined;
      const rodape = !livre
        ? `<span style="color:#888;">Conclua ${req ? `a expedição ${req.nome}` : "a expedição anterior"} para liberar</span>`
        : `<button class="exc-btn" data-exp-ir="${i}" style="border-color:${exp.corTema};${sel ? `background:${exp.corTema};color:#000;` : ""}">${sel ? "(Enter) " : ""}Preparar ›</button>`;
      return `
        <div class="exc-cartaz${livre ? "" : " bloq"}${sel ? " sel" : ""}" data-exp-idx="${i}" style="${sel ? `border-color:${exp.corTema};` : ""}">
          <div class="exc-topo">
            <span class="exc-num" style="color:${livre ? exp.corTema : "#555"};">${ROMANOS[i] ?? i + 1}</span>
            <span class="exc-nome" style="color:${livre ? "#fff" : "#777"};">${livre ? exp.nome : "???"}</span>
            <span class="exc-est">${"★".repeat(i + 1)}${"☆".repeat(Math.max(0, todas.length - i - 1))}</span>
          </div>
          <div class="exc-corpo">
            <div class="exc-info">
              <div class="exc-torre">${torre}</div>
              <div class="exc-dados">
                <span style="color:${feita ? "#69db7c" : "#ddd"};">${feita ? `Concluída${difFeita > 0 ? ` no ${infoDificuldade(difFeita).nome}` : ""}` : livre ? `Andar ${andarMax} de ${exp.andares}` : "Bloqueada"}</span>
                <span>Chefe final<br><b>${chefeFinal}</b></span>
                <span>Loot máximo<br><b style="color:${COR_RARIDADE[teto] ?? "#fff"};">${NOME_RAR[teto] ?? teto}</b></span>
                <span>Recompensas<br><b style="${difSel > 0 ? `color:${dif.cor};` : ""}">${formatarMult(exp.dificuldadeBase * dif.ouro)}</b></span>
              </div>
            </div>
            ${seletorDif}
            <p class="exc-desc">${livre ? exp.descricao : ""}</p>
            <div class="exc-rodape">${rodape}</div>
          </div>
        </div>`;
    }).join("");

    app.innerHTML = `
      <div class="tl-tela">
        <div class="tl-cab">
          <h2 class="tl-titulo">Expedições</h2>
          <span class="tl-dica">[←→] escolher · [↑↓] dificuldade · [Enter] preparar · [Esc] voltar</span>
        </div>
        <div class="exc-grade" style="grid-template-columns:repeat(${todas.length}, minmax(0,1fr));">${cartazes}</div>
        <div style="text-align:center;"><button class="btn-lobby tl-voltar" id="btn-expedicoes-voltar">Voltar</button></div>
      </div>`;

    const iniciar = (i: number) => {
      const exp = todas[i];
      if (!exp || !livres.has(exp.id)) return;
      definirExpedicao(exp);
      iniciarNovaRun();
    };
    const selecionar = (i: number) => {
      if (i === expedicaoSelIdx || !todas[i] || !livres.has(todas[i]!.id)) return;
      expedicaoSelIdx = i; playSfx("hover"); render();
    };
    const mudarDificuldade = (i: number, passo: number) => {
      const exp = todas[i];
      if (!exp || !livres.has(exp.id)) return;
      const atual = lerDificuldadeEscolhida(exp.id, DIFICULDADE_MAX);
      const nova = Math.max(0, Math.min(dificuldadeMaxLiberada(lerSave(), exp.id, DIFICULDADE_MAX), atual + passo));
      expedicaoSelIdx = i;
      if (nova !== atual) { salvarDificuldadeEscolhida(exp.id, nova); playSfx("hover"); }
      render();
    };
    document.querySelectorAll<HTMLButtonElement>("[data-dif-exp]").forEach(btn => {
      btn.onclick = (e) => { e.stopPropagation(); mudarDificuldade(Number(btn.dataset.difExp), Number(btn.dataset.difPasso)); };
    });
    document.querySelectorAll<HTMLElement>("[data-exp-idx]").forEach(el => {
      el.onclick = () => selecionar(Number(el.dataset.expIdx));
    });
    document.querySelectorAll<HTMLButtonElement>("[data-exp-ir]").forEach(btn => {
      btn.onclick = (e) => { e.stopPropagation(); iniciar(Number(btn.dataset.expIr)); };
    });
    document.getElementById("btn-expedicoes-voltar")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
    window.onkeydown = (e) => {
      if (estadoAtual !== "EXPEDICOES") return;
      const passo = e.key === "ArrowRight" || e.key.toLowerCase() === "d" ? 1 : e.key === "ArrowLeft" || e.key.toLowerCase() === "a" ? -1 : 0;
      if (passo) {
        e.preventDefault();
        for (let i = expedicaoSelIdx + passo; i >= 0 && i < todas.length; i += passo) {
          if (livres.has(todas[i]!.id)) { selecionar(i); break; }
        }
        return;
      }
      const passoDif = e.key === "ArrowUp" || e.key.toLowerCase() === "w" ? 1 : e.key === "ArrowDown" || e.key.toLowerCase() === "s" ? -1 : 0;
      if (passoDif) { e.preventDefault(); mudarDificuldade(expedicaoSelIdx, passoDif); return; }
      if (e.key === "Enter") { e.preventDefault(); iniciar(expedicaoSelIdx); return; }
      if (e.key === "Escape") { estadoAtual = "LOBBY"; render(); }
    };
    return;
  }

  if (estadoAtual === "DIARIO") {
    const tabAtual: "CRIATURAS" | "ITENS" | "EXPEDICOES" = (window as any).diarioTabAtual || "CRIATURAS";
    const save = lerSave();
    const emRunAtiva = estadoRetornoDiario === "ESCOLHA_SALA" || estadoRetornoDiario === "EVENTO_FOGUEIRA";
    const sacolaAtiva = emRunAtiva ? dropsColetadosNaRun : [];
    const dropsBau = save.drops ?? {};
    const statusAlvo = calcularStatusAlvoDeCaca(lerAlvoDeCaca(), dropsBau, sacolaAtiva);
    const contagemSacola: Record<string, number> = {};
    sacolaAtiva.forEach((m) => { contagemSacola[m] = (contagemSacola[m] ?? 0) + 1; });

    const subtituloBolso = emRunAtiva
      ? `<div style="text-align:center; color:#a9e34b; font-size:0.85rem; margin-top:-10px; margin-bottom:10px;">[DIÁRIO DE BOLSO · ${expedicaoAtiva.nome} — Andar ${andarAtual}]</div>`
      : "";

    let bannerAlvoHTML = "";
    if (statusAlvo) {
      const resumoMats = statusAlvo.materiais.map((m) => {
        const cor = m.faltam === 0 ? "#a9e34b" : "#ffd43b";
        const notaSacola = m.naSacola > 0 ? ` (${m.naSacola} na sacola)` : "";
        return `<span style="color:${cor};">${m.nome}: ${m.total}/${m.necessario}${notaSacola}</span>`;
      }).join(" · ");
      bannerAlvoHTML = `
        <div class="diary-target-banner">
          <span><strong style="color:#ffd43b;">[★ ALVO DE CAÇA]</strong> ${statusAlvo.alvo.nome}${statusAlvo.completo ? ` <span style="color:#a9e34b;">(Pronto para forjar!)</span>` : ""} — ${resumoMats}</span>
          <button class="diary-clear-target-btn" id="btn-limpar-alvo-diario">Limpar Alvo</button>
        </div>`;
    }

    let html = `<h2 style="text-align: center; color: #ffd43b; margin-bottom: 12px;">Diário do Explorador</h2>`;
    html += subtituloBolso;
    html += bannerAlvoHTML;
    html += `
      <div style="display: flex; gap: 10px; margin-bottom: 14px; justify-content: center; flex-wrap: wrap;">
        <button class="btn-action ${tabAtual === 'CRIATURAS' ? 'active-tab' : ''}" id="btn-tab-criaturas">[1] Criaturas</button>
        <button class="btn-action ${tabAtual === 'ITENS' ? 'active-tab' : ''}" id="btn-tab-itens">[2] Itens & Materiais</button>
        <button class="btn-action ${tabAtual === 'EXPEDICOES' ? 'active-tab' : ''}" id="btn-tab-expedicoes">[3] Expedições</button>
      </div>
    `;

    html += `<div class="diary-book">`;

    if (tabAtual === "CRIATURAS") {
      const monstrosBase = save.monstrosVistos || [];
      const monstros = [...monstrosBase].sort((a, b) => {
        const prioA = statusAlvo?.criaturasPrioritarias.has(a) ? 2 : statusAlvo?.todasCriaturasDoAlvo.has(a) ? 1 : 0;
        const prioB = statusAlvo?.criaturasPrioritarias.has(b) ? 2 : statusAlvo?.todasCriaturasDoAlvo.has(b) ? 1 : 0;
        if (prioB !== prioA) return prioB - prioA;
        return a.localeCompare(b, "pt-BR");
      });
      const itemSelecionado = (window as any).diarioItemSelecionado;

      // PÁGINA ESQUERDA - LISTA
      html += `<div class="diary-page-left">`;
      html += `<h3 style="text-align: center; border-bottom: 1px solid #444; padding-bottom: 5px; margin-top: 0;">Criaturas Conhecidas (${monstros.length})</h3>`;
      html += `<div class="diary-list">`;
      if (monstros.length === 0) {
        html += `<p style="color: #666; font-style: italic; text-align: center;">Nenhuma criatura registrada ainda.</p>`;
      } else {
        monstros.forEach((m, i) => {
          const isSelected = itemSelecionado === m;
          const ehPrio = statusAlvo?.criaturasPrioritarias.has(m);
          const ehDoAlvo = statusAlvo?.todasCriaturasDoAlvo.has(m);
          const seloAlvo = ehPrio
            ? ` <span class="diary-tag-alvo">[★ ALVO]</span>`
            : ehDoAlvo
              ? ` <span class="diary-tag-alvo ok">[★ OK]</span>`
              : "";
          html += `<button class="diary-list-btn ${isSelected ? 'selected' : ''}" data-monstro="${m}" id="btn-diary-item-${i}">${m}${seloAlvo}</button>`;
        });
      }
      html += `</div></div>`;

      // PÁGINA DIREITA - FICHA ECOLÓGICA COMPLETA
      html += `<div class="diary-page-right">`;
      if (itemSelecionado && monstros.includes(itemSelecionado)) {
        const obj = battleEnemies[itemSelecionado as keyof typeof battleEnemies];
        if (obj) {
          const ehBoss = criaturaEhBoss(itemSelecionado);
          const onde = resumirLocalizacaoCriatura(itemSelecionado);
          const ameacas = listarAmeacasDaCriatura(itemSelecionado, ehBoss);
          const dropsInfo = dropsRelevantesParaAlvo(itemSelecionado, statusAlvo);
          const seloFicha = statusAlvo?.criaturasPrioritarias.has(itemSelecionado)
            ? ` <span class="diary-tag-alvo">[★ ALVO DE CAÇA]</span>`
            : "";

          html += `
            <h3 style="color: #8b0000; margin-top: 0; margin-bottom: 4px;">${itemSelecionado}${seloFicha}</h3>
            <div style="font-size: 0.82rem; color: #5c3c10; margin-bottom: 8px;"><strong>Região:</strong> ${onde}</div>
            <p style="font-style: italic; color: #444; line-height: 1.4; margin: 0 0 12px 0;">${obj.descricao || "Uma criatura misteriosa das profundezas."}</p>
            <div class="diary-clue-box">
              <strong style="color: #5f2700;">Habitat & Sinais nas Portas:</strong><br>
              <span>${obj.habitatSinais || "Habita câmaras profundas; observe rastros e ruídos incomuns antes de avançar."}</span>
            </div>
            <div style="margin-top: 12px; font-size: 0.9rem;">
              <strong style="color: #2b8a3e;">Atributos Base:</strong> Ataque ${obj.attackPower} · Vida ${obj.life}<br>
              <strong style="color: #6741d9;">Ameaças / Intenções:</strong>
              <div class="diary-threat-tags">${ameacas.map((t) => `<span class="diary-threat-chip">${t}</span>`).join("")}</div>
            </div>
            <div style="margin-top: 12px;">
              <strong style="color: #b45309;">Espólios Conhecidos & Estoque:</strong>
              <ul style="padding-left: 18px; color: #333; margin-top: 6px;">`;
          dropsInfo.forEach(({ drop, faltante, doAlvo }) => {
            const qtdBau = dropsBau[drop] ?? 0;
            const qtdSacola = contagemSacola[drop] ?? 0;
            const estoqueTxt = `Baú: ${qtdBau}${qtdSacola > 0 ? ` · Sacola: +${qtdSacola}` : ""}`;
            const tagFalta = faltante
              ? ` <span class="diary-tag-alvo">[★ Falta]</span>`
              : doAlvo
                ? ` <span class="diary-tag-alvo ok">[★ Completo]</span>`
                : "";
            html += `<li style="margin-bottom: 5px;">
              <button class="diary-inline-link" data-jump-item="${drop}">${drop}</button>
              <small style="color:#555;">(${estoqueTxt})</small>${tagFalta}
            </li>`;
          });
          html += `</ul></div>`;
        } else {
          html += `<p>Dados corrompidos.</p>`;
        }
      } else {
        html += `<div style="display:flex; height:100%; align-items:center; justify-content:center; color:#555; text-align:center;">Selecione uma criatura na página esquerda para consultar seus sinais ecológicos, ameaças e espólios.</div>`;
      }
      html += `</div>`;
    } else if (tabAtual === "ITENS") {
      // Sincroniza itens conhecidos (baú, loadout, sacola atual e materiais do Alvo de Caça)
      const s = save;
      if (s.armasExtras) s.armasExtras.forEach(i => registrarItemVisto(i));
      if (s.armadurasExtras) s.armadurasExtras.forEach(i => registrarItemVisto(i));
      if (s.acessoriosExtras) s.acessoriosExtras.forEach(i => registrarItemVisto(i));
      if (s.consumiveisExtras) s.consumiveisExtras.forEach(i => registrarItemVisto(i));
      if (s.armaEquipada) registrarItemVisto(s.armaEquipada);
      if (s.armaduraEquipada) registrarItemVisto(s.armaduraEquipada);
      if (s.acessoriosEquipados) s.acessoriosEquipados.forEach(i => registrarItemVisto(i));
      if (s.drops) Object.keys(s.drops).forEach(i => registrarItemVisto(i));
      sacolaAtiva.forEach(i => registrarItemVisto(i));
      if (jogador && emRunAtiva) {
        jogador.weaponInventory.forEach(w => registrarItemVisto(w.name));
        jogador.inventory.forEach(i => registrarItemVisto(i));
        if (jogador.equippedWeapon) registrarItemVisto(jogador.equippedWeapon.name);
        if (jogador.equippedArmor) registrarItemVisto(jogador.equippedArmor.name);
        jogador.equippedAccessories.forEach(a => registrarItemVisto(a.name));
      }

      const conjuntoItens = new Set<string>(lerSave().itensVistos || []);
      if (statusAlvo) {
        conjuntoItens.add(statusAlvo.alvo.nome);
        statusAlvo.todosMateriais.forEach((m) => conjuntoItens.add(m));
      }
      const itensOrdenados = Array.from(conjuntoItens)
        .filter((n) => n !== "Sem Acessório")
        .sort((a, b) => {
          const prioA = (statusAlvo?.alvo.nome === a || statusAlvo?.materiaisFaltantes.has(a)) ? 1 : 0;
          const prioB = (statusAlvo?.alvo.nome === b || statusAlvo?.materiaisFaltantes.has(b)) ? 1 : 0;
          if (prioB !== prioA) return prioB - prioA;
          return a.localeCompare(b, "pt-BR");
        });
      const itemSelecionado = (window as any).diarioItemSelecionado;

      // PÁGINA ESQUERDA - LISTA
      html += `<div class="diary-page-left" style="overflow-y: auto;">`;
      html += `<h3 style="text-align: center; border-bottom: 1px solid #444; padding-bottom: 5px; margin-top: 0;">Itens & Materiais (${itensOrdenados.length})</h3>`;
      html += `<div class="diary-list">`;
      if (itensOrdenados.length === 0) {
        html += `<p style="color: #666; font-style: italic; text-align: center;">Nenhum item registrado ainda.</p>`;
      } else {
        itensOrdenados.forEach((it, i) => {
          const isSelected = itemSelecionado === it;
          const ehAlvoDireto = statusAlvo?.alvo.nome === it;
          const ehMatFaltante = statusAlvo?.materiaisFaltantes.has(it);
          const selo = ehAlvoDireto
            ? ` <span class="diary-tag-alvo">[★ RECEITA ALVO]</span>`
            : ehMatFaltante
              ? ` <span class="diary-tag-alvo">[★ FALTA]</span>`
              : "";
          html += `<button class="diary-list-btn ${isSelected ? 'selected' : ''}" id="btn-diary-item-id-${i}">${it}${selo}</button>`;
        });
      }
      html += `</div></div>`;

      // PÁGINA DIREITA - DETALHES + RASTREAMENTO REVERSO
      html += `<div class="diary-page-right" style="overflow-y: auto;">`;
      if (itemSelecionado && itensOrdenados.includes(itemSelecionado)) {
        const monstrosVistos = save.monstrosVistos || [];
        const nome = itemSelecionado;
        let desc = "";
        let utilidade = "";
        let stats = "";
        let passiva = "";
        let ehMaterial = false;
        const receitaEquip = obterReceitaEquipamento(nome);

        if (listaArmas[nome]) {
          const w = listaArmas[nome]!;
          desc = w.description;
          utilidade = `Arma (${w.raridade}).`;
          stats = `Dano Base: ${w.damage} | Escala: FOR(${w.scaling.strength || '-'}) DES(${w.scaling.dexterity || '-'}) INT(${w.scaling.intelligence || '-'}) SOR(${w.scaling.luck || '-'})`;
        } else if (listaArmaduras[nome]) {
          const a = listaArmaduras[nome]!;
          desc = a.description;
          utilidade = `Armadura (${a.raridade}).`;
          stats = `Vida: +${a.bonusVida} | Defesa: +${a.bonusDefesa}`;
          if (a.passiva) passiva = `[${a.passiva.nome}] ${a.passiva.descricao}`;
        } else if (listaAcessorios[nome]) {
          const a = listaAcessorios[nome]!;
          desc = a.description;
          utilidade = `Acessório (${a.raridade}).`;
          const st = a.bonusStats;
          if (st) {
            stats = `FOR: +${st.strength || 0} | DES: +${st.dexterity || 0} | INT: +${st.intelligence || 0} | SOR: +${st.luck || 0} | DEF: +${st.defense || 0}`;
          }
          if (a.passiva) passiva = `[${a.passiva.nome}] ${a.passiva.descricao}`;
        } else if (listaConsumiveis[nome]) {
          const c = listaConsumiveis[nome]!;
          desc = c.description;
          utilidade = "Consumível de uso único em combate.";
        } else {
          ehMaterial = true;
          const infoMat = getInfoMaterial(nome);
          const qtdBau = dropsBau[nome] ?? 0;
          const qtdSac = contagemSacola[nome] ?? 0;
          desc = infoMat?.descricao || "Material obtido de criaturas das expedições para forja e refino.";
          utilidade = infoMat
            ? infoMat.fragmentoGrau ? `◆ Fragmento de Grau · usado em Elevar Grau no Ferreiro`
            : infoMat.runa ? `Runa · encaixe em itens de Grau II/IV (Ferreiro, aba Runas)`
            : infoMat.poEstelar ? `✦ Pó Estelar · paga o Refino +6 a +10 no Ferreiro` : `Material de Forja · Tier ${infoMat.tier}${infoMat.essencia ? " · ★ Essência de Soberano" : ""}`
            : "Material de Forja e Refino no Ferreiro.";
          stats = `Em estoque no Baú: ${qtdBau}${qtdSac > 0 ? ` | Na Sacola da Run: +${qtdSac}` : ""}`;
        }

        html += `<h3 style="color: #0b7285; margin-top: 0; margin-bottom: 6px;">${nome}</h3>`;
        html += `<p style="font-style: italic; color: #444; line-height: 1.4; margin-top: 0;">${desc}</p>`;
        html += `<div style="margin-top: 10px; font-size: 0.9rem;">`;
        if (utilidade) html += `<p style="margin: 4px 0;"><strong>Categoria:</strong> <span style="color: #333;">${utilidade}</span></p>`;
        if (stats) html += `<p style="margin: 4px 0;"><strong>Dados:</strong> <span style="color: #2b8a3e;">${stats}</span></p>`;
        if (passiva) html += `<p style="margin: 4px 0;"><strong>Passiva:</strong> <span style="color: #b45309;">${passiva}</span></p>`;

        if (receitaEquip) {
          const jaFixada = statusAlvo?.alvo.tipo === "RECEITA" && statusAlvo.alvo.nome === nome;
          const partesRec = Object.entries(receitaEquip.receita).map(([mat, req]) => {
            const tot = (dropsBau[mat] ?? 0) + (contagemSacola[mat] ?? 0);
            const cor = tot >= req ? "#2b8a3e" : "#a61e4d";
            return `<button class="diary-inline-link" data-jump-item="${mat}" style="color:${cor};">${mat} (${tot}/${req})</button>`;
          }).join(" · ");
          html += `
            <div class="diary-clue-box" style="margin-top: 10px;">
              <strong>Receita no Ferreiro:</strong><br>${partesRec}
              <div style="margin-top: 8px;">
                <button class="diary-pin-btn ${jaFixada ? 'ativo' : ''}" data-pin-tipo="RECEITA" data-pin-nome="${nome}">
                  ${jaFixada ? "★ Alvo de Caça Ativo (Clique p/ remover)" : "★ Fixar Receita como Alvo de Caça"}
                </button>
              </div>
            </div>`;
        }

        if (ehMaterial) {
          const jaFixado = statusAlvo?.alvo.tipo === "MATERIAL" && statusAlvo.alvo.nome === nome;
          const fontes = descreverFontesDoMaterial(nome, monstrosVistos);
          const usos = listarReceitasQueUsamMaterial(nome);

          html += `
            <div style="margin: 10px 0;">
              <button class="diary-pin-btn ${jaFixado ? 'ativo' : ''}" data-pin-tipo="MATERIAL" data-pin-nome="${nome}">
                ${jaFixado ? "★ Material em Caça (Clique p/ remover)" : "★ Fixar Material como Alvo de Caça"}
              </button>
            </div>
            <div style="margin-top: 10px;">
              <strong style="color: #8b0000;">Obtido de:</strong>
              <ul style="padding-left: 18px; margin-top: 4px; color: #333;">
                ${fontes.length === 0
                  ? `<li><span style="color:#666;">Fontes raras ou baús de expedição.</span></li>`
                  : fontes.map((f) => f.visto
                    ? `<li style="margin-bottom:4px;"><button class="diary-inline-link" data-jump-monstro="${f.monstro}">${f.rotulo}</button> <small style="color:#555;">(${f.onde})</small></li>`
                    : `<li style="margin-bottom:4px;"><span style="color:#666;">??? — Criatura Desconhecida</span> <small style="color:#555;">(${f.onde})</small></li>`
                  ).join("")}
              </ul>
            </div>
            <div style="margin-top: 10px;">
              <strong style="color: #0b7285;">Usado em (Ferreiro):</strong>
              <ul style="padding-left: 18px; margin-top: 4px; color: #333;">
                ${usos.length === 0
                  ? `<li><span style="color:#666;">Material livre (priorizado no Refino +1 a +5 de armas).</span></li>`
                  : usos.map((u) => `<li style="margin-bottom:4px;"><button class="diary-inline-link" data-jump-item="${u.nome}">${u.nome}</button> <small style="color:#555;">(${u.categoria} · x${u.qtd})</small></li>`).join("")}
              </ul>
            </div>`;
        }

        html += `</div>`;
      } else {
        html += `<div style="display:flex; height:100%; align-items:center; justify-content:center; color:#555; text-align:center;">Selecione um item ou material na página esquerda para ver origens, receitas e fixar Alvos de Caça.</div>`;
      }
      html += `</div>`;
    } else if (tabAtual === "EXPEDICOES") {
      const expConcluidas = save.expedicoesConcluidas || [];
      const contagemExp = expConcluidas.reduce((acc, curr) => {
        acc[curr] = (acc[curr] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const idsVisitados = lerExpedicoesVisitadas();
      const monstrosVistos = save.monstrosVistos || [];
      const itemSelecionado = (window as any).diarioItemSelecionado || idsVisitados[0];

      // PÁGINA ESQUERDA - LISTA DE EXPEDIÇÕES VISITADAS
      html += `<div class="diary-page-left" style="overflow-y: auto;">`;
      html += `<h3 style="text-align: center; border-bottom: 1px solid #444; padding-bottom: 5px; margin-top: 0;">Expedições Exploradas</h3>`;
      html += `<div class="diary-list">`;
      if (idsVisitados.length === 0) {
        html += `<p style="color: #666; font-style: italic; text-align: center;">Inicie uma expedição para registrar seus domínios no Diário.</p>`;
      } else {
        idsVisitados.forEach((idExp, i) => {
          const exp = expeditions[idExp as keyof typeof expeditions];
          if (exp) {
            const prog = calcularProgressoFaunaExpedicao(exp.id, monstrosVistos);
            const isSelected = itemSelecionado === idExp;
            html += `<button class="diary-list-btn ${isSelected ? 'selected' : ''}" id="btn-diary-exp-${i}">${exp.nome} <small style="color:#666;">(${prog.descobertos}/${prog.total})</small></button>`;
          }
        });
      }
      html += `</div></div>`;

      // PÁGINA DIREITA - CLIMA REAL & PROGRESSO DE FAUNA
      html += `<div class="diary-page-right" style="overflow-y: auto;">`;
      if (itemSelecionado && idsVisitados.includes(itemSelecionado)) {
        const exp = expeditions[itemSelecionado as keyof typeof expeditions];
        if (exp) {
          const vitorias = contagemExp[itemSelecionado] || 0;
          const recordeAndar = Math.min(
            exp.andares,
            vitorias > 0 ? exp.andares : (save.andarMaxPorExpedicao?.[exp.id] ?? (exp.id === "ancient_dungeon" ? save.andarMaxAlcancado : 1))
          );
          const mecanica = descricaoMecanicaClimaDiario(exp.id);
          const prog = calcularProgressoFaunaExpedicao(exp.id, monstrosVistos);

          html += `<h3 style="color: #7c2d12; border-left: 4px solid ${exp.corTema}; padding-left: 8px; margin-top: 0;">${exp.nome}</h3>`;
          html += `<p style="font-style: italic; color: #444; line-height: 1.4; margin-top: 4px;">${exp.descricao}</p>`;
          html += `
            <div class="diary-clue-box">
              <strong style="color: #1b4332;">Clima & Regra Ambiental:</strong><br>
              <span>${mecanica}</span>
            </div>
            <div style="margin-top: 10px; font-size: 0.88rem;">
              <p style="margin: 4px 0;"><strong>Recorde de Profundidade:</strong> Andar ${recordeAndar}/${exp.andares} · <strong>Conclusões:</strong> <span style="color:#b45309; font-weight:bold;">${vitorias}</span></p>
              <p style="margin: 4px 0;"><strong>Forjas Exclusivas:</strong> <span style="color:#333;">${exp.recompensasExclusivas.join(" · ")}</span></p>
            </div>
            <div style="margin-top: 12px;">
              <strong style="color: #0b7285;">Fauna Registrada (${prog.descobertos}/${prog.total}):</strong>
              <ul style="padding-left: 18px; color: #333; margin-top: 6px; font-size: 0.88rem;">`;
          prog.entradas.forEach((ent) => {
            const tagAndar = ent.ehBoss ? `Chefe Andar ${ent.andares.join(",")}` : `Andar ${ent.andares.join(",")}`;
            if (ent.visto) {
              html += `<li style="margin-bottom: 3px;"><button class="diary-inline-link" data-jump-monstro="${ent.nome}">${ent.nome}</button> <small style="color:#555;">(${tagAndar})</small></li>`;
            } else {
              html += `<li style="margin-bottom: 3px; color:#777;">??? <small>(${tagAndar})</small></li>`;
            }
          });
          html += `</ul></div>`;
        }
      } else {
        html += `<div style="display:flex; height:100%; align-items:center; justify-content:center; color:#555; text-align:center;">Selecione uma expedição na página esquerda.</div>`;
      }
      html += `</div>`;
    }

    html += `</div>`; // diary-book fechamento

    html += `
      <div style="display: flex; justify-content: center; margin-top: 16px;">
        <button id="btn-diario-voltar" class="btn-action">${rotuloRetornoDiario()}</button>
      </div>
    `;

    app.innerHTML = html;

    setTimeout(() => {
      const btnVoltar = document.getElementById("btn-diario-voltar");
      if (btnVoltar) btnVoltar.onclick = () => fecharDiario();

      const btnLimparAlvo = document.getElementById("btn-limpar-alvo-diario");
      if (btnLimparAlvo) {
        btnLimparAlvo.onclick = () => { definirAlvoDeCaca(null); render(); };
      }

      const irAba = (aba: "CRIATURAS" | "ITENS" | "EXPEDICOES") => {
        (window as any).diarioTabAtual = aba;
        (window as any).diaryScrollTop = 0;
        render();
      };
      const tabCriaturas = document.getElementById("btn-tab-criaturas");
      if (tabCriaturas) tabCriaturas.onclick = () => irAba("CRIATURAS");
      const tabItens = document.getElementById("btn-tab-itens");
      if (tabItens) tabItens.onclick = () => irAba("ITENS");
      const tabExpedicoes = document.getElementById("btn-tab-expedicoes");
      if (tabExpedicoes) tabExpedicoes.onclick = () => irAba("EXPEDICOES");

      // Botões de fixar/desfixar Alvo de Caça dentro do Diário
      document.querySelectorAll<HTMLButtonElement>("[data-pin-nome]").forEach((btn) => {
        btn.onclick = () => {
          const tipo = (btn.dataset.pinTipo as "RECEITA" | "MATERIAL") || "MATERIAL";
          const nomePin = btn.dataset.pinNome!;
          alternarAlvoDeCaca(tipo, nomePin);
          render();
        };
      });

      // Links cruzados internos (Material ⇄ Criatura ⇄ Receita)
      document.querySelectorAll<HTMLButtonElement>("[data-jump-item]").forEach((btn) => {
        btn.onclick = () => {
          const destino = btn.dataset.jumpItem!;
          registrarItemVisto(destino);
          (window as any).diarioTabAtual = "ITENS";
          (window as any).diarioItemSelecionado = destino;
          (window as any).diaryScrollTop = 0;
          render();
        };
      });
      document.querySelectorAll<HTMLButtonElement>("[data-jump-monstro]").forEach((btn) => {
        btn.onclick = () => {
          const destino = btn.dataset.jumpMonstro!;
          (window as any).diarioTabAtual = "CRIATURAS";
          (window as any).diarioItemSelecionado = destino;
          (window as any).diaryScrollTop = 0;
          render();
        };
      });

      if (tabAtual === "CRIATURAS") {
        document.querySelectorAll<HTMLButtonElement>(".diary-list-btn[data-monstro]").forEach((btn) => {
          btn.onclick = () => {
            const container = document.querySelector(".diary-page-left");
            if (container) (window as any).diaryScrollTop = container.scrollTop;
            (window as any).diarioItemSelecionado = btn.dataset.monstro!;
            render();
          };
        });
      } else if (tabAtual === "ITENS") {
        const conjuntoItens = new Set<string>(lerSave().itensVistos || []);
        if (statusAlvo) {
          conjuntoItens.add(statusAlvo.alvo.nome);
          statusAlvo.todosMateriais.forEach((m) => conjuntoItens.add(m));
        }
        const itensOrdenados = Array.from(conjuntoItens)
          .filter((n) => n !== "Sem Acessório")
          .sort((a, b) => {
            const prioA = (statusAlvo?.alvo.nome === a || statusAlvo?.materiaisFaltantes.has(a)) ? 1 : 0;
            const prioB = (statusAlvo?.alvo.nome === b || statusAlvo?.materiaisFaltantes.has(b)) ? 1 : 0;
            if (prioB !== prioA) return prioB - prioA;
            return a.localeCompare(b, "pt-BR");
          });
        itensOrdenados.forEach((it, i) => {
          const btn = document.getElementById(`btn-diary-item-id-${i}`);
          if (btn) {
            btn.onclick = () => {
              const container = document.querySelector(".diary-page-left");
              if (container) (window as any).diaryScrollTop = container.scrollTop;
              (window as any).diarioItemSelecionado = it;
              render();
            };
          }
        });
      } else if (tabAtual === "EXPEDICOES") {
        const idsVisitados = lerExpedicoesVisitadas();
        idsVisitados.forEach((idExp, i) => {
          const btn = document.getElementById(`btn-diary-exp-${i}`);
          if (btn) {
            btn.onclick = () => {
              const container = document.querySelector(".diary-page-left");
              if (container) (window as any).diaryScrollTop = container.scrollTop;
              (window as any).diarioItemSelecionado = idExp;
              render();
            };
          }
        });
      }

      window.onkeydown = (e) => {
        if (estadoAtual !== "DIARIO") return;
        const k = e.key.toLowerCase();
        if (k === "escape" || k === "d") { e.preventDefault(); fecharDiario(); return; }
        if (k === "1") { irAba("CRIATURAS"); return; }
        if (k === "2") { irAba("ITENS"); return; }
        if (k === "3") { irAba("EXPEDICOES"); return; }
      };

      const container = document.querySelector(".diary-page-left");
      if (container && (window as any).diaryScrollTop !== undefined) {
        container.scrollTop = (window as any).diaryScrollTop;
      }
    }, 0);
    return;
  }

  if (estadoAtual === "CLASSES") {
    const save = lerSave();
    const livres = new Set(getClassesDisponiveis(save).map(c => c.nome));
    const classes = listaClasses;
    if (classeSelIdx < 0 || classeSelIdx >= classes.length) classeSelIdx = 0;
    const ATR: [keyof IClasse["atributos"], string][] = [["strength", "FOR"], ["dexterity", "DES"], ["intelligence", "INT"], ["luck", "SOR"], ["defense", "DEF"]];
    const maxAtr = Math.max(5, ...classes.flatMap(c => Object.values(c.atributos)));
    const oculta = (c: IClasse) => !livres.has(c.nome) && !!c.secreta;

    const lista = classes.map((c, i) => {
      const livre = livres.has(c.nome);
      const sub = livre ? (c.papel ?? "") : oculta(c) ? "Classe secreta" : `Bloqueada · ${c.papel ?? ""}`;
      return `
        <button class="cla-item${i === classeSelIdx ? " sel" : ""}${livre ? "" : " bloq"}" data-classe-idx="${i}">
          <span class="cla-item-nome">${oculta(c) ? "???" : c.nome}</span>
          <span class="cla-item-sub">${sub}</span>
        </button>`;
    }).join("");

    const c = classes[classeSelIdx]!;
    const livre = livres.has(c.nome);
    const esconde = oculta(c);
    const arma = listaArmas[c.armaInicial];
    const passivas = esconde ? [] : c.criarPassivas();
    const atributos = ATR.map(([k, rot]) => {
      const v = c.atributos[k];
      const pips = Array.from({ length: maxAtr }, (_, n) => `<span style="${!esconde && n < v ? "background:#ffd43b;border-color:#ffd43b;" : ""}"></span>`).join("");
      return `<div class="cla-atr"><span class="cla-atr-k">${rot}</span><div class="tl-pips">${pips}</div><span class="cla-atr-v">${esconde ? "?" : v}</span></div>`;
    }).join("");
    const dif = c.dificuldade ?? 1;
    const requisito = c.mensagemRequisito || `Alcançar o andar ${c.andarDesbloqueio}.`;

    app.innerHTML = `
      <div class="tl-tela">
        <div class="tl-cab">
          <h2 class="tl-titulo">Classes <span style="font-size:1.1rem;color:#888;">${livres.size}/${classes.length} liberadas</span></h2>
          <span class="tl-dica">[↑↓] escolher · [Esc] voltar</span>
        </div>
        <div class="cla-grade">
          <div class="cla-lista">${lista}</div>
          <div class="cla-ficha">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
              <div style="display:flex;flex-direction:column;gap:6px;">
                <span class="cla-nome" style="color:${livre ? "#ffd43b" : "#888"};">${esconde ? "???" : c.nome}</span>
                <span style="font-size:0.9rem;color:#bbb;">${esconde ? "Classe secreta" : (c.papel ?? "")}</span>
              </div>
              <span style="font-size:0.85rem;color:#ffd43b;white-space:nowrap;">Dificuldade ${"★".repeat(dif)}${"☆".repeat(Math.max(0, 3 - dif))}</span>
            </div>
            ${livre ? `<p class="cla-desc">${c.descricao}</p>` : `<div class="cla-req"><span class="tl-rotulo" style="color:#ff8787;">Para liberar</span><span>${requisito}</span></div>`}
            ${esconde ? "" : `<div style="display:flex;gap:8px;flex-wrap:wrap;">${(c.tags ?? []).map(t => `<span class="cla-tag">${t}</span>`).join("")}</div>`}
            <div style="display:flex;flex-direction:column;gap:9px;">
              <span class="tl-rotulo">Atributos iniciais</span>
              ${atributos}
            </div>
            ${passivas.length ? `<div style="display:flex;flex-direction:column;gap:4px;"><span class="tl-rotulo">Passiva</span>${passivas.map(p => `<span style="font-size:0.85rem;color:#e67700;">[${p.nome}] <span style="color:#bbb;">${p.descricao}</span></span>`).join("")}</div>` : ""}
            <div class="cla-rodape">
              <span>Arma inicial: <span style="color:#fff;">${esconde ? "???" : `${c.armaInicial}${arma ? ` <span style="color:#888;">(${arma.damage} dano · FOR ${arma.scaling.strength} / DES ${arma.scaling.dexterity} / INT ${arma.scaling.intelligence})</span>` : ""}`}</span></span>
              <span style="color:${livre ? "#69db7c" : "#ff8787"};">${livre ? "Liberada" : "Bloqueada"}</span>
            </div>
          </div>
        </div>
        <div style="text-align:center;"><button class="btn-lobby tl-voltar" id="btn-classes-voltar">Voltar</button></div>
      </div>`;

    const selecionar = (i: number) => {
      if (i < 0 || i >= classes.length || i === classeSelIdx) return;
      classeSelIdx = i; playSfx("hover"); render();
    };
    document.querySelectorAll<HTMLElement>("[data-classe-idx]").forEach(el => { el.onclick = () => selecionar(Number(el.dataset.classeIdx)); });
    document.getElementById("btn-classes-voltar")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
    window.onkeydown = (e) => {
      if (estadoAtual !== "CLASSES") return;
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") { e.preventDefault(); selecionar(classeSelIdx + 1); return; }
      if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") { e.preventDefault(); selecionar(classeSelIdx - 1); return; }
      if (e.key === "Escape") { estadoAtual = "LOBBY"; render(); }
    };
    return;
  }

  if (estadoAtual === "LOJA") {
    const save = lerSave();
    const loadout = lerLoadout();
    const classesDisp = getClassesDisponiveis(save).map(c => c.nome);
    const armadurasBasicasLoja = ["Robes Rasgados", "Vestes de Couro"];
    const acessoriosBasicosLoja = ["Sem Acessório", "Amuleto da Vitalidade", "Anel da Força", "Anel da Sorte"];
    const raridadesAlta = ["EPICA", "LENDARIA", "UNICA"];
    const fmtG = (n: number) => `${n.toLocaleString("pt-BR")}G`;
    const sinal = (n: number) => `${n >= 0 ? "+" : ""}${n}`;
    const escala = (a: IWeapons) => `${a.scaling.strength}${a.scaling.dexterity}${a.scaling.intelligence}`;
    const bonusAcc = (acc: IAcessorio) => acc.bonusStats
      ? Object.entries(acc.bonusStats).map(([k, v]) => `+${v} ${({ strength: "FOR", dexterity: "DES", intelligence: "INT", luck: "SOR", defense: "DEF" } as Record<string, string>)[k] ?? k}`).join(" ")
      : (acc.passiva?.nome ?? "—");
    const passivaTxt = (p?: EquipmentPassive) => p ? ` <span style="color:#e67700;">[${p.nome}] ${p.descricao}</span>` : "";

    const armaRef = listaArmas[loadout.arma];
    const armaduraRef = listaArmaduras[loadout.armadura];

    const venderItem = (tipo: "arma" | "armadura" | "acessorio", nome: string, raridade: string) => {
      const preco = PRECO_REVENDA[raridade] ?? 100;
      if (raridadesAlta.includes(raridade)) {
        itemParaConfirmarVenda = { tipo, nome, raridade, preco };
        estadoAtual = "CONFIRMAR_VENDA";
      } else {
        removerItemExtra(nome);
        adicionarGold(preco);
      }
      render();
    };
    const comprarItem = (preco: number, adicionar: () => void, nome: string) => {
      if (!gastarGold(preco)) { alert("Ouro insuficiente!"); return; }
      adicionar();
      registrarItemVisto(nome);
      render();
    };

    // Monta as linhas de cada categoria para a aba atual
    const linhasPorCategoria: Record<CategoriaLoja, LinhaLoja[]> = { ARMAS: [], ARMADURAS: [], ACESSORIOS: [], CONSUMIVEIS: [] };

    if (lojaAba === "comprar") {
      const andarMaxGeral = Math.max(0, ...Object.values(save.andarMaxPorExpedicao ?? {}));
      const concluidas = save.expedicoesConcluidas ?? [];
      const trancar = (l: LinhaLoja): LinhaLoja => {
        const b = l.possui ? null : bloqueioLoja(l.raridade as Raridade, andarMaxGeral, concluidas);
        if (!b) return l;
        return { ...l, acao: undefined, bloqueio: b, detalhe: `${l.detalhe} <span style="color:#ff922b;">· 🔒 ${b}.</span>` };
      };
      Object.values(listaArmas).filter(a => {
        if (a.price <= 0) return false;
        if (a.name === "Trompete do Bardo" && !classesDisp.includes("Bardo")) return false;
        if (a.name === "Tomo Antigo" && !classesDisp.includes("Necromante")) return false;
        return true;
      }).forEach(a => {
        const delta = a.damage - (armaRef?.damage ?? 0);
        const possui = save.armasExtras.includes(a.name);
        linhasPorCategoria.ARMAS.push(trancar({
          nome: a.name, raridade: a.raridade, atributo: `${a.damage} dano · ${escala(a)}${textoRequisito(a) ? ` · ${textoRequisito(a)}` : ""}`,
          delta: `${sinal(delta)} dano`, deltaCor: delta > 0 ? "#a9e34b" : delta < 0 ? "#ff8787" : "#888",
          preco: a.price, possui,
          detalhe: `${a.description} <span style="color:#888;">· Dano base ${a.damage} · FOR ${a.scaling.strength} / DES ${a.scaling.dexterity} / INT ${a.scaling.intelligence}${a.scaling.luck ? ` / SOR ${a.scaling.luck}` : ""} · ${sinal(delta)} vs. ${loadout.arma}</span>`,
          acao: possui ? undefined : () => comprarItem(a.price, () => adicionarArmaExtra(a.name), a.name),
        }));
      });
      Object.values(listaArmaduras).filter(a => a.price > 0 && !armadurasBasicasLoja.includes(a.name)).forEach(a => {
        const dv = a.bonusVida - (armaduraRef?.bonusVida ?? 0);
        const possui = save.armadurasExtras.includes(a.name);
        linhasPorCategoria.ARMADURAS.push(trancar({
          nome: a.name, raridade: a.raridade, atributo: `+${a.bonusVida} HP +${a.bonusDefesa} DEF`,
          delta: `${sinal(dv)} HP`, deltaCor: dv > 0 ? "#a9e34b" : dv < 0 ? "#ff8787" : "#888",
          preco: a.price, possui,
          detalhe: `${a.description}${passivaTxt(a.passiva)} <span style="color:#888;">· vs. ${loadout.armadura}</span>`,
          acao: possui ? undefined : () => comprarItem(a.price, () => adicionarArmaduraExtra(a.name), a.name),
        }));
      });
      Object.values(listaAcessorios).filter(a => a.price > 0 && !acessoriosBasicosLoja.includes(a.name)).forEach(a => {
        const possui = save.acessoriosExtras.includes(a.name);
        linhasPorCategoria.ACESSORIOS.push(trancar({
          nome: a.name, raridade: a.raridade, atributo: bonusAcc(a), delta: "acessório", deltaCor: "#888",
          preco: a.price, possui,
          detalhe: `${a.description}${passivaTxt(a.passiva)}`,
          acao: possui ? undefined : () => comprarItem(a.price, () => adicionarAcessorioExtra(a.name), a.name),
        }));
      });
      Object.values(listaConsumiveis).filter(c => c.price > 0).forEach(c => {
        const qtd = save.consumiveisExtras.filter(n => n === c.name).length;
        linhasPorCategoria.CONSUMIVEIS.push({
          nome: c.name, raridade: "COMUM", atributo: c.description.length > 22 ? c.description.slice(0, 21) + "…" : c.description,
          delta: `estoque ${qtd}x`, deltaCor: qtd > 0 ? "#a9e34b" : "#888", preco: c.price, possui: false,
          detalhe: c.description,
          acao: () => comprarItem(c.price, () => adicionarConsumivelExtra(c.name), c.name),
        });
      });
    } else {
      save.armasExtras.map(n => listaArmas[n]).filter((a): a is IWeapons => !!a).forEach(a => {
        const venda = PRECO_REVENDA[a.raridade] ?? 50;
        linhasPorCategoria.ARMAS.push({
          nome: a.name, raridade: a.raridade, atributo: `${a.damage} dano · ${escala(a)}${textoRequisito(a) ? ` · ${textoRequisito(a)}` : ""}`,
          delta: a.name === loadout.arma ? "no loadout" : "—", deltaCor: a.name === loadout.arma ? "#fcc419" : "#666",
          preco: venda, possui: false, venda: true, detalhe: a.description,
          acao: () => venderItem("arma", a.name, a.raridade),
        });
      });
      save.armadurasExtras.map(n => listaArmaduras[n]).filter((a): a is IArmadura => !!a).forEach(a => {
        linhasPorCategoria.ARMADURAS.push({
          nome: a.name, raridade: a.raridade, atributo: `+${a.bonusVida} HP +${a.bonusDefesa} DEF`,
          delta: a.name === loadout.armadura ? "no loadout" : "—", deltaCor: a.name === loadout.armadura ? "#fcc419" : "#666",
          preco: PRECO_REVENDA[a.raridade] ?? 100, possui: false, venda: true, detalhe: `${a.description}${passivaTxt(a.passiva)}`,
          acao: () => venderItem("armadura", a.name, a.raridade),
        });
      });
      save.acessoriosExtras.map(n => listaAcessorios[n]).filter((a): a is IAcessorio => !!a).forEach(a => {
        linhasPorCategoria.ACESSORIOS.push({
          nome: a.name, raridade: a.raridade, atributo: bonusAcc(a), delta: "—", deltaCor: "#666",
          preco: PRECO_REVENDA[a.raridade] ?? 100, possui: false, venda: true, detalhe: `${a.description}${passivaTxt(a.passiva)}`,
          acao: () => venderItem("acessorio", a.name, a.raridade),
        });
      });
      [...new Set(save.consumiveisExtras)].forEach(nome => {
        const c = listaConsumiveis[nome];
        const qtd = save.consumiveisExtras.filter(n => n === nome).length;
        const venda = c ? Math.floor(c.price * 0.5) : 20;
        linhasPorCategoria.CONSUMIVEIS.push({
          nome, raridade: "COMUM", atributo: c ? (c.description.length > 22 ? c.description.slice(0, 21) + "…" : c.description) : "—",
          delta: `estoque ${qtd}x`, deltaCor: "#888", preco: venda, possui: false, venda: true, detalhe: `${c?.description ?? ""} <span style="color:#888;">· vende 1 unidade por vez</span>`,
          acao: () => { if (removerConsumivelExtra(nome)) adicionarGold(venda); render(); },
        });
      });
    }

    const categorias: CategoriaLoja[] = ["ARMAS", "ARMADURAS", "ACESSORIOS", "CONSUMIVEIS"];
    const raridadesOrdem: Raridade[] = ["COMUM", "RARA", "EPICA", "LENDARIA", "UNICA"];
    const todas = linhasPorCategoria[lojaCategoria];
    if (lojaRaridade !== "TODAS" && !todas.some(l => l.raridade === lojaRaridade)) lojaRaridade = "TODAS";
    const linhas = todas.filter(l => lojaRaridade === "TODAS" || l.raridade === lojaRaridade);
    lojaSelIdx = Math.max(0, Math.min(lojaSelIdx, linhas.length - 1));
    const sel = linhas[lojaSelIdx];

    let arvoreHTML = "";
    categorias.forEach((cat, ci) => {
      const aberta = cat === lojaCategoria;
      const lista = linhasPorCategoria[cat];
      arvoreHTML += `<button class="loja-no ${aberta && lojaRaridade === "TODAS" ? "ativo" : ""}" data-cat="${cat}"><span>${aberta ? "▾" : "▸"} [${ci + 1}] ${NOME_CATEGORIA_LOJA[cat]}</span><span class="qtd">${lista.length}</span></button>`;
      if (!aberta) return;
      raridadesOrdem.forEach(r => {
        const n = lista.filter(l => l.raridade === r).length;
        if (!n) return;
        arvoreHTML += `<button class="loja-no sub ${lojaRaridade === r ? "ativo" : ""}" data-rar="${r}" style="color:${COR_RARIDADE[r]};"><span>${ROTULO_RARIDADE[r]}</span><span class="qtd">${n}</span></button>`;
      });
    });

    const linhasHTML = linhas.length === 0
      ? `<div style="color:#888; padding:16px 10px;">${lojaAba === "comprar" ? "Nada à venda nesta prateleira." : "Nenhum item desta categoria no seu estoque."}</div>`
      : linhas.map((l, i) => {
        const precoTxt = l.possui ? "POSSUI" : l.bloqueio ? "🔒" : l.venda ? `+${fmtG(l.preco)}` : fmtG(l.preco);
        const precoCor = l.possui || l.bloqueio ? "#666" : l.venda ? "#a9e34b" : (l.preco > save.gold ? "#ff6b6b" : "#ffd700");
        return `<button class="loja-row ${i === lojaSelIdx ? "sel" : ""} ${l.possui || l.bloqueio ? "possui" : ""}" data-idx="${i}">
          <span>${i === lojaSelIdx ? "▶" : ""}</span>
          <span class="nome">${l.nome}</span>
          <span style="color:${COR_RARIDADE[l.raridade] ?? "#aaa"};">${ROTULO_RARIDADE[l.raridade] ?? l.raridade}</span>
          <span>${l.atributo}</span>
          <span style="color:${l.deltaCor};">${l.delta}</span>
          <span class="preco" style="color:${precoCor};">${precoTxt}</span>
        </button>`;
      }).join("");

    let detalheHTML = "";
    if (sel) {
      const podeAgir = !!sel.acao && (sel.venda || sel.preco <= save.gold);
      const rotuloBotao = sel.possui ? "Já possui" : sel.bloqueio ? "Bloqueada" : sel.venda ? "[Enter] Vender" : "[Enter] Comprar";
      const resumoOuro = sel.venda ? `fica com ${fmtG(save.gold + sel.preco)}` : sel.possui ? "" : `sobra ${fmtG(Math.max(0, save.gold - sel.preco))}`;
      detalheHTML = `
        <div class="loja-detalhe">
          <div style="flex:1; min-width:0;">
            <div style="font-size:0.75rem; color:#888; letter-spacing:2px;">SELECIONADO</div>
            <div style="font-size:1.25rem; margin-top:2px;">${sel.nome} <span style="font-size:0.85rem; color:${COR_RARIDADE[sel.raridade] ?? "#aaa"};">${ROTULO_RARIDADE[sel.raridade] ?? ""}</span></div>
            <div style="font-size:0.85rem; color:#bbb; margin-top:4px;">${sel.detalhe}</div>
          </div>
          <div style="text-align:right; white-space:nowrap;">
            <div style="font-size:1.2rem; color:${sel.venda ? "#a9e34b" : "#ffd700"};">${sel.possui ? "—" : (sel.venda ? "+" : "") + fmtG(sel.preco)}</div>
            <div style="font-size:0.75rem; color:#888;">${resumoOuro}</div>
          </div>
          <button class="loja-btn-acao ${sel.venda ? "venda" : ""}" id="btn-loja-acao" ${podeAgir ? "" : "disabled"}>${rotuloBotao}</button>
        </div>`;
    }

    app.innerHTML = `
      <div class="loja-term">
        <div class="loja-head">
          <h2>&gt; ESTOQUE_DO_MERCADOR</h2>
          <div class="loja-head-info">
            <button class="loja-aba ${lojaAba === "comprar" ? "ativa" : ""}" id="btn-aba-comprar">[C] Comprar</button>
            <button class="loja-aba venda ${lojaAba === "vender" ? "ativa" : ""}" id="btn-aba-vender">[V] Vender</button>
            <span>Ouro <span style="color:#ffd700;">${fmtG(save.gold)}</span></span>
          </div>
        </div>
        <div class="loja-body">
          <nav class="loja-arvore">${arvoreHTML}</nav>
          <div class="loja-main">
            <div class="loja-cols"><span></span><span>ITEM</span><span>RARIDADE</span><span>ATRIBUTO</span><span>${lojaAba === "comprar" ? "VS. LOADOUT" : "SITUAÇÃO"}</span><span style="text-align:right;">${lojaAba === "comprar" ? "PREÇO" : "VENDA"}</span></div>
            <div class="loja-rows" id="loja-rows">${linhasHTML}</div>
            ${detalheHTML}
          </div>
        </div>
        <div class="loja-hint">
          <span>[1–4] categoria · [↑↓] mover · [←→] trocar categoria · [Enter] ${lojaAba === "comprar" ? "comprar" : "vender"} · [Esc] voltar</span>
          <button class="btn-action" id="btn-loja-voltar">Voltar</button>
        </div>
      </div>`;

    const irPara = (cat: CategoriaLoja) => { lojaCategoria = cat; lojaRaridade = "TODAS"; lojaSelIdx = 0; render(); };
    const sairDaLoja = () => { lojaAba = "comprar"; estadoAtual = "LOBBY"; render(); };

    document.getElementById("btn-aba-comprar")!.onclick = () => { lojaAba = "comprar"; lojaSelIdx = 0; render(); };
    document.getElementById("btn-aba-vender")!.onclick = () => { lojaAba = "vender"; lojaSelIdx = 0; render(); };
    document.getElementById("btn-loja-voltar")!.onclick = sairDaLoja;
    app.querySelectorAll<HTMLButtonElement>(".loja-no").forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.cat) irPara(btn.dataset.cat as CategoriaLoja);
        else if (btn.dataset.rar) { lojaRaridade = btn.dataset.rar as Raridade; lojaSelIdx = 0; render(); }
      };
    });
    app.querySelectorAll<HTMLButtonElement>(".loja-row").forEach(btn => {
      const idx = Number(btn.dataset.idx);
      btn.onclick = () => { lojaSelIdx = idx; render(); };
      btn.ondblclick = () => linhas[idx]?.acao?.();
    });
    const btnAcao = document.getElementById("btn-loja-acao");
    if (btnAcao && sel?.acao) btnAcao.onclick = sel.acao;
    document.querySelector("#loja-rows .loja-row.sel")?.scrollIntoView({ block: "nearest" });

    window.onkeydown = (e) => {
      if (estadoAtual !== "LOJA") return;
      const ci = categorias.indexOf(lojaCategoria);
      if (e.key === "ArrowDown") { e.preventDefault(); lojaSelIdx = Math.min(linhas.length - 1, lojaSelIdx + 1); render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); lojaSelIdx = Math.max(0, lojaSelIdx - 1); render(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); irPara(categorias[(ci + 1) % categorias.length]!); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); irPara(categorias[(ci + categorias.length - 1) % categorias.length]!); }
      else if (e.key >= "1" && e.key <= "4") irPara(categorias[Number(e.key) - 1]!);
      else if (e.key === "Enter") { e.preventDefault(); if (sel?.acao && (sel.venda || sel.preco <= save.gold)) sel.acao(); }
      else if (e.key.toLowerCase() === "c" && lojaAba !== "comprar") { lojaAba = "comprar"; lojaSelIdx = 0; render(); }
      else if (e.key.toLowerCase() === "v" && lojaAba !== "vender") { lojaAba = "vender"; lojaSelIdx = 0; render(); }
      else if (e.key === "Escape") sairDaLoja();
    };
    return;
  }

  if (estadoAtual === "CONFIRMAR_VENDA" && itemParaConfirmarVenda) {
    const item = itemParaConfirmarVenda;
    const corRaridade = item.raridade === "UNICA" ? "#f06595" : item.raridade === "LENDARIA" ? "#fcc419" : "#cc5de8";
    app.innerHTML = `
      <div class="hud-container" style="text-align: center; max-width: 400px; margin: 0 auto;">
        <h2 style="color: ${corRaridade};">⚠️ Confirmar Venda</h2>
        <p>Tem certeza que quer vender</p>
        <p><strong style="color: ${corRaridade}; font-size: 1.3rem;">${item.nome}</strong></p>
        <p style="color: #aaa;">(${item.raridade}) por <strong style="color: var(--accent-color);">${item.preco}G</strong>?</p>
        <div style="display:flex; gap:10px; justify-content: center; margin-top: 20px;">
          <button class="btn-action" id="btn-confirmar-venda" style="border-color: #c92a2a; color: #ff6b6b;">Vender</button>
          <button class="btn-action" id="btn-cancelar-venda">Cancelar</button>
        </div>
      </div>
    `;
    document.getElementById("btn-confirmar-venda")!.onclick = () => {
      if (item.tipo === "consumivel") {
        removerConsumivelExtra(item.nome);
      } else {
        removerItemExtra(item.nome);
      }
      adicionarGold(item.preco);
      itemParaConfirmarVenda = null;
      estadoAtual = vendaVoltarPara;
      vendaVoltarPara = "LOJA";
      render();
    };
    document.getElementById("btn-cancelar-venda")!.onclick = () => {
      itemParaConfirmarVenda = null;
      estadoAtual = vendaVoltarPara;
      vendaVoltarPara = "LOJA";
      render();
    };
    return;
  }

  if (estadoAtual === "SOBRE") {
    app.innerHTML = `
      <div class="hud-container" style="text-align: left; max-width: 650px; margin: 0 auto; color: #ddd; font-family: 'Geist Pixel', monospace; font-size: 1.05rem; line-height: 1.55;">
        <h2 class="hud-title" style="text-align: center; font-size: 2rem;">Sobre o RogueText</h2>
        
        <p><strong>RogueText</strong> é um RPG Roguelite de Extração em turnos com defesa ativa (Parry) e leitura tática de salas.</p>
        
        <h3 style="color: var(--accent-color); margin-top: 20px;">Regras da Expedição</h3>
        <ul>
          <li><strong>Estrutura dos Andares:</strong> Cada andar possui 7 salas — escolhas de portas nas Salas 1 a 5 (Combates, Elites, Fogueiras, Altares, Baús e Portais), antessala na Sala 6 e o <strong>Boss na Sala 7</strong>.</li>
          <li><strong>Combate & Parry:</strong> Ataque, use Habilidades (evoluíveis até v3 a cada 4 níveis) e pressione <kbd>Espaço</kbd> no momento certo para aparar ataques inimigos.</li>
          <li><strong>Extração Hardcore:</strong> Portais de Extração surgem raramente entre salas e sempre após derrotar o Boss de um andar. Extrair salva <strong>100%</strong> do Ouro, Materiais, Armas e Poções conquistados na run!</li>
          <li><strong>Penalidade de Morte:</strong> Se cair em combate, você perde os equipamentos e poções que <strong>trouxe no Loadout</strong> (exceto itens básicos e o item do Espaço Seguro até o Andar 6), perde 100% das armas/poções achadas na run, e resgata apenas <strong>50% do Ouro e 50% dos Materiais</strong> coletados. Tudo que você deixou guardado na Mochila do Lobby permanece 100% seguro!</li>
          <li><strong>Diário do Explorador:</strong> Consulte criaturas, drops e pistas para deduzir o que aguarda atrás de cada descrição de sala.</li>
        </ul>

        <h3 style="color: var(--accent-color); margin-top: 20px;">Créditos de Áudio</h3>
        <ul class="creditos-lista">
          <li><strong>Música:</strong> 8-Bit Fantasy and Adventure Music Pack, por xDeviruchi</li>
          <li><strong>Efeitos sonoros:</strong>
            <ul>
              <li><a href="https://heltonyan.itch.io/pixelcombat" target="_blank" rel="noopener noreferrer">Helton Yan's Pixel Combat</a></li>
              <li><a href="https://tommusic.itch.io/free-fantasy-200-sfx-pack" target="_blank" rel="noopener noreferrer">Free Fantasy 200 SFX Pack</a></li>
              <li><a href="https://ci.itch.io/400-sounds-pack" target="_blank" rel="noopener noreferrer">400+ Sounds Pack</a></li>
            </ul>
          </li>
        </ul>
        
        <div style="text-align: center; margin-top: 30px;">
          <button class="btn-lobby" id="btn-voltar-lobby">Voltar ao Lobby</button>
        </div>
      </div>
    `;
    document.getElementById("btn-voltar-lobby")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
    return;
  }

  if (estadoAtual === "MOCHILA") {
    const save = lerSave();
    const drops = lerDrops();
    const loadout = lerLoadout();
    const SIGLA: Record<string, string> = { strength: "FOR", dexterity: "DES", intelligence: "INT", luck: "SOR", defense: "DEF" };
    const NOME_RAR: Record<string, string> = { COMUM: "Comum", RARA: "Rara", EPICA: "Épica", LENDARIA: "Lendária", UNICA: "Única", MITICA: "Mítica" };
    const ALTAS = ["EPICA", "LENDARIA", "UNICA"];

    interface ItemMochila {
      nome: string; rar: string; sub: string; corpo: string; qtd?: number | undefined;
      local?: string | undefined; venda?: { tipo: "arma" | "armadura" | "acessorio" | "consumivel"; preco: number } | undefined;
      equipar?: (() => void) | undefined;
    }
    const passivaHtml = (p?: EquipmentPassive) => p ? `<div class="moc-bloco"><span class="tl-rotulo">Passiva</span><span style="color:#e67700;">[${p.nome}] <span style="color:#ccc;">${p.descricao}</span></span></div>` : "";
    const localDe = (nome: string, emUso: boolean) => {
      const partes: string[] = [];
      if (emUso) partes.push("No loadout");
      if (loadout.itemSeguro === nome) partes.push("Espaço Seguro");
      return partes.join(" · ") || undefined;
    };

    const grausMoc = save.graus ?? {};
    const armas: ItemMochila[] = [...new Set(["Espada Quebrada", ...save.armasExtras])].map(n => listaArmas[n]).filter((a): a is IWeapons => !!a).map(a => {
      const ref = save.refinos?.[a.name] ?? 0;
      const grau = grausMoc[a.name] ?? 0;
      const dano = Math.round(a.damage * multiplicadorRefino(ref) * multiplicadorGrauArma(grau));
      const esc = (["strength", "dexterity", "intelligence", "luck"] as const).filter(k => a.scaling[k]).map(k => `<span class="moc-esc"><b>${a.scaling[k]}</b> ${SIGLA[k]}</span>`).join("");
      const extra = save.armasExtras.includes(a.name);
      return {
        nome: nomeComRefino(a.name, ref, grau), rar: a.raridade, sub: `${dano} dano`,
        local: localDe(a.name, loadout.arma === a.name),
        venda: extra ? { tipo: "arma" as const, preco: PRECO_REVENDA[a.raridade] ?? 50 } : undefined,
        equipar: loadout.arma === a.name ? undefined : () => salvarLoadout({ ...loadout, arma: a.name }),
        corpo: `
          <div class="moc-stats">
            <div><span class="tl-rotulo">Dano</span><b>${dano}</b>${ref || grau ? `<small>base ${a.damage}${ref ? ` · refino +${ref}` : ""}${grau ? ` · Grau ${romanoGrau(grau)}` : ""}</small>` : ""}</div>
            <div><span class="tl-rotulo">Nível</span><b>${a.levelRequired}</b></div>
            <div><span class="tl-rotulo">Requisito</span><b style="font-size:1rem;">${textoRequisito(a).replace("Requer ", "") || "—"}</b></div>
          </div>
          <div class="moc-bloco"><span class="tl-rotulo">Escala</span><div style="display:flex;gap:8px;flex-wrap:wrap;">${esc}</div></div>
          ${a.habilidade ? `<div class="moc-bloco"><span class="tl-rotulo">Habilidade</span><span style="color:#74c0fc;">${a.habilidade.nome} <span style="color:#ccc;">${a.habilidade.descricao}</span></span></div>` : ""}
          ${a.exclusivaDe ? `<span style="font-size:0.8rem;color:#ffd43b;">Exclusiva de expedição</span>` : ""}`,
      };
    });
    const armaduras: ItemMochila[] = [...new Set(["Robes Rasgados", "Vestes de Couro", ...save.armadurasExtras])].map(n => listaArmaduras[n]).filter((a): a is IArmadura => !!a).map(a => comGrauArmadura(a, grausMoc[a.name] ?? 0)).map(a => ({
      nome: `${a.name}${marcaGrau(grausMoc[a.name] ?? 0)}`, rar: a.raridade, sub: `+${a.bonusVida} HP · +${a.bonusDefesa} DEF`,
      local: localDe(a.name, loadout.armadura === a.name),
      venda: save.armadurasExtras.includes(a.name) ? { tipo: "armadura" as const, preco: PRECO_REVENDA[a.raridade] ?? 100 } : undefined,
      equipar: loadout.armadura === a.name ? undefined : () => salvarLoadout({ ...loadout, armadura: a.name }),
      corpo: `<div class="moc-stats"><div><span class="tl-rotulo">Vida</span><b>+${a.bonusVida}</b></div><div><span class="tl-rotulo">Defesa</span><b>+${a.bonusDefesa}</b></div></div>${passivaHtml(a.passiva)}`,
    }));
    const acessorios: ItemMochila[] = [...new Set(["Amuleto da Vitalidade", "Anel da Força", "Anel da Sorte", ...save.acessoriosExtras])].map(n => listaAcessorios[n]).filter((a): a is IAcessorio => !!a).map(a => comGrauAcessorio(a, grausMoc[a.name] ?? 0)).map(a => {
      const bonus = a.bonusStats ? Object.entries(a.bonusStats).map(([k, v]) => `+${v} ${SIGLA[k] ?? k}`).join(" · ") : "";
      return {
        nome: `${a.name}${marcaGrau(grausMoc[a.name] ?? 0)}`, rar: a.raridade, sub: bonus || (a.passiva?.nome ?? "—"),
        local: localDe(a.name, loadout.acessorios.includes(a.name)),
        venda: save.acessoriosExtras.includes(a.name) ? { tipo: "acessorio" as const, preco: PRECO_REVENDA[a.raridade] ?? 100 } : undefined,
        corpo: `${bonus ? `<div class="moc-bloco"><span class="tl-rotulo">Bônus</span><span style="color:#a9e34b;">${bonus}</span></div>` : ""}${passivaHtml(a.passiva)}<span style="font-size:0.8rem;color:#888;">Acessórios são equipados na tela de Loadout, antes da expedição.</span>`,
      };
    });
    const consumiveis: ItemMochila[] = [...new Set(save.consumiveisExtras)].map(nome => {
      const c = listaConsumiveis[nome];
      const qtd = save.consumiveisExtras.filter(n => n === nome).length;
      return {
        nome, rar: "COMUM", sub: `estoque ${qtd}x`, qtd,
        venda: { tipo: "consumivel" as const, preco: c ? Math.floor(c.price * 0.5) : 20 },
        corpo: `<span style="font-size:0.8rem;color:#888;">Vende 1 unidade por vez.</span>`,
      };
    });
    const monstrosVistos = save.monstrosVistos || [];
    const materiais: ItemMochila[] = Object.keys(drops).sort().map(nome => {
      const info = getInfoMaterial(nome);
      const fontes = descreverFontesDoMaterial(nome, monstrosVistos);
      const essencia = ehEssenciaDeChefe(nome);
      return {
        nome, rar: essencia ? "LENDARIA" : (info?.tier ?? 1) >= 4 ? "EPICA" : (info?.tier ?? 1) >= 3 ? "RARA" : "COMUM",
        sub: `x${drops[nome]}${info ? ` · tier ${info.tier}` : ""}`, qtd: drops[nome],
        corpo: `${essencia ? `<span style="font-size:0.8rem;color:#ffd43b;">★ Essência de chefe final</span>` : ""}
          <div class="moc-bloco"><span class="tl-rotulo">Onde cai</span>${fontes.length ? fontes.map(f => `<span>${f.rotulo} <span style="color:#888;">· ${f.onde}</span></span>`).join("") : `<span style="color:#888;">—</span>`}</div>`,
      };
    });

    const ABAS: { id: AbaMochila; nome: string; itens: ItemMochila[]; desc: (n: string) => string }[] = [
      { id: "armas", nome: "Armas", itens: armas, desc: n => listaArmas[n.replace(/ \+\d+$/, "")]?.description ?? "" },
      { id: "armaduras", nome: "Armaduras", itens: armaduras, desc: n => listaArmaduras[n]?.description ?? "" },
      { id: "acessorios", nome: "Acessórios", itens: acessorios, desc: n => listaAcessorios[n]?.description ?? "" },
      { id: "consumiveis", nome: "Consumíveis", itens: consumiveis, desc: n => listaConsumiveis[n]?.description ?? "" },
      { id: "materiais", nome: "Materiais", itens: materiais, desc: n => getInfoMaterial(n)?.descricao ?? "" },
    ];
    const aba = ABAS.find(a => a.id === mochilaAba) ?? ABAS[0]!;
    if (mochilaSelIdx >= aba.itens.length) mochilaSelIdx = Math.max(0, aba.itens.length - 1);
    const sel = aba.itens[mochilaSelIdx];

    const abasHtml = ABAS.map((a, i) => `<button class="tl-btn${a.id === aba.id ? " ativo" : ""}" data-moc-aba="${a.id}">[${i + 1}] ${a.nome} <span style="color:#777;">${a.itens.length}</span></button>`).join("");
    const grade = aba.itens.length ? aba.itens.map((it, i) => {
      const cor = COR_RARIDADE[it.rar] ?? "#aaa";
      return `
        <button class="moc-cel${i === mochilaSelIdx ? " sel" : ""}" data-moc-idx="${i}" style="border-color:${i === mochilaSelIdx ? cor : cor + "55"};">
          <span class="moc-cel-faixa" style="background:${cor};"></span>
          <span class="moc-cel-nome" style="color:${cor};">${it.nome}</span>
          <span class="moc-cel-sub">${it.sub}</span>
          ${it.local ? `<span class="moc-cel-tag">${it.local}</span>` : ""}
        </button>`;
    }).join("") : `<p style="color:#666;grid-column:1/-1;">Nada aqui ainda.</p>`;

    let detalhe = `<div class="moc-detalhe"><span style="color:#666;">Selecione um item.</span></div>`;
    if (sel) {
      const cor = COR_RARIDADE[sel.rar] ?? "#aaa";
      const rotRar = aba.id === "materiais" ? "Material" : aba.id === "consumiveis" ? "Consumível" : (NOME_RAR[sel.rar] ?? sel.rar).toUpperCase();
      detalhe = `
        <div class="moc-detalhe" style="border-color:${cor};">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;">
            <span class="tl-rotulo" style="color:${cor};">${rotRar}</span>
            ${sel.local ? `<span style="font-size:0.75rem;color:#ffd43b;">${sel.local}</span>` : ""}
          </div>
          <span class="moc-nome" style="color:${cor};">${sel.nome}${sel.qtd && aba.id !== "materiais" ? ` <span style="color:#888;font-size:1rem;">x${sel.qtd}</span>` : ""}</span>
          <p class="moc-desc">${aba.desc(sel.nome)}</p>
          ${sel.corpo}
          <div class="moc-acoes">
            ${sel.equipar ? `<button class="tl-btn primario" id="btn-moc-equipar">[E] Equipar</button>` : ""}
            ${sel.venda ? `<button class="tl-btn" id="btn-moc-vender">[V] Vender · ${sel.venda.preco}G</button>` : ""}
          </div>
        </div>`;
    }

    app.innerHTML = `
      <div class="tl-tela">
        <div class="tl-cab">
          <h2 class="tl-titulo">Mochila</h2>
          <span class="tl-dica"><span style="color:#fcc419;">${save.gold.toLocaleString("pt-BR")}G</span> · [1-5] abas · [←↑↓→] itens · [Esc] voltar</span>
        </div>
        <div class="tl-abas">${abasHtml}</div>
        <div class="moc-grade">
          <div class="moc-celulas">${grade}</div>
          ${detalhe}
        </div>
        <div style="text-align:center;"><button class="btn-lobby tl-voltar" id="btn-voltar-mochila">Voltar ao Lobby</button></div>
      </div>`;

    const irAba = (id: AbaMochila) => { if (id !== mochilaAba) { mochilaAba = id; mochilaSelIdx = 0; render(); } };
    const selecionar = (i: number) => { if (i >= 0 && i < aba.itens.length && i !== mochilaSelIdx) { mochilaSelIdx = i; playSfx("hover"); render(); } };
    const equipar = () => { if (sel?.equipar) { sel.equipar(); playSfx("equipar"); render(); } };
    const vender = () => {
      if (!sel?.venda) return;
      const nomeBase = aba.id === "armas" ? sel.nome.replace(/ \+\d+$/, "") : sel.nome;
      if (sel.venda.tipo === "consumivel") {
        if (removerConsumivelExtra(nomeBase)) adicionarGold(sel.venda.preco);
      } else if (ALTAS.includes(sel.rar)) {
        itemParaConfirmarVenda = { tipo: sel.venda.tipo, nome: nomeBase, raridade: sel.rar, preco: sel.venda.preco };
        vendaVoltarPara = "MOCHILA";
        estadoAtual = "CONFIRMAR_VENDA";
      } else {
        removerItemExtra(nomeBase);
        adicionarGold(sel.venda.preco);
      }
      render();
    };
    document.querySelectorAll<HTMLElement>("[data-moc-aba]").forEach(el => { el.onclick = () => irAba(el.dataset.mocAba as AbaMochila); });
    document.querySelectorAll<HTMLElement>("[data-moc-idx]").forEach(el => { el.onclick = () => selecionar(Number(el.dataset.mocIdx)); });
    manterScroll(document.querySelector<HTMLElement>(".moc-celulas"), "mochila-" + aba.id, document.querySelector<HTMLElement>(".moc-cel.sel"), "y");
    const bEq = document.getElementById("btn-moc-equipar"); if (bEq) bEq.onclick = equipar;
    const bVe = document.getElementById("btn-moc-vender"); if (bVe) bVe.onclick = vender;
    document.getElementById("btn-voltar-mochila")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
    window.onkeydown = (e) => {
      if (estadoAtual !== "MOCHILA") return;
      const k = e.key.toLowerCase();
      const n = Number(k);
      if (n >= 1 && n <= ABAS.length) { irAba(ABAS[n - 1]!.id); return; }
      const gradeEl = document.querySelector<HTMLElement>(".moc-celulas");
      const cols = gradeEl ? Math.max(1, getComputedStyle(gradeEl).gridTemplateColumns.split(" ").length) : 3;
      const passo = k === "arrowright" ? 1 : k === "arrowleft" ? -1 : k === "arrowdown" ? cols : k === "arrowup" ? -cols : 0;
      if (passo) { e.preventDefault(); selecionar(mochilaSelIdx + passo); return; }
      if (k === "e") { equipar(); return; }
      if (k === "v") { vender(); return; }
      if (k === "escape") { estadoAtual = "LOBBY"; render(); }
    };
    return;
  }

  if (estadoAtual === "FERREIRO") {
    const drops = lerDrops();
    const save = lerSave();
    const refinos = lerRefinos();
    const loadout = lerLoadout();
    const monstrosVistos = save.monstrosVistos || [];
    const alvoAtualFerreiro = lerAlvoDeCaca();
    const SIGLA: Record<string, string> = { strength: "FOR", dexterity: "DES", intelligence: "INT", luck: "SOR", defense: "DEF" };
    const NOME_RAR: Record<string, string> = { COMUM: "Comum", RARA: "Rara", EPICA: "Épica", LENDARIA: "Lendária", UNICA: "Única", MITICA: "Mítica" };
    const TIPO_NOME = { arma: "Arma", armadura: "Armadura", acessorio: "Acessório" } as const;

    function tagExclusiva(exclusivaDe?: string): string {
      if (!exclusivaDe) return "";
      const exp = expeditions[exclusivaDe as keyof typeof expeditions];
      if (!exp) return "";
      return ` <small style="color:${exp.corTema}; border:1px solid ${exp.corTema}; padding:0 5px; margin-left:4px;">EXCLUSIVA: ${exp.nome}</small>`;
    }
    const sinal = (n: number) => `${n >= 0 ? "+" : ""}${n}`;
    const passivaTxt = (p?: EquipmentPassive) => p ? `<span style="color:#e67700;">[${p.nome}] <span style="color:#ccc;">${p.descricao}</span></span>` : "";

    interface ReceitaForja {
      tipo: "arma" | "armadura" | "acessorio"; nome: string; rar: string; descricao: string;
      receita: Record<string, number>; jaTem: boolean; exclusivaDe?: string | undefined;
      stats: string; comparar: string; adicionar: () => void;
    }
    const armaAtual = listaArmas[loadout.arma];
    const armaduraAtual = listaArmaduras[loadout.armadura];
    const receitas: ReceitaForja[] = [
      ...Object.values(listaArmas).filter(a => a.receita).map((a): ReceitaForja => ({
        tipo: "arma", nome: a.name, rar: a.raridade, descricao: a.description, receita: a.receita!,
        jaTem: save.armasExtras.includes(a.name), exclusivaDe: a.exclusivaDe,
        stats: `<b>${a.damage}</b> dano base · FOR ${a.scaling.strength} / DES ${a.scaling.dexterity} / INT ${a.scaling.intelligence}${a.scaling.luck ? ` / SOR ${a.scaling.luck}` : ""}${textoRequisito(a) ? `<br>${textoRequisito(a)}` : ""}`,
        comparar: armaAtual ? `${sinal(a.damage - armaAtual.damage)} de dano base sobre a sua ${armaAtual.name}` : "",
        adicionar: () => adicionarArmaExtra(a.name),
      })),
      ...Object.values(listaArmaduras).filter(a => a.receita).map((a): ReceitaForja => ({
        tipo: "armadura", nome: a.name, rar: a.raridade, descricao: a.description, receita: a.receita!,
        jaTem: save.armadurasExtras.includes(a.name), exclusivaDe: a.exclusivaDe,
        stats: `<b>+${a.bonusVida}</b> HP · <b>+${a.bonusDefesa}</b> DEF${a.passiva ? `<br>${passivaTxt(a.passiva)}` : ""}`,
        comparar: armaduraAtual ? `${sinal(a.bonusVida - armaduraAtual.bonusVida)} HP e ${sinal(a.bonusDefesa - armaduraAtual.bonusDefesa)} DEF sobre ${armaduraAtual.name}` : "",
        adicionar: () => adicionarArmaduraExtra(a.name),
      })),
      ...Object.values(listaAcessorios).filter(a => a.receita).map((a): ReceitaForja => ({
        tipo: "acessorio", nome: a.name, rar: a.raridade, descricao: a.description, receita: a.receita!,
        jaTem: save.acessoriosExtras.includes(a.name), exclusivaDe: a.exclusivaDe,
        stats: `${a.bonusStats ? Object.entries(a.bonusStats).map(([k, v]) => `<b>+${v}</b> ${SIGLA[k] ?? k}`).join(" · ") : ""}${a.passiva ? `<br>${passivaTxt(a.passiva)}` : ""}`,
        comparar: "",
        adicionar: () => adicionarAcessorioExtra(a.name),
      })),
    ];
    const pronta = (r: ReceitaForja) => !r.jaTem && Object.entries(r.receita).every(([m, q]) => (drops[m] ?? 0) >= q);
    const progresso = (r: ReceitaForja) => {
      const itens = Object.entries(r.receita);
      return { tem: itens.filter(([m, q]) => (drops[m] ?? 0) >= q).length, total: itens.length };
    };
    if (ferreiroReceitaIdx < 0 || ferreiroReceitaIdx >= receitas.length) ferreiroReceitaIdx = 0;

    // Itens de refino (calculados fora do if para reaproveitar nos handlers)
    const materiaisDeReceita = new Set<string>(receitas.flatMap(r => Object.keys(r.receita)));
    const mestreFerreiro = temMestreFerreiro(save);
    const armasPossuidas = [...new Set(["Espada Quebrada", ...save.armasExtras])]
      .map(n => listaArmas[n])
      .filter((a): a is IWeapons => a !== undefined);
    // Fase 5: Refino +6 a +10 (Pó Estelar) depois de concluir qualquer expedição no Arcano
    const tetoRefino = refinoAltoLiberado(save) ? MAX_REFINO_ALTO : MAX_REFINO;
    const poEstelarTem = drops[NOME_PO_ESTELAR] ?? 0;
    const planosRefino = armasPossuidas.map(arma => {
      const nivel = refinos[arma.name] ?? 0;
      const custo = custoRefino(arma.raridade, nivel, mestreFerreiro ? DESCONTO_REFINO : 0, NIVEL_MAX_DESCONTO_REFINO, tetoRefino);
      const materiais = custo ? selecionarMateriaisRefino(drops, custo, materiaisDeReceita) : null;
      const pode = !!custo && !!materiais && save.gold >= custo.ouro && poEstelarTem >= custo.poEstelar;
      return { arma, nivel, custo, materiais, pode };
    });

    // Itens que podem subir de Grau: armas, armaduras e acessórios possuídos
    const grausSalvos = save.graus ?? {};
    interface PlanoGrau {
      tipo: "arma" | "armadura" | "acessorio"; nome: string; rar: Raridade; descricao: string;
      noLoadout: boolean; grau: number; custo: ReturnType<typeof custoGrau>; temFrag: number; pode: boolean;
      statsEm: (g: number) => string;
    }
    const planoGrau = (tipo: PlanoGrau["tipo"], nome: string, rar: Raridade, descricao: string, noLoadout: boolean, statsEm: (g: number) => string): PlanoGrau => {
      const grau = grausSalvos[nome] ?? 0;
      const custo = custoGrau(rar, grau);
      const temFrag = custo ? (drops[custo.nomeFragmento] ?? 0) : 0;
      const pode = !!custo && temFrag >= custo.fragmentos && save.gold >= custo.ouro;
      return { tipo, nome, rar, descricao, noLoadout, grau, custo, temFrag, pode, statsEm };
    };
    const planosGrau: PlanoGrau[] = [
      ...armasPossuidas.map(a => planoGrau("arma", a.name, a.raridade, a.description, a.name === loadout.arma,
        g => `Dano base ${Math.floor(a.damage * Math.pow(MULT_GRAU_ARMA, g))}`)),
      ...[...new Set(["Robes Rasgados", "Vestes de Couro", ...save.armadurasExtras])].map(n => listaArmaduras[n]).filter((a): a is IArmadura => !!a)
        .map(a => planoGrau("armadura", a.name, a.raridade, a.description, a.name === loadout.armadura,
          g => { const x = comGrauArmadura(a, g); return `+${x.bonusVida} HP · +${x.bonusDefesa} DEF`; })),
      ...[...new Set(["Amuleto da Vitalidade", "Anel da Força", "Anel da Sorte", ...save.acessoriosExtras])].map(n => listaAcessorios[n]).filter((a): a is IAcessorio => !!a)
        .filter(a => a.bonusStats && Object.values(a.bonusStats).some(v => (v ?? 0) > 0))
        .map(a => planoGrau("acessorio", a.name, a.raridade, a.description, loadout.acessorios.includes(a.name),
          g => { const x = comGrauAcessorio(a, g); return Object.entries(x.bonusStats ?? {}).map(([k, v]) => `+${v} ${SIGLA[k] ?? k}`).join(" · "); })),
    ];

    let html = `
      <div class="tl-tela">
        <div class="tl-cab">
          <h2 class="tl-titulo">Ferreiro</h2>
          <span class="tl-dica"><span style="color:#fcc419;">${save.gold.toLocaleString("pt-BR")}G</span>${alvoAtualFerreiro ? ` · <span style="color:#ffd43b;">★ Alvo: ${alvoAtualFerreiro.nome}</span>` : ""}</span>
        </div>
        <div class="tl-abas">
          <button class="tl-btn${ferreiroAba === "forjar" ? " ativo" : ""}" id="btn-aba-forjar">[1] Forjar</button>
          <button class="tl-btn${ferreiroAba === "refinar" ? " ativo" : ""}" id="btn-aba-refinar">[2] Refinar armas</button>
          <button class="tl-btn${ferreiroAba === "grau" ? " ativo" : ""}" id="btn-aba-grau">[3] Elevar Grau</button>
          <button class="tl-btn${ferreiroAba === "runas" ? " ativo" : ""}" id="btn-aba-runas">[4] Runas</button>
          <button class="tl-btn" id="btn-ferreiro-diario" style="margin-left:auto;">[D] Diário de Caça</button>
        </div>
    `;

    const r = receitas[ferreiroReceitaIdx];
    if (ferreiroAba === "forjar" && r) {
      const cor = COR_RARIDADE[r.rar] ?? "#aaa";
      const ok = pronta(r);
      const prog = progresso(r);
      const fixada = alvoAtualFerreiro?.tipo === "RECEITA" && alvoAtualFerreiro.nome === r.nome;
      const slots = Object.entries(r.receita).map(([mat, q]) => {
        const tem = drops[mat] ?? 0;
        const cheio = tem >= q;
        const fontes = descreverFontesDoMaterial(mat, monstrosVistos);
        const fonte = fontes[0] ? `${fontes[0].rotulo} · ${fontes[0].onde}${fontes.length > 1 ? ` (+${fontes.length - 1})` : ""}` : "";
        return `
          <div class="fer-slot${cheio ? " cheio" : ""}">
            <div class="fer-slot-top"><span>${mat}${ehEssenciaDeChefe(mat) ? ` <span style="color:#ffd43b;">★</span>` : ""}</span><span style="color:${cheio ? "#69db7c" : "#ff8787"};">${tem}/${q}</span></div>
            <div class="tl-barra"><div style="width:${Math.min(100, Math.round(tem / q * 100))}%;background:${cheio ? "#69db7c" : "#ffd43b"};"></div></div>
            ${fonte ? `<span class="fer-slot-fonte">${fonte}</span>` : ""}
          </div>`;
      }).join("");
      const traco = ok ? "#ffd43b" : "#555";
      const carrossel = receitas.map((x, i) => {
        const c = COR_RARIDADE[x.rar] ?? "#aaa";
        const px = progresso(x);
        const estado = x.jaTem ? `<span style="color:#888;">Já possui</span>` : pronta(x) ? `<span style="color:#69db7c;">Pronta</span>` : `<span style="color:#aaa;">${px.tem}/${px.total} materiais</span>`;
        const alvo = alvoAtualFerreiro?.tipo === "RECEITA" && alvoAtualFerreiro.nome === x.nome;
        return `
          <button class="fer-card${i === ferreiroReceitaIdx ? " sel" : ""}${x.jaTem ? " feito" : ""}" data-receita-idx="${i}" style="${i === ferreiroReceitaIdx ? `border-color:${c};` : ""}">
            <span class="fer-card-faixa" style="background:${c};"></span>
            <span class="fer-card-tipo">${TIPO_NOME[x.tipo]}${alvo ? ` · <span style="color:#ffd43b;">★</span>` : ""}</span>
            <span class="fer-card-nome" style="color:${c};">${x.nome}</span>
            <span class="fer-card-estado">${estado}</span>
          </button>`;
      }).join("");

      html += `
        <div class="fer-bancada">
          <div class="fer-mats">
            <span class="tl-rotulo">Materiais na bigorna</span>
            ${slots}
          </div>
          <div class="fer-centro">
            <svg class="fer-bigorna" width="220" height="130" viewBox="0 0 220 130" aria-hidden="true">
              <path d="M18 22 H170 Q196 22 204 42 H150 V60 H128 L140 84 H164 V104 H56 V84 H80 L92 60 H62 V46 Q30 46 18 22 Z" fill="#111" stroke="${traco}" stroke-width="3" stroke-linejoin="round"></path>
              <rect x="40" y="104" width="140" height="10" fill="#111" stroke="${traco}" stroke-width="3"></rect>
              ${ok ? `<g fill="#ffd43b"><rect x="98" y="6" width="4" height="4"></rect><rect x="116" y="0" width="4" height="4"></rect><rect x="132" y="8" width="4" height="4"></rect></g>` : ""}
            </svg>
            <span style="font-size:0.85rem;color:${r.jaTem ? "#888" : ok ? "#69db7c" : "#aaa"};">${r.jaTem ? "Você já tem este item." : ok ? "Tudo pronto para forjar." : `${prog.tem} de ${prog.total} materiais completos`}</span>
            <button class="tl-btn primario fer-forjar" id="btn-forjar" ${ok ? "" : "disabled"}>${r.jaTem ? "Já possui" : "[F] Forjar"}</button>
            ${r.jaTem ? "" : `<button class="tl-btn${fixada ? " ativo" : ""}" id="btn-rastrear">[R] ${fixada ? "★ Alvo ativo" : "★ Rastrear materiais"}</button>`}
          </div>
          <div class="fer-resultado" style="border-color:${cor};">
            <span class="tl-rotulo" style="color:${cor};">${TIPO_NOME[r.tipo]} · ${(NOME_RAR[r.rar] ?? r.rar).toUpperCase()}</span>
            <span class="fer-nome" style="color:${cor};">${r.nome}</span>
            ${r.exclusivaDe ? `<div>${tagExclusiva(r.exclusivaDe)}</div>` : ""}
            <p class="moc-desc">${r.descricao}</p>
            <div class="fer-stats">${r.stats}</div>
            ${r.comparar ? `<span style="font-size:0.8rem;color:#aaa;border-top:1px dashed #333;padding-top:10px;">${r.comparar}</span>` : ""}
          </div>
        </div>
        <div class="fer-carrossel-wrap">
          <span class="tl-rotulo">Receitas · [←→] trocar · ★ = essência de chefe final</span>
          <div class="fer-carrossel" id="fer-carrossel">${carrossel}</div>
        </div>`;
    } else if (ferreiroAba === "refinar") {
      if (ferreiroRefinoIdx < 0 || ferreiroRefinoIdx >= planosRefino.length) {
        ferreiroRefinoIdx = Math.max(0, planosRefino.findIndex(p => p.arma.name === loadout.arma));
      }
      const plano = planosRefino[ferreiroRefinoIdx];
      if (plano) {
        const { arma, nivel, custo, materiais, pode } = plano;
        const cor = COR_RARIDADE[arma.raridade] ?? "#aaa";
        const danoNv = (n: number) => Math.floor(arma.damage * multiplicadorRefino(n));
        const multTxt = (n: number) => `×${multiplicadorRefino(n).toFixed(2).replace(".", ",")}`;
        const desconto = mestreFerreiro ? DESCONTO_REFINO : 0;
        const degraus = Array.from({ length: tetoRefino }, (_, k) => tetoRefino - k).map(n => {
          const feito = n <= nivel;
          const prox = n === nivel + 1;
          const c = custoRefino(arma.raridade, n - 1, desconto, NIVEL_MAX_DESCONTO_REFINO, tetoRefino);
          const custoTxt = feito ? "Feito" : c ? `${c.ouro}G · ${c.qtdMateriais}× tier ${c.tierMinimo}+${c.poEstelar ? ` · ${c.poEstelar}× Pó Estelar` : ""}` : "";
          const tag = prox ? `<span style="color:#69db7c;">PRÓXIMO</span>` : !feito && c?.comDesconto ? `<span style="color:#ffd43b;">−${Math.round(DESCONTO_REFINO * 100)}%</span>` : "";
          return `
            <div class="ref-degrau${feito ? " feito" : ""}${prox ? " prox" : ""}">
              <span class="ref-nivel">+${n}</span>
              <span class="ref-degrau-txt"><span>Dano ${danoNv(n)} · ${multTxt(n)}</span><small>${custoTxt}</small></span>
              <span class="ref-degrau-tag">${tag}</span>
            </div>`;
        }).join("");

        let centro: string;
        if (!custo) {
          centro = `<span class="fer-nome" style="color:#ffd43b;">+${nivel}</span>
            <span style="font-size:0.9rem;color:#ffd43b;">Refino máximo · dano ${danoNv(nivel)}</span>
            ${tetoRefino < MAX_REFINO_ALTO ? `<span style="font-size:0.8rem;color:#888;">Conclua uma expedição no Arcano para liberar o +6 a +${MAX_REFINO_ALTO}.</span>` : ""}`;
        } else {
          const temOuro = save.gold >= custo.ouro;
          const semDesconto = custo.comDesconto ? custoRefino(arma.raridade, nivel)?.ouro : undefined;
          const chipOuro = `<span class="ref-chip ${temOuro ? "ok" : "falta"}">${custo.ouro}G${semDesconto ? ` <s style="color:#888;">${semDesconto}G</s>` : ""}</span>`;
          const chipsMat = materiais
            ? Object.entries(materiais).map(([m, q]) => `<span class="ref-chip ok">${m} x${q}</span>`).join("")
            : `<span class="ref-chip falta">Faltam materiais: ${custo.qtdMateriais}× tier ${custo.tierMinimo}+</span>`;
          const chipPo = custo.poEstelar > 0
            ? `<span class="ref-chip ${poEstelarTem >= custo.poEstelar ? "ok" : "falta"}">✦ Pó Estelar ${poEstelarTem}/${custo.poEstelar}</span>` : "";
          centro = `<span class="fer-nome" style="color:#ffd43b;">+${nivel} → +${custo.nivelAlvo}</span>
            <span style="font-size:0.9rem;color:#69db7c;">Dano ${danoNv(nivel)} → ${danoNv(custo.nivelAlvo)} (+${danoNv(custo.nivelAlvo) - danoNv(nivel)})</span>
            <div class="ref-chips">${chipOuro}${chipsMat}${chipPo}</div>
            <button class="tl-btn primario fer-forjar" id="btn-refinar" ${pode ? "" : "disabled"}>[F] Refinar +${custo.nivelAlvo}</button>`;
        }
        const traco = pode ? "#ffd43b" : "#555";
        const local = arma.name === loadout.arma ? " · NO LOADOUT" : "";
        const carrossel = planosRefino.map((p, i) => {
          const c = COR_RARIDADE[p.arma.raridade] ?? "#aaa";
          const estado = !p.custo ? `<span style="color:#ffd43b;">Máximo</span>` : p.pode ? `<span style="color:#69db7c;">Pode refinar</span>`
            : !p.materiais ? `<span style="color:#ff8787;">Faltam materiais</span>` : poEstelarTem < p.custo.poEstelar ? `<span style="color:#ff8787;">Falta Pó Estelar</span>` : `<span style="color:#ff8787;">Falta Ouro</span>`;
          const pips = Array.from({ length: tetoRefino }, (_, k) => `<span style="${k < p.nivel ? `background:${k >= MAX_REFINO ? "#b197fc" : "#ffd43b"};` : ""}"></span>`).join("");
          return `
            <button class="fer-card${i === ferreiroRefinoIdx ? " sel" : ""}" data-refino-idx="${i}" style="${i === ferreiroRefinoIdx ? `border-color:${c};` : ""}">
              <span class="fer-card-faixa" style="background:${c};"></span>
              <span class="fer-card-tipo">${p.arma.name === loadout.arma ? "No loadout" : (NOME_RAR[p.arma.raridade] ?? p.arma.raridade)}</span>
              <span class="fer-card-nome" style="color:${c};">${p.arma.name}</span>
              <span class="ref-pips">${pips}</span>
              <span class="fer-card-estado">${estado}</span>
            </button>`;
        }).join("");

        html += `
          <div class="fer-bancada">
            <div class="fer-mats">
              <span class="tl-rotulo">Escada de refino</span>
              ${degraus}
            </div>
            <div class="fer-centro">
              <svg class="fer-bigorna" width="220" height="130" viewBox="0 0 220 130" aria-hidden="true">
                <path d="M18 22 H170 Q196 22 204 42 H150 V60 H128 L140 84 H164 V104 H56 V84 H80 L92 60 H62 V46 Q30 46 18 22 Z" fill="#111" stroke="${traco}" stroke-width="3" stroke-linejoin="round"></path>
                <rect x="40" y="104" width="140" height="10" fill="#111" stroke="${traco}" stroke-width="3"></rect>
                ${pode ? `<g fill="#ffd43b"><rect x="98" y="6" width="4" height="4"></rect><rect x="116" y="0" width="4" height="4"></rect><rect x="132" y="8" width="4" height="4"></rect></g>` : ""}
              </svg>
              ${centro}
            </div>
            <div class="fer-resultado" style="border-color:${cor};">
              <span class="tl-rotulo" style="color:${cor};">Arma · ${(NOME_RAR[arma.raridade] ?? arma.raridade).toUpperCase()}${local}</span>
              <span class="fer-nome" style="color:${cor};">${nomeComRefino(arma.name, nivel, grausSalvos[arma.name] ?? 0)}</span>
              ${arma.exclusivaDe ? `<div>${tagExclusiva(arma.exclusivaDe)}</div>` : ""}
              <p class="moc-desc">${arma.description}</p>
              <div class="fer-stats"><b>${arma.damage}</b> dano base · FOR ${arma.scaling.strength} / DES ${arma.scaling.dexterity} / INT ${arma.scaling.intelligence}${arma.scaling.luck ? ` / SOR ${arma.scaling.luck}` : ""}</div>
              <span style="font-size:0.8rem;color:#aaa;border-top:1px dashed #333;padding-top:10px;line-height:1.5;">Cada refino dá +${Math.round(BONUS_POR_REFINO * 100)}% de dano${tetoRefino > MAX_REFINO ? ` (do +6 ao +${MAX_REFINO_ALTO}: +${Math.round(BONUS_POR_REFINO_ALTO * 100)}% e Pó Estelar)` : ""}. Usa primeiro materiais que não servem em receitas; essências de chefe nunca são gastas.${mestreFerreiro ? `<br><span style="color:#ffd43b;">Mestre Ferreiro: −${Math.round(DESCONTO_REFINO * 100)}% até +${NIVEL_MAX_DESCONTO_REFINO}.</span>` : ""}</span>
              <span style="font-size:0.8rem;color:#ff8787;margin-top:auto;">Se a arma for perdida na morte, o refino vai junto.</span>
            </div>
          </div>
          <div class="fer-carrossel-wrap">
            <span class="tl-rotulo">Suas armas · [←→] trocar</span>
            <div class="fer-carrossel" id="ref-carrossel">${carrossel}</div>
          </div>`;
      }
    } else if (ferreiroAba === "grau") {
      if (ferreiroGrauIdx < 0 || ferreiroGrauIdx >= planosGrau.length) {
        ferreiroGrauIdx = Math.max(0, planosGrau.findIndex(p => p.tipo === "arma" && p.noLoadout));
      }
      const p = planosGrau[ferreiroGrauIdx];
      if (p) {
        const cor = COR_RARIDADE[p.rar] ?? "#aaa";
        const degraus = Array.from({ length: MAX_GRAU }, (_, k) => MAX_GRAU - k).map(g => {
          const feito = g <= p.grau;
          const prox = g === p.grau + 1;
          const c = custoGrau(p.rar, g - 1);
          const custoTxt = feito ? "Feito" : c ? `${c.ouro}G · ${c.fragmentos}× ${c.nomeFragmento}` : "";
          return `
            <div class="ref-degrau${feito ? " feito" : ""}${prox ? " prox" : ""}">
              <span class="ref-nivel">${romanoGrau(g)}</span>
              <span class="ref-degrau-txt"><span>${p.statsEm(g)}</span><small>${custoTxt}</small></span>
              <span class="ref-degrau-tag">${prox ? `<span style="color:#69db7c;">PRÓXIMO</span>` : ""}</span>
            </div>`;
        }).join("");

        let centro: string;
        if (!p.custo) {
          centro = `<span class="fer-nome" style="color:#ffd43b;">Grau ${romanoGrau(MAX_GRAU)}</span>
            <span style="font-size:0.9rem;color:#ffd43b;">Grau máximo · ${p.statsEm(p.grau)}</span>`;
        } else {
          const c = p.custo;
          const chipOuro = `<span class="ref-chip ${save.gold >= c.ouro ? "ok" : "falta"}">${c.ouro}G</span>`;
          const chipFrag = `<span class="ref-chip ${p.temFrag >= c.fragmentos ? "ok" : "falta"}">${c.nomeFragmento} ${p.temFrag}/${c.fragmentos}</span>`;
          centro = `<span class="fer-nome" style="color:#ffd43b;">Grau ${romanoGrau(p.grau)} → ${romanoGrau(c.grauAlvo)}</span>
            <span style="font-size:0.9rem;color:#69db7c;">${p.statsEm(p.grau)} → ${p.statsEm(c.grauAlvo)}</span>
            <div class="ref-chips">${chipOuro}${chipFrag}</div>
            <button class="tl-btn primario fer-forjar" id="btn-elevar-grau" ${p.pode ? "" : "disabled"}>[F] Elevar ao Grau ${romanoGrau(c.grauAlvo)}</button>`;
        }
        const traco = p.pode ? "#ffd43b" : "#555";
        const carrossel = planosGrau.map((q, i) => {
          const c = COR_RARIDADE[q.rar] ?? "#aaa";
          const estado = !q.custo ? `<span style="color:#ffd43b;">Máximo</span>` : q.pode ? `<span style="color:#69db7c;">Pode elevar</span>`
            : q.temFrag < q.custo.fragmentos ? `<span style="color:#ff8787;">Faltam fragmentos</span>` : `<span style="color:#ff8787;">Falta Ouro</span>`;
          const pips = Array.from({ length: MAX_GRAU }, (_, k) => `<span style="${k < q.grau ? "background:#ffd43b;" : ""}"></span>`).join("");
          return `
            <button class="fer-card${i === ferreiroGrauIdx ? " sel" : ""}" data-grau-idx="${i}" style="${i === ferreiroGrauIdx ? `border-color:${c};` : ""}">
              <span class="fer-card-faixa" style="background:${c};"></span>
              <span class="fer-card-tipo">${TIPO_NOME[q.tipo]}${q.noLoadout ? " · no loadout" : ""}</span>
              <span class="fer-card-nome" style="color:${c};">${q.nome}</span>
              <span class="ref-pips">${pips}</span>
              <span class="fer-card-estado">${estado}</span>
            </button>`;
        }).join("");
        const regraTipo = p.tipo === "arma" ? `dano base ×${String(MULT_GRAU_ARMA).replace(".", ",")}`
          : p.tipo === "armadura" ? `vida e DEF ×${String(MULT_GRAU_ARMADURA).replace(".", ",")}`
          : `+${BONUS_GRAU_ACESSORIO} em cada atributo que ele dá`;

        html += `
          <div class="fer-bancada">
            <div class="fer-mats">
              <span class="tl-rotulo">Escada de Grau</span>
              ${degraus}
            </div>
            <div class="fer-centro">
              <svg class="fer-bigorna" width="220" height="130" viewBox="0 0 220 130" aria-hidden="true">
                <path d="M18 22 H170 Q196 22 204 42 H150 V60 H128 L140 84 H164 V104 H56 V84 H80 L92 60 H62 V46 Q30 46 18 22 Z" fill="#111" stroke="${traco}" stroke-width="3" stroke-linejoin="round"></path>
                <rect x="40" y="104" width="140" height="10" fill="#111" stroke="${traco}" stroke-width="3"></rect>
                ${p.pode ? `<g fill="#ffd43b"><polygon points="110,0 116,6 110,12 104,6"></polygon></g>` : ""}
              </svg>
              ${centro}
            </div>
            <div class="fer-resultado" style="border-color:${cor};">
              <span class="tl-rotulo" style="color:${cor};">${TIPO_NOME[p.tipo]} · ${(NOME_RAR[p.rar] ?? p.rar).toUpperCase()}${p.noLoadout ? " · NO LOADOUT" : ""}</span>
              <span class="fer-nome" style="color:${cor};">${p.nome}${marcaGrau(p.grau)}</span>
              <p class="moc-desc">${p.descricao}</p>
              <div class="fer-stats">${p.statsEm(p.grau)}</div>
              <span style="font-size:0.8rem;color:#aaa;border-top:1px dashed #333;padding-top:10px;line-height:1.5;">Cada Grau: ${regraTipo}. Fragmentos de Grau caem de chefes e elites: Desafiador dá o I, Pesadelo o II, Arcano o III e Calamidade o IV. Itens que caem numa dificuldade já vêm com o Grau dela.</span>
              <span style="font-size:0.8rem;color:#ff8787;margin-top:auto;">Se o item for perdido na morte, o Grau vai junto.</span>
            </div>
          </div>
          <div class="fer-carrossel-wrap">
            <span class="tl-rotulo">Seus itens · [←→] trocar · ◆ = Grau</span>
            <div class="fer-carrossel" id="grau-carrossel">${carrossel}</div>
          </div>`;
      }
    }

    // Fase 5: Runas e encaixes (itens de Grau II têm 1 encaixe; Grau IV, 2)
    const encaixesSalvos = save.encaixes ?? {};
    const planosRunas = planosGrau
      .filter(p => encaixesDoGrau(p.grau) > 0)
      .map(p => ({ ...p, slots: encaixesDoGrau(p.grau), runas: (encaixesSalvos[p.nome] ?? []).slice(0, encaixesDoGrau(p.grau)) }));
    const runasEstoque = IDS_RUNA.map(id => ({ id, info: RUNAS[id], qtd: drops[RUNAS[id].nome] ?? 0 }));
    if (ferreiroRunaItemIdx < 0 || ferreiroRunaItemIdx >= planosRunas.length) ferreiroRunaItemIdx = 0;
    const itemRuna = planosRunas[ferreiroRunaItemIdx];
    if (itemRuna && ferreiroRunaSlot >= itemRuna.slots) ferreiroRunaSlot = 0;

    if (ferreiroAba === "runas") {
      const totalLoadout = somarRunas([loadout.arma, loadout.armadura, ...loadout.acessorios], encaixesSalvos, grausSalvos);
      const resumoLoadout = IDS_RUNA.filter(id => (totalLoadout[id] ?? 0) > 0)
        .map(id => `<span style="color:${RUNAS[id].cor};">${RUNAS[id].simbolo} ${RUNAS[id].efeito}${(totalLoadout[id] ?? 0) > 1 ? ` ×${totalLoadout[id]}` : ""}</span>`).join("<br>");
      const listaRunas = runasEstoque.map((r, i) => `
        <button class="run-runa${r.qtd > 0 && itemRuna ? "" : " vazia"}${ferreiroRunaPendente === r.info.nome ? " pendente" : ""}" data-runa-nome="${r.info.nome}" ${r.qtd > 0 && itemRuna ? "" : "disabled"} style="--cor:${r.info.cor};">
          <span class="key-hint">[${TECLAS_RUNA[i] ?? ""}]</span>
          <span class="run-simbolo">${r.info.simbolo}</span>
          <span class="run-txt"><span class="run-nome">${r.info.nome} <small style="color:#888;">x${r.qtd}</small></span><span class="run-efeito">${r.info.efeito}</span></span>
        </button>`).join("");

      if (!itemRuna) {
        html += `
          <div class="fer-bancada">
            <div class="fer-mats"><span class="tl-rotulo">Suas runas</span>${listaRunas}</div>
            <div class="fer-centro" style="grid-column: span 2;">
              <span class="fer-nome" style="color:#888;">Nenhum item com encaixe</span>
              <span style="font-size:0.9rem;color:#aaa;max-width:420px;text-align:center;line-height:1.6;">Itens de Grau II ganham 1 encaixe e os de Grau IV ganham 2. Eleve o Grau na aba [3]. As runas caem de chefes, elites e baús do Pesadelo em diante.</span>
            </div>
          </div>`;
      } else {
        const cor = COR_RARIDADE[itemRuna.rar] ?? "#aaa";
        const slotsHTML = Array.from({ length: itemRuna.slots }, (_, k) => {
          const nome = itemRuna.runas[k];
          const id = nome ? idRunaPorNome(nome) : null;
          const info = id ? RUNAS[id] : null;
          return `
            <button class="run-slot${k === ferreiroRunaSlot ? " sel" : ""}" data-runa-slot="${k}" style="${info ? `--cor:${info.cor};` : ""}">
              <span class="run-simbolo">${info ? info.simbolo : "○"}</span>
              <span class="run-txt"><span class="run-nome">Encaixe ${k + 1}${k === ferreiroRunaSlot ? " · selecionado" : ""}</span><span class="run-efeito">${info ? `${info.nome}: ${info.efeito}` : "vazio"}</span></span>
            </button>`;
        }).join("");
        const ocupado = itemRuna.runas[ferreiroRunaSlot];
        const aviso = ferreiroRunaPendente
          ? `<span style="color:#ff8787;">Escolha ${ferreiroRunaPendente} de novo para confirmar: a ${ocupado} sai e é destruída.</span>`
          : ocupado ? `<span style="color:#ffd43b;">Encaixe ocupado: trocar destrói a ${ocupado}.</span>`
          : `<span style="color:#888;">Escolha uma runa para o encaixe ${ferreiroRunaSlot + 1}.</span>`;
        const carrossel = planosRunas.map((q, i) => {
          const c = COR_RARIDADE[q.rar] ?? "#aaa";
          const marcas = Array.from({ length: q.slots }, (_, k) => {
            const id = q.runas[k] ? idRunaPorNome(q.runas[k]!) : null;
            return id ? `<span style="color:${RUNAS[id].cor};">${RUNAS[id].simbolo}</span>` : `<span style="color:#555;">○</span>`;
          }).join(" ");
          return `
            <button class="fer-card${i === ferreiroRunaItemIdx ? " sel" : ""}" data-runa-item="${i}" style="${i === ferreiroRunaItemIdx ? `border-color:${c};` : ""}">
              <span class="fer-card-faixa" style="background:${c};"></span>
              <span class="fer-card-tipo">${TIPO_NOME[q.tipo]}${q.noLoadout ? " · no loadout" : ""}</span>
              <span class="fer-card-nome" style="color:${c};">${q.nome}${marcaGrau(q.grau)}</span>
              <span class="fer-card-estado">${marcas}</span>
            </button>`;
        }).join("");
        html += `
          <div class="fer-bancada">
            <div class="fer-mats">
              <span class="tl-rotulo">Suas runas · [Q–Y] encaixar</span>
              ${listaRunas}
            </div>
            <div class="fer-centro">
              <span class="tl-rotulo">Encaixes · [↑↓] escolher</span>
              ${slotsHTML}
              <span style="font-size:0.85rem;line-height:1.5;text-align:center;">${aviso}</span>
            </div>
            <div class="fer-resultado" style="border-color:${cor};">
              <span class="tl-rotulo" style="color:${cor};">${TIPO_NOME[itemRuna.tipo]} · Grau ${romanoGrau(itemRuna.grau)}${itemRuna.noLoadout ? " · NO LOADOUT" : ""}</span>
              <span class="fer-nome" style="color:${cor};">${itemRuna.nome}${marcaGrau(itemRuna.grau)}</span>
              <p class="moc-desc">${itemRuna.descricao}</p>
              <div style="display:flex;flex-direction:column;gap:4px;border-top:1px dashed #333;padding-top:10px;">
                <span class="tl-rotulo">Runas ativas no loadout</span>
                <span style="font-size:0.85rem;line-height:1.6;">${resumoLoadout || `<span style="color:#888;">Nenhuma</span>`}</span>
              </div>
              <span style="font-size:0.8rem;color:#ff8787;margin-top:auto;">Runas valem só nos itens levados. Perder o item na morte perde as runas dele.</span>
            </div>
          </div>
          <div class="fer-carrossel-wrap">
            <span class="tl-rotulo">Itens com encaixe · [←→] trocar</span>
            <div class="fer-carrossel" id="runa-carrossel">${carrossel}</div>
          </div>`;
      }
    }

    html += `
        <div style="text-align:center;"><button class="btn-lobby tl-voltar" id="btn-voltar-ferreiro">Voltar ao Lobby</button></div>
      </div>`;
    app.innerHTML = html;

    const irAba = (aba: "forjar" | "refinar" | "grau" | "runas") => { ferreiroAba = aba; ferreiroRunaPendente = null; render(); };
    document.getElementById("btn-aba-runas")!.onclick = () => irAba("runas");
    const selecionarItemRuna = (i: number) => {
      if (i < 0 || i >= planosRunas.length || i === ferreiroRunaItemIdx) return;
      ferreiroRunaItemIdx = i; ferreiroRunaSlot = 0; ferreiroRunaPendente = null; playSfx("hover"); render();
    };
    const selecionarSlotRuna = (k: number) => {
      if (!itemRuna || k < 0 || k >= itemRuna.slots || k === ferreiroRunaSlot) return;
      ferreiroRunaSlot = k; ferreiroRunaPendente = null; playSfx("hover"); render();
    };
    const escolherRuna = (nome: string) => {
      if (!itemRuna || (lerDrops()[nome] ?? 0) <= 0) return;
      const ocupado = itemRuna.runas[ferreiroRunaSlot];
      if (ocupado && ferreiroRunaPendente !== nome) { ferreiroRunaPendente = nome; playSfx("hover"); render(); return; }
      ferreiroRunaPendente = null;
      const r = encaixarRuna(itemRuna.nome, ferreiroRunaSlot, nome);
      if (r.ok) playSfx("hit");
      render();
    };
    document.getElementById("btn-aba-forjar")!.onclick = () => irAba("forjar");
    document.getElementById("btn-aba-refinar")!.onclick = () => irAba("refinar");
    document.getElementById("btn-aba-grau")!.onclick = () => irAba("grau");
    document.getElementById("btn-ferreiro-diario")!.onclick = () => abrirDiario("FERREIRO");

    const selecionarReceita = (i: number) => {
      if (i < 0 || i >= receitas.length || i === ferreiroReceitaIdx) return;
      ferreiroReceitaIdx = i; playSfx("hover"); render();
    };
    const forjar = () => {
      if (!r || !pronta(r)) return;
      if (consumirDrops(r.receita)) {
        r.adicionar();
        registrarItemVisto(r.nome);
        const atual = lerAlvoDeCaca();
        if (atual?.tipo === "RECEITA" && atual.nome === r.nome) definirAlvoDeCaca(null);
        playSfx("forja");
      }
      render();
    };
    const rastrear = () => { if (r && !r.jaTem) { alternarAlvoDeCaca("RECEITA", r.nome); render(); } };
    const selecionarArmaRefino = (i: number) => {
      if (i < 0 || i >= planosRefino.length || i === ferreiroRefinoIdx) return;
      ferreiroRefinoIdx = i; playSfx("hover"); render();
    };
    const refinar = () => {
      const plano = planosRefino[ferreiroRefinoIdx];
      if (!plano?.pode || !plano.custo || !plano.materiais) return;
      const { arma, custo, materiais } = plano;
      if (lerSave().gold < custo.ouro) return;
      const pagar = custo.poEstelar > 0 ? { ...materiais, [NOME_PO_ESTELAR]: custo.poEstelar } : materiais;
      if (!consumirDrops(pagar)) { render(); return; }
      gastarGold(custo.ouro);
      definirRefino(arma.name, custo.nivelAlvo);
      if (custo.nivelAlvo >= NIVEL_MESTRE_FERREIRO && !temFlag(FLAG_MESTRE_FERREIRO)) desbloquearFlag(FLAG_MESTRE_FERREIRO);
      playSfx("forja");
      render();
    };

    const selecionarItemGrau = (i: number) => {
      if (i < 0 || i >= planosGrau.length || i === ferreiroGrauIdx) return;
      ferreiroGrauIdx = i; playSfx("hover"); render();
    };
    const elevarGrau = () => {
      const p = planosGrau[ferreiroGrauIdx];
      if (!p?.pode || !p.custo) return;
      if (lerSave().gold < p.custo.ouro) return;
      if (!consumirDrops({ [p.custo.nomeFragmento]: p.custo.fragmentos })) { render(); return; }
      gastarGold(p.custo.ouro);
      definirGrau(p.nome, p.custo.grauAlvo);
      playSfx("forja");
      render();
    };

    if (ferreiroAba === "runas") {
      document.querySelectorAll<HTMLElement>("[data-runa-item]").forEach(el => { el.onclick = () => selecionarItemRuna(Number(el.dataset.runaItem)); });
      document.querySelectorAll<HTMLElement>("[data-runa-slot]").forEach(el => { el.onclick = () => selecionarSlotRuna(Number(el.dataset.runaSlot)); });
      document.querySelectorAll<HTMLButtonElement>("[data-runa-nome]").forEach(el => { if (!el.disabled) el.onclick = () => escolherRuna(el.dataset.runaNome!); });
      manterScroll(document.getElementById("runa-carrossel"), "runas", document.querySelector<HTMLElement>("#runa-carrossel .fer-card.sel"), "x");
    } else if (ferreiroAba === "grau") {
      document.querySelectorAll<HTMLElement>("[data-grau-idx]").forEach(el => { el.onclick = () => selecionarItemGrau(Number(el.dataset.grauIdx)); });
      const bG = document.getElementById("btn-elevar-grau"); if (bG && !bG.hasAttribute("disabled")) bG.onclick = elevarGrau;
      manterScroll(document.getElementById("grau-carrossel"), "grau", document.querySelector<HTMLElement>("#grau-carrossel .fer-card.sel"), "x");
    } else if (ferreiroAba === "forjar") {
      document.querySelectorAll<HTMLElement>("[data-receita-idx]").forEach(el => { el.onclick = () => selecionarReceita(Number(el.dataset.receitaIdx)); });
      const bF = document.getElementById("btn-forjar"); if (bF && !bF.hasAttribute("disabled")) bF.onclick = forjar;
      const bR = document.getElementById("btn-rastrear"); if (bR) bR.onclick = rastrear;
      manterScroll(document.getElementById("fer-carrossel"), "ferreiro", document.querySelector<HTMLElement>(".fer-card.sel"), "x");
    } else {
      document.querySelectorAll<HTMLElement>("[data-refino-idx]").forEach(el => { el.onclick = () => selecionarArmaRefino(Number(el.dataset.refinoIdx)); });
      const bRef = document.getElementById("btn-refinar"); if (bRef && !bRef.hasAttribute("disabled")) bRef.onclick = refinar;
      manterScroll(document.getElementById("ref-carrossel"), "refino", document.querySelector<HTMLElement>("#ref-carrossel .fer-card.sel"), "x");
    }

    document.getElementById("btn-voltar-ferreiro")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
    window.onkeydown = (e) => {
      if (estadoAtual !== "FERREIRO") return;
      const k = e.key.toLowerCase();
      if (k === "d") { e.preventDefault(); abrirDiario("FERREIRO"); return; }
      if (k === "1") { irAba("forjar"); return; }
      if (k === "2") { irAba("refinar"); return; }
      if (k === "3") { irAba("grau"); return; }
      if (k === "4" && ferreiroAba !== "runas") { irAba("runas"); return; }
      if (k === "escape") { estadoAtual = "LOBBY"; render(); return; }
      if (ferreiroAba === "runas") {
        if (k === "arrowright") { e.preventDefault(); selecionarItemRuna(ferreiroRunaItemIdx + 1); return; }
        if (k === "arrowleft") { e.preventDefault(); selecionarItemRuna(ferreiroRunaItemIdx - 1); return; }
        if (k === "arrowdown") { e.preventDefault(); selecionarSlotRuna(ferreiroRunaSlot + 1); return; }
        if (k === "arrowup") { e.preventDefault(); selecionarSlotRuna(ferreiroRunaSlot - 1); return; }
        const r = runasEstoque[TECLAS_RUNA.indexOf(k.toUpperCase())];
        if (r) escolherRuna(r.info.nome);
        return;
      }
      if (ferreiroAba === "grau") {
        if (k === "arrowright") { e.preventDefault(); selecionarItemGrau(ferreiroGrauIdx + 1); return; }
        if (k === "arrowleft") { e.preventDefault(); selecionarItemGrau(ferreiroGrauIdx - 1); return; }
        if (k === "f") elevarGrau();
        return;
      }
      if (ferreiroAba === "refinar") {
        if (k === "arrowright") { e.preventDefault(); selecionarArmaRefino(ferreiroRefinoIdx + 1); return; }
        if (k === "arrowleft") { e.preventDefault(); selecionarArmaRefino(ferreiroRefinoIdx - 1); return; }
        if (k === "f") refinar();
        return;
      }
      if (k === "arrowright") { e.preventDefault(); selecionarReceita(ferreiroReceitaIdx + 1); return; }
      if (k === "arrowleft") { e.preventDefault(); selecionarReceita(ferreiroReceitaIdx - 1); return; }
      if (k === "f") { forjar(); return; }
      if (k === "r") { rastrear(); }
    };
    return;
  }

  if (estadoAtual === "ALTAR") {
    renderAltarJuramentos(app);
    return;
  }

  if (estadoAtual === "MARCOS") {
    const marcos = marcosDoJogo(lerSave());
    if (marcoSelIdx < 0 || marcoSelIdx >= marcos.length) marcoSelIdx = Math.max(0, marcos.findIndex(m => !m.ok));
    const COLS = 3;
    const medalhas = marcos.map((m, i) => {
      const cor = m.ok ? "#ffd43b" : m.pct > 0 ? "#fff" : "#666";
      return `
        <button class="mar-medalha${i === marcoSelIdx ? " sel" : ""}${m.ok ? " ok" : ""}" data-marco-idx="${i}">
          <svg width="48" height="48" viewBox="0 0 44 44" aria-hidden="true"><polygon points="22,3 39,13 39,31 22,41 5,31 5,13" fill="${m.ok ? "#1f1a05" : "none"}" stroke="${cor}" stroke-width="2"></polygon><text x="22" y="27" text-anchor="middle" font-size="13" fill="${cor}" font-family="Geist Pixel, monospace">${i + 1}</text></svg>
          <span class="mar-nome" style="color:${cor};">${m.nome}</span>
          <span class="mar-estado">${m.ok ? "Alcançado" : m.pct > 0 ? `${m.pct}%` : "Em aberto"}</span>
        </button>`;
    }).join("");
    const m = marcos[marcoSelIdx]!;
    const total = marcos.filter(x => x.ok).length;

    app.innerHTML = `
      <div class="tl-tela">
        <div class="tl-cab">
          <h2 class="tl-titulo">Marcos <span style="font-size:1.2rem;color:#ffd43b;">${total}/${marcos.length}</span></h2>
          <span class="tl-dica">[←↑↓→] escolher · [Esc] voltar</span>
        </div>
        <div class="mar-grade">
          <div class="mar-medalhas">${medalhas}</div>
          <div class="mar-detalhe">
            <span class="tl-rotulo" style="color:${m.ok ? "#69db7c" : "#888"};">Marco ${marcoSelIdx + 1} · ${m.ok ? "Alcançado" : "Em aberto"}</span>
            <span class="mar-titulo">${m.nome}</span>
            <div style="display:flex;flex-direction:column;gap:4px;"><span class="tl-rotulo">Condição</span><span class="mar-txt">${m.cond}</span></div>
            <div style="display:flex;flex-direction:column;gap:6px;"><span class="tl-rotulo">Progresso</span><div class="tl-barra"><div style="width:${m.pct}%;"></div></div><span style="font-size:0.85rem;color:#bbb;">${m.prog}</span></div>
            <div style="display:flex;flex-direction:column;gap:4px;border-top:1px dashed #333;padding-top:14px;"><span class="tl-rotulo">Recompensa</span><span class="mar-txt" style="color:#69db7c;">${m.rec}</span></div>
            <span style="font-size:0.8rem;color:#888;line-height:1.5;margin-top:auto;">${m.dica}</span>
          </div>
        </div>
        <div style="text-align:center;"><button class="btn-lobby tl-voltar" id="btn-voltar-marcos">Voltar ao Lobby</button></div>
      </div>`;

    const selecionar = (i: number) => {
      if (i < 0 || i >= marcos.length || i === marcoSelIdx) return;
      marcoSelIdx = i; playSfx("hover"); render();
    };
    document.querySelectorAll<HTMLElement>("[data-marco-idx]").forEach(el => { el.onclick = () => selecionar(Number(el.dataset.marcoIdx)); });
    document.getElementById("btn-voltar-marcos")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
    window.onkeydown = (e) => {
      if (estadoAtual !== "MARCOS") return;
      const k = e.key.toLowerCase();
      const passo = k === "arrowright" || k === "d" ? 1 : k === "arrowleft" || k === "a" ? -1 : k === "arrowdown" || k === "s" ? COLS : k === "arrowup" || k === "w" ? -COLS : 0;
      if (passo) { e.preventDefault(); selecionar(marcoSelIdx + passo); return; }
      if (k === "escape") { estadoAtual = "LOBBY"; render(); }
    };
    return;
  }

  if (estadoAtual === "SELECAO_CLASSE") {
    const save = lerSave();
    const disponiveis = getClassesDisponiveis(save);
    const bloqueadas = getClassesBloqueadas(save);
    const todas = [...disponiveis.map(c => ({ c, livre: true })), ...bloqueadas.map(c => ({ c, livre: false }))];
    const SIG_ATR: { chave: keyof IClasse["atributos"]; sig: string; cor: string }[] = [
      { chave: "strength", sig: "STR", cor: "#ff8787" },
      { chave: "dexterity", sig: "DEX", cor: "#69db7c" },
      { chave: "intelligence", sig: "INT", cor: "#4dabf7" },
      { chave: "luck", sig: "LUCK", cor: "#fcc419" },
      { chave: "defense", sig: "DEF", cor: "#ced4da" },
    ];
    let sel = 0;

    const comecar = (classe: IClasse) => {
      aplicarClasse(jogador, classe);
      const metaPedeNivel = aplicarMetaNoInicioDaRun();

      const andaresDisponiveis = andaresViagemRapida(expedicaoAtiva.id, dificuldadeAtiva, expedicaoAtiva.andares);

      const prosseguir = () => {
        if (andaresDisponiveis.length > 0) {
          estadoAtual = "FAST_TRAVEL";
          render();
        } else {
          iniciarExploracaoBase();
        }
      };

      // Marco Desbravador: começa a run escolhendo 1 carta de habilidade
      if (temDesbravador(lerSave())) {
        cartaInicialDesbravador = true;
        skillsPendenteDeEscolha += 1;
        opcoesHabilidadesAtuais = [];
        (jogador as any)._afterLevelUpAction = () => { cartaInicialDesbravador = false; prosseguir(); };
        irParaTelaLevelUp();
        return;
      }
      // Juramentos do Saber: níveis e pontos iniciais são distribuídos antes da primeira sala
      if (metaPedeNivel) {
        (jogador as any)._afterLevelUpAction = () => prosseguir();
        irParaTelaLevelUp();
        return;
      }
      prosseguir();
    };

    const renderClasses = () => {
      const atual = todas[sel]!;
      const c = atual.c;
      const oculta = !atual.livre && !!c.secreta;
      const nome = oculta ? "???" : c.nome;
      const arma = listaArmas[c.armaInicial];
      const passiva = c.criarPassivas()[0];
      const requisito = c.mensagemRequisito ?? `Alcance o Andar ${c.andarDesbloqueio}.`;

      const listaHTML = todas.map(({ c: x, livre }, i) => `
        <button class="cl-item ${i === sel ? "sel" : ""} ${livre ? "" : "bloq"}" id="cl-item-${i}">
          <span class="cl-tecla">${livre ? `[${i + 1}]` : "🔒"}</span>
          <span class="cl-item-txt"><span class="cl-item-nome">${!livre && x.secreta ? "???" : x.nome}</span><span class="cl-item-papel">${!livre && x.secreta ? "Classe secreta" : (x.papel ?? "")}</span></span>
        </button>`).join("");

      const barras = SIG_ATR.map(a => {
        const v = c.atributos[a.chave];
        const cor = atual.livre ? a.cor : "#555";
        return `<div class="cl-barra">
          <span style="color:${cor};">${a.sig}</span>
          <span class="cl-pips" style="color:${cor};">${oculta ? "?????" : "■".repeat(Math.min(5, v)) + "□".repeat(Math.max(0, 5 - v))}</span>
          <span class="cl-num">${oculta ? "?" : `+${v}`}</span>
        </div>`;
      }).join("");

      const dif = c.dificuldade ?? 1;
      let aviso = "";
      if (!atual.livre) aviso = `🔒 ${requisito}`;
      else if (arma && jogador.equippedWeapon.name !== "Espada Quebrada" && jogador.equippedWeapon.name !== arma.name)
        aviso = `Você mantém ${jogador.equippedWeapon.name} do loadout; ${arma.name} vai para a bolsa.`;
      else aviso = `Você começa com ${arma?.name ?? c.armaInicial} equipada.`;

      app.innerHTML = `
        <div class="cl-tela">
          <h2 class="cl-titulo">Selecione sua Classe</h2>
          <div class="cl-corpo">
            <div class="cl-lista">
              ${listaHTML}
              <div class="cl-dica">[1–${disponiveis.length}] escolher · [Enter] começar · clique duplo começa direto</div>
            </div>
            <div class="cl-ficha ${atual.livre ? "" : "bloq"}">
              <div class="cl-ficha-cab">
                <span class="cl-nome">${nome}</span>
                <span class="cl-dif">Dificuldade <span>${"★".repeat(dif)}${"☆".repeat(3 - dif)}</span></span>
              </div>
              <div class="cl-tags">${(oculta ? ["Secreta"] : (c.tags ?? [])).map(t => `<span>${t}</span>`).join("")}</div>
              <div class="cl-desc">${c.descricao}</div>
              <div class="cl-grade">
                <div class="cl-barras">
                  <div class="cl-rotulo">BÔNUS INICIAL</div>
                  ${barras}
                </div>
                <div class="cl-caixas">
                  <div class="cl-caixa">
                    <div class="cl-rotulo">ARMA INICIAL</div>
                    <div class="cl-caixa-nome" style="color:${oculta || !arma ? "#888" : (COR_RARIDADE[arma.raridade] ?? "#fff")};">${oculta ? "???" : (arma?.name ?? c.armaInicial)}</div>
                    <div class="cl-caixa-sub">${oculta || !arma ? "—" : `${arma.damage} dano · ${escalaArmaTexto(arma)}`}</div>
                  </div>
                  <div class="cl-caixa">
                    <div class="cl-rotulo" style="color:#da77f2;">PASSIVA DE CLASSE</div>
                    <div class="cl-caixa-nome">${oculta ? "???" : (passiva?.nome ?? "Nenhuma")}</div>
                    <div class="cl-caixa-sub">${oculta ? "—" : (passiva?.descricao ?? "Esta classe depende só de habilidades e equipamento.")}</div>
                  </div>
                </div>
              </div>
              <div class="cl-rodape">
                <span class="cl-aviso" style="color:${atual.livre ? "#888" : "#ff922b"};">${aviso}</span>
                <button class="action-btn-styled cl-comecar ${atual.livre ? "" : "off"}" id="cl-comecar" ${atual.livre ? "" : "disabled"}><span class="key-hint">(Enter)</span> ${atual.livre ? `Começar como ${c.nome}` : "Bloqueada"}</button>
              </div>
            </div>
          </div>
        </div>`;

      todas.forEach(({ c: x, livre }, i) => {
        const el = document.getElementById(`cl-item-${i}`)!;
        el.onclick = () => { if (sel !== i) { sel = i; playSfx("hover"); renderClasses(); } };
        if (livre) el.ondblclick = () => comecar(x);
      });
      document.getElementById("cl-comecar")!.onclick = () => { if (atual.livre) comecar(c); };
    };
    renderClasses();

    window.onkeydown = (e) => {
      if (estadoAtual !== "SELECAO_CLASSE") return;
      if (e.key === "Enter") {
        e.preventDefault();
        const atual = todas[sel];
        if (atual?.livre) comecar(atual.c);
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        sel = (sel + (e.key === "ArrowDown" ? 1 : todas.length - 1)) % todas.length;
        renderClasses();
        return;
      }
      const num = parseInt(e.key) - 1;
      if (num >= 0 && num < disponiveis.length) { sel = num; renderClasses(); }
    };
    return;
  }

  if (estadoAtual === "FAST_TRAVEL") {
    const andaresDisponiveis = andaresViagemRapida(expedicaoAtiva.id, dificuldadeAtiva, expedicaoAtiva.andares);

    let html = `
      <div style="max-width:600px; margin:0 auto; text-align:center;">
        <h2 style="color:#ffd700;">Viagem Rápida (Fast Travel)</h2>
        <p style="color:#888; margin:-6px 0 10px; font-size:0.85rem;">${expedicaoAtiva.nome} · ${difAtiva().nome}</p>
        <p style="color:#bbb; margin-bottom: 20px;">Você dominou os primeiros andares nesta dificuldade. Deseja pular diretamente para um andar avançado? Todo o XP e Ouro até lá serão calculados e entregues a você!</p>
        
        <div style="display:flex; flex-direction:column; gap:10px;">
          <button class="btn-action" id="btn-fast-travel-1" style="border-color:#aaa;">
            Começar do Andar 1 (Padrão)
          </button>
    `;

    andaresDisponiveis.forEach(a => {
      const sim = simularRunAte(a);
      html += `
          <button class="btn-action" id="btn-fast-travel-${a}" style="border-color:#4dabf7;">
            Pular para o Andar ${a}<br>
            <small style="color:#a9e34b;">Simulação: +${sim.xp} XP | +${sim.gold} Ouro</small>
          </button>
       `;
    });

    html += `</div></div>`;
    app.innerHTML = html;

    document.getElementById("btn-fast-travel-1")!.onclick = () => {
      iniciarExploracaoBase();
    };

    andaresDisponiveis.forEach(a => {
      document.getElementById(`btn-fast-travel-${a}`)!.onclick = () => {
        const sim = simularRunAte(a);
        jogador.experience += sim.xp;
        jogador.gold += sim.gold;
        andarAtual = a;
        salaAtual = 0;
        atualizarAndarMax(andarAtual);
        registrarChegadaAndar(andarAtual, expedicaoAtiva.id, dificuldadeAtiva);

        let nivelUp = 0;
        while (jogador.experience >= jogador.experienceToNextLevel) {
          jogador.levelUp();
          nivelUp++;
        }

        // Pular andar entrega o personagem descansado: vida e recursos cheios
        // (os máximos subiram com os níveis ganhos, os atuais não acompanhavam).
        const restaurarStatusPulo = () => {
          jogador.life = jogador.maxLife;
          jogador.mana = jogador.maxMana;
          jogador.energy = jogador.maxEnergy;
        };
        restaurarStatusPulo();

        if (nivelUp > 0) {
          skillsPendenteDeEscolha = nivelUp;
          (jogador as any)._afterLevelUpAction = () => {
            restaurarStatusPulo(); // escolhas de level up podem ter aumentado os máximos
            estadoAtual = "EXPLORACAO";
            opcoesAcao = [{ texto: "Avançar para próxima sala", acao: () => avancarSala() }];
            atualizarLog(`Você pulou para o Andar ${a} e ganhou ${sim.xp} XP / ${sim.gold}G!`);
            render();
          };
          estadoAtual = "LEVEL_UP_SCREEN";
          atualizarLog(`Você pulou para o Andar ${a} e ganhou ${sim.xp} XP / ${sim.gold}G!`, () => {
            setTimeout(() => irParaTelaLevelUp(), 800);
          });
        } else {
          estadoAtual = "EXPLORACAO";
          opcoesAcao = [{ texto: "Avançar para próxima sala", acao: () => avancarSala() }];
          atualizarLog(`Você pulou para o Andar ${a} e ganhou ${sim.xp} XP / ${sim.gold}G!`);
          render();
        }
      };
    });
    return;
  }

  if (estadoAtual === "SELECAO_LOADOUT") {
    const save = lerSave();
    const loadoutAtual = lerLoadout();

    // Constroi a lista de armas disponiveis (inicial + desbloqueadas no save)
    const refinosLoadout = save.refinos ?? {};
    const grausLoadout = save.graus ?? {};
    const gL = (n: string) => grausLoadout[n] ?? 0;
    const danoGrauL = (a: IWeapons) => Math.floor(a.damage * multiplicadorGrauArma(gL(a.name)));
    const armasDisponiveis = ["Espada Quebrada", ...save.armasExtras]
      .filter((name, i, arr) => arr.indexOf(name) === i)
      .map(name => listaArmas[name])
      .filter((a): a is IWeapons => Boolean(a));

    const armadurasBasicas = ["Robes Rasgados", "Vestes de Couro"];
    const acessoriosBasicos = ["Sem Acessório", "Amuleto da Vitalidade", "Anel da Força", "Anel da Sorte"];

    const armadurasDisponiveis = [...armadurasBasicas, ...save.armadurasExtras]
      .filter((name, i, arr) => arr.indexOf(name) === i)
      .map(name => listaArmaduras[name])
      .filter((a): a is IArmadura => Boolean(a));

    const acessoriosDisponiveis = [...acessoriosBasicos, ...save.acessoriosExtras]
      .filter((name, i, arr) => arr.indexOf(name) === i)
      .map(name => listaAcessorios[name])
      .filter((a): a is IAcessorio => Boolean(a));

    const maxAcessorios = save.andarMaxAlcancado >= 10 ? 3 : (save.andarMaxAlcancado >= 5 ? 2 : 1);
    // Calamidade: o Espaço Seguro não funciona, então o cadeado nem aparece.
    const seguroDesativado = save.andarMaxAlcancado >= 7 && !difAtiva().espacoSeguro;
    const temEspacoSeguro = save.andarMaxAlcancado >= 7 && difAtiva().espacoSeguro;

    const nomesArmasDisponiveis = armasDisponiveis.map(a => a.name);
    let selectedArma = nomesArmasDisponiveis.includes(loadoutAtual.arma) ? loadoutAtual.arma : "Espada Quebrada";
    
    const nomesArmadurasDisponiveis = armadurasDisponiveis.map(a => a.name);
    let selectedArmadura = nomesArmadurasDisponiveis.includes(loadoutAtual.armadura) ? loadoutAtual.armadura : "Robes Rasgados";
    
    const nomesAcessoriosDisponiveis = acessoriosDisponiveis.map(a => a.name);
    let selectedAcessorios = loadoutAtual.acessorios.map(acc => nomesAcessoriosDisponiveis.includes(acc) ? acc : "Sem Acessório");
    // Garante que o array tenha o tamanho certo
    while (selectedAcessorios.length < maxAcessorios) selectedAcessorios.push("Sem Acessório");
    if (selectedAcessorios.length > maxAcessorios) selectedAcessorios = selectedAcessorios.slice(0, maxAcessorios);

    let selectedItemSeguro: string | undefined = loadoutAtual.itemSeguro;

    // Contagem de consumíveis disponíveis no estoque do Lobby
    const estoqueConsumiveis: Record<string, number> = {};
    save.consumiveisExtras.forEach((cName) => {
      estoqueConsumiveis[cName] = (estoqueConsumiveis[cName] || 0) + 1;
    });
    const nomesConsumiveisEstoque = Object.keys(estoqueConsumiveis);
    const selecionadosConsumiveis: Record<string, number> = {};
    nomesConsumiveisEstoque.forEach((cName) => { selecionadosConsumiveis[cName] = 0; });

    const rarColor: Record<string, string> = {
      COMUM: "#aaa", RARA: "#4dabf7", EPICA: "#cc5de8", LENDARIA: "#ffd43b", UNICA: "#ff6b6b"
    };

    // Slots: 0 arma, 1 armadura, 2.. acessórios, último = poções (se houver estoque)
    const temPocoes = nomesConsumiveisEstoque.length > 0;
    const SLOT_POCOES = 2 + maxAcessorios;
    const totalSlots = SLOT_POCOES + (temPocoes ? 1 : 0);
    let slotAtivo = 0;

    const efeitoAcessorio = (a: IAcessorio) => {
      if (a.name === "Sem Acessório") return "";
      const rot: Record<string, string> = { strength: "STR", dexterity: "DEX", intelligence: "INT", luck: "LUCK", defense: "DEF" };
      const stats = Object.entries(a.bonusStats ?? {}).filter(([, v]) => v).map(([k, v]) => `+${v} ${rot[k] ?? k}`);
      if (stats.length) return stats.join(" · ");
      return a.passiva?.descricao ?? a.description;
    };
    const vidaAcessorio = (a: IAcessorio | undefined) => {
      const m = a?.passiva?.descricao.match(/\+(\d+) de Vida/);
      return m ? Number(m[1]) : 0;
    };

    function renderLoadout() {
      const itensSelecionados = [selectedArma, selectedArmadura, ...selectedAcessorios.filter(a => a !== "Sem Acessório")];
      if (selectedItemSeguro && !itensSelecionados.includes(selectedItemSeguro)) {
        selectedItemSeguro = undefined;
      }
      const arma = listaArmas[selectedArma]!;
      const armadura = listaArmaduras[selectedArmadura]!;
      const accs = selectedAcessorios.map(n => n === "Sem Acessório" ? undefined : listaAcessorios[n]);
      const totPocoes = nomesConsumiveisEstoque.reduce((t, c) => t + (selecionadosConsumiveis[c] || 0), 0);

      type Slot = { rot: string; nome: string; cor: string; sub: string; item: string };
      const slots: Slot[] = [
        { rot: "ARMA", nome: nomeComRefino(arma.name, refinosLoadout[arma.name] ?? 0, gL(arma.name)), cor: rarColor[arma.raridade] ?? "#aaa", sub: `${danoGrauL(arma)} dano · ${escalaArmaTexto(arma)}`, item: arma.name },
        (() => { const ag = comGrauArmadura(armadura, gL(armadura.name)); return { rot: "ARMADURA", nome: `${armadura.name}${marcaGrau(gL(armadura.name))}`, cor: rarColor[armadura.raridade] ?? "#aaa", sub: `+${ag.bonusVida} Vida · +${ag.bonusDefesa} DEF${armadura.passiva ? ` · ${armadura.passiva.nome}` : ""}`, item: armadura.name }; })(),
        ...accs.map((a, i) => ({ rot: `ACESSÓRIO ${i + 1}`, nome: a ? `${a.name}${marcaGrau(gL(a.name))}` : "— vazio —", cor: a ? (rarColor[a.raridade] ?? "#aaa") : "#555", sub: a ? efeitoAcessorio(comGrauAcessorio(a, gL(a.name))) : "clique para escolher", item: a ? a.name : "" })),
      ];
      if (temPocoes) {
        const resumoPoc = nomesConsumiveisEstoque.filter(c => selecionadosConsumiveis[c]).map(c => `${c.replace(/^Poção de /, "")} ×${selecionadosConsumiveis[c]}`).join(" · ");
        slots.push({ rot: "POÇÕES", nome: `${totPocoes} ${totPocoes === 1 ? "item" : "itens"}`, cor: "#ff8787", sub: resumoPoc || "nenhuma", item: "" });
      }

      const slotsHTML = slots.map((s, i) => `
        <div class="ld-slot-linha">
          <button class="ld-slot ${i === slotAtivo ? "ativo" : ""}" id="ld-slot-${i}">
            <span class="ld-slot-rot">${s.rot}</span>
            <span class="ld-slot-nome" style="color:${s.cor};">${s.nome}</span>
            <span class="ld-slot-sub">${s.sub}</span>
          </button>
          ${temEspacoSeguro && s.item ? `<button class="ld-lock ${selectedItemSeguro === s.item ? "on" : ""}" id="ld-lock-${i}" title="Espaço Seguro: não perde este item se morrer até o Andar 6">${selectedItemSeguro === s.item ? "🔒" : "🔓"}</button>` : `<span></span>`}
        </div>`).join("");

      // Lista do slot ativo
      let titulo = "", subtitulo = "", corTitulo = "#ffd43b", detalhe = "";
      type Linha = { nome: string; cor: string; info: string; tag: string; tagCor: string; sel: boolean; off: boolean; acao: () => void };
      let linhas: Linha[] = [];
      let pocoesHTML = "";
      if (slotAtivo === 0) {
        titulo = "Escolha a arma"; subtitulo = `${armasDisponiveis.length} no Lobby · ordenadas por dano`;
        linhas = [...armasDisponiveis].sort((a, b) => danoGrauL(b) - danoGrauL(a)).map(a => ({
          nome: nomeComRefino(a.name, refinosLoadout[a.name] ?? 0, gL(a.name)), cor: rarColor[a.raridade] ?? "#aaa", info: `${danoGrauL(a)} dano · ${escalaArmaTexto(a)}`,
          tag: a.name === selectedArma ? "EQUIPADA" : (ROTULO_RARIDADE[a.raridade] ?? a.raridade), tagCor: a.name === selectedArma ? "#ffd43b" : (rarColor[a.raridade] ?? "#aaa"),
          sel: a.name === selectedArma, off: false, acao: () => { selectedArma = a.name; },
        }));
        detalhe = "A arma da classe também vai na bolsa. Com a Espada Quebrada, a classe equipa a arma dela automaticamente.";
      } else if (slotAtivo === 1) {
        titulo = "Escolha a armadura"; corTitulo = "#74c0fc"; subtitulo = `${armadurasDisponiveis.length} no Lobby`;
        linhas = armadurasDisponiveis.map(a => ({
          nome: `${a.name}${marcaGrau(gL(a.name))}`, cor: rarColor[a.raridade] ?? "#aaa", info: `+${comGrauArmadura(a, gL(a.name)).bonusVida} Vida · +${comGrauArmadura(a, gL(a.name)).bonusDefesa} DEF${a.passiva ? ` · ${a.passiva.nome}` : ""}`,
          tag: a.name === selectedArmadura ? "EQUIPADA" : (ROTULO_RARIDADE[a.raridade] ?? a.raridade), tagCor: a.name === selectedArmadura ? "#ffd43b" : (rarColor[a.raridade] ?? "#aaa"),
          sel: a.name === selectedArmadura, off: false, acao: () => { selectedArmadura = a.name; },
        }));
        detalhe = armadura.passiva ? `<b>${armadura.passiva.nome}:</b> ${armadura.passiva.descricao}` : `${armadura.name} não tem passiva.`;
      } else if (slotAtivo < SLOT_POCOES) {
        const k = slotAtivo - 2;
        titulo = `Acessório ${k + 1}`; corTitulo = "#a9e34b"; subtitulo = "acessórios iguais não se repetem";
        linhas = acessoriosDisponiveis.map(a => {
          const vazio = a.name === "Sem Acessório";
          const emOutro = !vazio && selectedAcessorios.some((x, j) => j !== k && x === a.name);
          const sel = selectedAcessorios[k] === a.name;
          return {
            nome: vazio ? "— vazio —" : `${a.name}${marcaGrau(gL(a.name))}`, cor: vazio ? "#666" : (rarColor[a.raridade] ?? "#aaa"), info: efeitoAcessorio(comGrauAcessorio(a, gL(a.name))),
            tag: emOutro ? "em outro slot" : sel ? "EQUIPADO" : "", tagCor: emOutro ? "#666" : "#ffd43b",
            sel, off: emOutro, acao: () => { if (!emOutro) selectedAcessorios[k] = a.name; },
          };
        });
        detalhe = `${maxAcessorios} ${maxAcessorios === 1 ? "slot liberado" : "slots liberados"}${maxAcessorios < 3 ? ` · mais slots nos Andares ${maxAcessorios === 1 ? "5 e 10" : "10"}` : ""}.`;
      } else {
        titulo = "Poções para levar"; corTitulo = "#ff8787"; subtitulo = "estoque do Lobby";
        pocoesHTML = nomesConsumiveisEstoque.map((c, cIdx) => {
          const max = estoqueConsumiveis[c] || 0;
          const q = selecionadosConsumiveis[c] || 0;
          const item = listaConsumiveis[c];
          return `<div class="ld-pocao ${q > 0 ? "sel" : ""}">
            <span style="color:#fff;">${c}</span>
            <span class="ld-item-info">${item?.description ?? ""}</span>
            <span class="ld-qtd">
              <button id="lb-cons-sub-${cIdx}" ${q <= 0 ? "disabled" : ""}>-</button>
              <span>${q}/${max}</span>
              <button id="lb-cons-add-${cIdx}" ${q >= max ? "disabled" : ""}>+</button>
            </span>
          </div>`;
        }).join("") + `<div style="display:flex;gap:8px;margin-top:6px;">
            <button id="lb-cons-todos" class="ld-mini">Levar todos</button>
            <button id="lb-cons-limpar" class="ld-mini">Limpar</button>
          </div>`;
        detalhe = "Poções não levadas continuam seguras no Lobby.";
      }
      const listaHTML = pocoesHTML || linhas.map((l, i) => `
        <button class="ld-item ${l.sel ? "sel" : ""} ${l.off ? "off" : ""}" id="ld-item-${i}" ${l.off ? "disabled" : ""}>
          <span class="key-hint">${i < 9 ? `[${i + 1}]` : ""}</span>
          <span style="color:${l.cor};" class="ld-item-nome">${l.nome}</span>
          <span class="ld-item-info">${l.info}</span>
          <span class="ld-item-tag" style="color:${l.tagCor};">${l.tag}</span>
        </button>`).join("");

      const vidaTotal = armadura.bonusVida + accs.reduce((t, a) => t + vidaAcessorio(a), 0);
      const statsAcc: Record<string, number> = {};
      accs.forEach(a => Object.entries(a?.bonusStats ?? {}).forEach(([k, v]) => { statsAcc[k] = (statsAcc[k] ?? 0) + (v ?? 0); }));
      const rotStat: Record<string, string> = { strength: "STR", dexterity: "DEX", intelligence: "INT", luck: "LUCK", defense: "DEF" };
      const extras = Object.entries(statsAcc).filter(([, v]) => v).map(([k, v]) => `+${v} ${rotStat[k]}`).join(" · ");

      app.innerHTML = `
        <div class="ld-tela">
          <div class="ld-cab">
            <h2>Preparar Expedição</h2>
            <span>Destino: <b>${expedicaoAtiva.nome}</b> · o que não levar fica seguro na Mochila do Lobby</span>
          </div>
          <div class="ld-corpo">
            <div class="ld-esq">
              <div class="ld-rotulo">SEU EQUIPAMENTO</div>
              ${slotsHTML}
              <div class="ld-totais">
                <span style="color:#fff;">Bônus: +${vidaTotal} Vida · +${armadura.bonusDefesa} DEF${extras ? ` · ${extras}` : ""}</span>
                <span>Dano base ${arma.damage} · ${totPocoes} ${totPocoes === 1 ? "poção" : "poções"}</span>
                ${temEspacoSeguro ? `<span style="color:#ffd43b;">🔒 Seguro: ${selectedItemSeguro ?? "nenhum"}</span>` : seguroDesativado ? `<span style="color:#ff6b6b;">🔓 Espaço Seguro desativado (${difAtiva().nome})</span>` : ""}
              </div>
            </div>
            <div class="ld-dir">
              <div class="ld-dir-cab"><span style="color:${corTitulo};">${titulo}</span><small>${subtitulo}</small></div>
              <div class="ld-lista">${listaHTML}</div>
              <div class="ld-detalhe">${detalhe}</div>
            </div>
          </div>
          <div class="ld-rodape">
            <span class="ld-aviso">${temEspacoSeguro ? "⚠ Se morrer, perde o que levou — exceto o item 🔒 (até o Andar 6)." : "⚠ Se morrer, perde o que levou para a expedição."}</span>
            <span class="ld-atalhos">[↑↓] slot · [1–9] item</span>
            <button class="btn-lobby" id="lb-voltar"><span class="key-hint">(Esc)</span> Lobby</button>
            <button class="btn-lobby ld-confirmar" id="lb-confirmar"><span class="key-hint">(Enter)</span> Escolher classe ›</button>
          </div>
        </div>
      `;

      for (let i = 0; i < slots.length; i++) {
        document.getElementById(`ld-slot-${i}`)!.onclick = () => { slotAtivo = i; renderLoadout(); };
        const lock = document.getElementById(`ld-lock-${i}`);
        const item = slots[i]!.item;
        if (lock) lock.onclick = () => { selectedItemSeguro = selectedItemSeguro === item ? undefined : item; renderLoadout(); };
      }
      linhas.forEach((l, i) => {
        const el = document.getElementById(`ld-item-${i}`);
        if (el) el.onclick = () => { if (l.off) return; l.acao(); playSfx("hover"); renderLoadout(); };
      });
      if (slotAtivo === SLOT_POCOES && temPocoes) {
        nomesConsumiveisEstoque.forEach((cName, cIdx) => {
          const btnSub = document.getElementById(`lb-cons-sub-${cIdx}`);
          const btnAdd = document.getElementById(`lb-cons-add-${cIdx}`);
          if (btnSub) btnSub.onclick = () => { selecionadosConsumiveis[cName] = Math.max(0, (selecionadosConsumiveis[cName] || 0) - 1); renderLoadout(); };
          if (btnAdd) btnAdd.onclick = () => { selecionadosConsumiveis[cName] = Math.min(estoqueConsumiveis[cName] || 0, (selecionadosConsumiveis[cName] || 0) + 1); renderLoadout(); };
        });
        document.getElementById("lb-cons-todos")!.onclick = () => {
          nomesConsumiveisEstoque.forEach(cName => { selecionadosConsumiveis[cName] = estoqueConsumiveis[cName] || 0; });
          renderLoadout();
        };
        document.getElementById("lb-cons-limpar")!.onclick = () => {
          nomesConsumiveisEstoque.forEach(cName => { selecionadosConsumiveis[cName] = 0; });
          renderLoadout();
        };
      }

      const confirmar = () => {
        consumiveisLevadosNaRun = [];
        nomesConsumiveisEstoque.forEach((cName) => {
          const qtd = selecionadosConsumiveis[cName] || 0;
          for (let k = 0; k < qtd; k++) consumiveisLevadosNaRun.push(cName);
        });
        salvarLoadout({ arma: selectedArma, armadura: selectedArmadura, acessorios: selectedAcessorios, itemSeguro: selectedItemSeguro });
        aplicarLoadoutAoJogador();
        estadoAtual = "SELECAO_CLASSE";
        render();
      };
      const voltar = () => { estadoAtual = "LOBBY"; render(); };
      document.getElementById("lb-confirmar")!.onclick = confirmar;
      document.getElementById("lb-voltar")!.onclick = voltar;

      window.onkeydown = (e) => {
        if (estadoAtual !== "SELECAO_LOADOUT") return;
        if (e.key === "Enter") { e.preventDefault(); confirmar(); return; }
        if (e.key === "Escape") { voltar(); return; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          slotAtivo = (slotAtivo + (e.key === "ArrowDown" ? 1 : totalSlots - 1)) % totalSlots;
          renderLoadout();
          return;
        }
        const num = parseInt(e.key);
        if (num >= 1 && num <= 9) document.getElementById(`ld-item-${num - 1}`)?.click();
      };
    }
    renderLoadout();
    return;
  }

  // --- SIDEBAR (HUD Permanente) ---
  const jogadorVidaPerc = Math.max(0, (jogador.life / jogador.maxLife) * 100);
  const prevJogadorVidaPerc = (jogador as any)._lastRenderedVidaPerc ?? jogadorVidaPerc;
  (jogador as any)._lastRenderedVidaPerc = jogadorVidaPerc;

  const jogadorTomouDano = (jogador as any)._lastRenderedLife !== undefined && jogador.life < (jogador as any)._lastRenderedLife;
  (jogador as any)._lastRenderedLife = jogador.life;

  const jHpClass = jogadorTomouDano ? "health-drop animate-width" : "animate-width";
  const jHpShake = jogadorTomouDano ? "shake-hit" : "";

  const jogadorManaPerc = Math.max(0, (jogador.mana / jogador.maxMana) * 100);
  const prevJogadorManaPerc = (jogador as any)._lastRenderedManaPerc ?? jogadorManaPerc;
  (jogador as any)._lastRenderedManaPerc = jogadorManaPerc;

  const jogadorEnergyPerc = Math.max(0, (jogador.energy / jogador.maxEnergy) * 100);
  const prevJogadorEnergyPerc = (jogador as any)._lastRenderedEnergyPerc ?? jogadorEnergyPerc;
  (jogador as any)._lastRenderedEnergyPerc = jogadorEnergyPerc;

  let sidebarHTML = `
    <div class="sidebar-panel">
      <div class="vertical-bars-container">
        <div class="mp-hud-container mp-vertical">
          <div class="mp-hud-fill-wrapper">
            <div class="mp-hud-fill bg-blue animate-width" style="width: ${jogadorManaPerc}%; --prev-width: ${prevJogadorManaPerc}%; --target-width: ${jogadorManaPerc}%;"></div>
          </div>
          <img src="sprites/mana-bar.png" class="mp-hud-frame">
        </div>
        <div class="hp-hud-container hp-vertical ${jHpShake}">
          <div class="hp-hud-fill-wrapper">
            <div class="hp-hud-fill ${jHpClass}" style="background-color: ${getConditionBarColor(jogador.condicoes, "#ff6b6b")}; width: ${jogadorVidaPerc}%; --prev-width: ${prevJogadorVidaPerc}%; --target-width: ${jogadorVidaPerc}%;"></div>
          </div>
          <img src="sprites/hp-bar.png" class="hp-hud-frame">
        </div>
        <div class="ep-hud-container ep-vertical">
          <div class="ep-hud-fill-wrapper">
            <div class="ep-hud-fill bg-yellow animate-width" style="width: ${jogadorEnergyPerc}%; --prev-width: ${prevJogadorEnergyPerc}%; --target-width: ${jogadorEnergyPerc}%;"></div>
          </div>
          <img src="sprites/energy-bar.png" class="ep-hud-frame">
        </div>
      </div>
      <div style="display:flex; justify-content: space-around; font-size:0.85rem; color:#fff; text-shadow: 1px 1px 0 #000; margin-top: -20px; z-index: 10;">
        <span style="color:#74c0fc;">💧 ${Math.round(jogador.mana)}/${Math.round(jogador.maxMana)}</span>
        <span style="color:#ff6b6b;">❤️ ${Math.round(jogador.life)}/${Math.round(jogador.maxLife)}</span>
        <span style="color:#fcc419;">⚡ ${Math.round(jogador.energy)}/${Math.round(jogador.maxEnergy)}</span>
      </div>
      
      <div class="character-sheet-box">
        <div class="char-info-row text-yellow">
          <span${tituloCalamidadeRun ? ` style="color:${COR_TITULO_CALAMIDADE};text-shadow:0 0 6px #000,0 0 2px ${COR_TITULO_CALAMIDADE};" title="${TITULO_CALAMIDADE}"` : ""}>${jogador.name} ${jogador.classe ? `[${jogador.classe}]` : ""} - Nv. ${jogador.level}${tituloCalamidadeRun ? `<br><small style="letter-spacing:1px;">☄ ${TITULO_CALAMIDADE}</small>` : ""}</span>
          <span style="color:#c2255c;">XP: ${jogador.experience}/${jogador.experienceToNextLevel}</span>
        </div>
        <div class="char-info-row text-yellow" style="margin-top: -5px;">
          <span>Gold: ${jogador.gold}G</span>
          <span style="color:${expedicaoAtiva.corTema};">Andar ${andarAtual}/${expedicaoAtiva.andares} • Sala ${salaAtual}/7</span>
        </div>
        <div class="char-info-row" style="margin-top: -6px; font-size: 0.82rem; color: #bbb;">
          <span>CRIT: ${(jogador.taxaCritica * 100).toFixed(1)}%</span>
          <span style="color:#a9e34b;" title="Materiais na sacola da expedição (50% perdidos se morrer)">🎒 Sacola: ${dropsColetadosNaRun.length} mat.</span>
        </div>
        
        <div class="char-stats-row" style="margin-top: 10px;">
          <div class="char-stat-col"><span class="text-red">STR</span><span>${jogador.strength}</span></div>
          <div class="char-stat-col"><span class="text-magenta">DEX</span><span>${jogador.dexterity}</span></div>
          <div class="char-stat-col"><span class="text-blue">INT</span><span>${jogador.intelligence}</span></div>
          <div class="char-stat-col"><span class="text-yellow">LUCK</span><span>${jogador.luck}</span></div>
          <div class="char-stat-col"><span class="text-cyan">DEF</span><span>${jogador.defense}</span></div>
        </div>
        
        <div class="char-equip-row" style="margin-top:10px;">
          <img src="sprites/sword-icon.png" style="width:16px;height:16px;">
          <span class="has-tooltip" style="cursor:help;">Arma: ${jogador.equippedWeapon ? nomeComRefino(jogador.equippedWeapon.name, jogador.refinosArmas[jogador.equippedWeapon.name] ?? 0, jogador.grausItens[jogador.equippedWeapon.name] ?? 0) : "Nenhuma"} (${jogador.danoComArma()} dano)
            ${jogador.equippedWeapon ? getWeaponTooltip(jogador.equippedWeapon) : ""}
          </span>
        </div>
        <div class="char-equip-row">
          <img src="sprites/shield-icon.png" style="width:16px;height:16px;">
          <span>${jogador.equippedArmor?.name || "Sem Armadura"}</span>
        </div>
        <div class="char-equip-row">
          <img src="sprites/acessory-icon.png" style="width:16px;height:16px;">
          <span>${jogador.equippedAccessories.length > 0 ? jogador.equippedAccessories.map(a => a.name).join(", ") : "Sem Acessório"}</span>
        </div>
        ${jogador.condicoes.length > 0 ? `<div style="margin-top:5px;">${getConditionIcons(jogador.condicoes)}</div>` : ""}
        ${jogador.skills.filter(s => s.tipo === "PASSIVA").length > 0 ? `
        <div style="margin-top:8px; padding-top:6px; border-top: 1px solid #333;">
          <span style="color:#888; font-size:0.85rem;">Passivas: </span>
          ${jogador.skills.filter(s => s.tipo === "PASSIVA").map(s => {
    const cor = s.raridade === "EPICA" ? "#cc5de8" : s.raridade === "LENDARIA" ? "#fcc419" : s.raridade === "RARA" ? "#339af0" : "#aaa";
    return `<span style="color:${cor}; font-size:0.85rem; margin-right:10px;" title="${s.descricao}">✨ ${s.nome}</span>`;
  }).join("")}
        </div>` : ""}
      </div>
    </div>
  `;

  // --- MAIN PANEL ---
  let mainPanelHTML = `<div class="main-panel">`;

  // Título Dinâmico da Expedição e Andar + Badge Retrô de Clima (Fase 4.2)
  const isCombat = estadoAtual === "BATALHA";
  jogador.emCombate = isCombat;
  const titleText = `${expedicaoAtiva.nome} — Andar ${andarAtual}`;
  const seloDif = dificuldadeAtiva > 0 ? `<div class="selo-dif-linha"><span class="selo-dif" style="color:${difAtiva().cor};border-color:${difAtiva().cor};">${difAtiva().nome}</span></div>` : "";
  mainPanelHTML += `<div class="floor-title" style="color: ${expedicaoAtiva.corTema};">${titleText}</div>${seloDif}${htmlRegrasDoAndar()}`;
  mainPanelHTML += renderBadgeClimaHTML(jogador, isCombat);

  mainPanelHTML += `<div class="main-content-box" style="border-color: ${expedicaoAtiva.corTema};">`;

  mainPanelHTML += `<div class="action-box ${isCombat ? "combat" : ""}">`;

  if (isCombat) {
    const tagElite = combateAtualIsElite && salaAtual !== 7 ? ` <span style="color:#fcc419;">[ELITE]</span>` : "";
    const mirando = alvoAtaqueSel !== null && contextoAlvo !== null && estadoAtual === "BATALHA" && !painelCombate && !painelHabilidades;
    if (mirando) {
      mainPanelHTML += `<div class="alvo-cab"><span class="event-title" style="font-size: 1.5rem; margin: 0; color:#ffd43b;">${contextoAlvo!.titulo}${tagElite}</span><span class="alvo-dica">clique no inimigo ou use [1–${inimigosAtuais.length}] / [↑↓]</span></div>`;
    } else {
      mainPanelHTML += `<div class="event-title" style="font-size: 1.5rem; margin-top: 0;">Combate${tagElite}</div>`;
    }
    inimigosAtuais.forEach((ini, idx) => {
      const vidaAtual = Math.max(0, Math.floor(ini.life));
      const porcentagemVida = Math.max(0, (ini.life / ini.maxLife) * 100);
      const prevPorcentagemVida = (ini as any)._lastRenderedVidaPerc ?? porcentagemVida;
      (ini as any)._lastRenderedVidaPerc = porcentagemVida;

      const tomouDano = (ini as any)._lastRenderedLife !== undefined && ini.life < (ini as any)._lastRenderedLife;
      (ini as any)._lastRenderedLife = ini.life;

      const podeMirar = mirando && ini.life > 0;
      const naMira = podeMirar && idx === alvoAtaqueSel;
      const prev = naMira ? contextoAlvo!.previa(ini, idx) : null;
      const pctDepois = prev && prev.dano !== null ? (prev.vidaDepois / ini.maxLife) * 100 : porcentagemVida;
      const tagLinha = podeMirar ? "button" : "div";
      mainPanelHTML += `
      <${tagLinha} class="enemy-health-row ${tomouDano ? 'shake-hit' : ''}${podeMirar ? " alvo-opcao" : ""}${naMira ? " na-mira" : ""}"${podeMirar ? ` data-alvo-idx="${idx}"` : ""}>
        <div class="enemy-name">${podeMirar ? `<span class="alvo-marca">${naMira ? "▶" : ""}</span>` : ""}(${idx + 1}) ${ini.name}${mirando ? (contextoAlvo!.marca?.(idx) ?? "") : ""}${renderTagMecanicaBossHTML(ini)}${ini.faseDificuldade === "ATIVA" ? ` <span class="tag-afixo" style="color:#ff6b6b;border-color:#ff6b6b;" title="2ª fase: golpe PESADO a cada 3 turnos">FASE II</span>` : ""}${renderTagsAfixosHTML(ini.afixos)}${formatarTagIntencao(ini, jogador.defense, jogador.danoSofridoMultiplier, intencaoOcultaNoBreu(ini, jogador))} <span style="font-size: 0.9em; margin-left: 5px; vertical-align: -1px;">${getConditionIcons(ini.condicoes)}</span></div>
        <div class="enemy-bar-wrapper">
          <div class="enemy-bar-fill ${tomouDano ? 'health-drop animate-width' : 'animate-width'}" style="background-color: ${getConditionBarColor(ini.condicoes, "#ff4b4b")}; width: ${porcentagemVida}%; --prev-width: ${prevPorcentagemVida}%; --target-width: ${porcentagemVida}%;"></div>
          ${prev && prev.dano !== null ? `<div class="enemy-bar-golpe" style="left:${pctDepois}%; width:${Math.max(0, porcentagemVida - pctDepois)}%;"></div>` : ""}
          <div class="enemy-bar-text">${vidaAtual}/${ini.maxLife}</div>
        </div>
        ${prev && (prev.dano !== null || prev.avisos.length > 0) ? `<div class="alvo-previa">
          ${prev.dano !== null ? `<span>Seu golpe: <b style="color:#ffd43b;">−${prev.dano}</b>${prev.danoCritico !== undefined ? ` <small>(crítico −${prev.danoCritico})</small>` : ""}</span>
          <span>Vida: ${prev.abate ? `<b class="alvo-abate">ABATE</b>` : `<b>${prev.vidaAntes ?? vidaAtual} → ${prev.vidaDepois}</b>`}</span>` : ""}
          ${prev.avisos.map(a => `<span style="color:#ff922b;">! ${a}</span>`).join("")}
        </div>` : ""}
      </${tagLinha}>
      `;
    });

    inimigosFugindo.forEach((ini) => {
      mainPanelHTML += `
      <div class="enemy-health-row" style="opacity: 0.5;">
        <div class="enemy-name" style="text-decoration: line-through;">(X) ${ini.name} <span style="color:#fcc419; margin-left: 10px;">(Fugiu de Medo!)</span></div>
        <div class="enemy-bar-wrapper">
          <div class="enemy-bar-fill" style="width: 0%"></div>
          <div class="enemy-bar-text" style="color: #fcc419;">FUGIU</div>
        </div>
      </div>
      `;
    });

    if (aliadosAtuais.length > 0) {
      mainPanelHTML += `<h4 style="color: #9c36b5; margin: 10px 0 5px 0;">Seus Aliados</h4>`;
      aliadosAtuais.forEach((aliado, idx) => {
        const vidaAtual = Math.max(0, Math.floor(aliado.life));
        const porcentagemVida = Math.max(0, (aliado.life / aliado.maxLife) * 100);
        const prevPorcentagemVida = (aliado as any)._lastRenderedVidaPerc ?? porcentagemVida;
        (aliado as any)._lastRenderedVidaPerc = porcentagemVida;

        const tomouDano = (aliado as any)._lastRenderedLife !== undefined && aliado.life < (aliado as any)._lastRenderedLife;
        (aliado as any)._lastRenderedLife = aliado.life;

        mainPanelHTML += `
        <div class="enemy-health-row ${tomouDano ? 'shake-hit' : ''}">
          <div class="enemy-name" style="color: #9c36b5;">[Aliado] ${aliado.name} <span style="font-size: 0.9em; margin-left: 5px; vertical-align: -1px;">${getConditionIcons(aliado.condicoes)}</span></div>
          <div class="enemy-bar-wrapper">
            <div class="enemy-bar-fill ${tomouDano ? 'health-drop animate-width' : 'animate-width'}" style="background-color: #9c36b5; width: ${porcentagemVida}%; --prev-width: ${prevPorcentagemVida}%; --target-width: ${porcentagemVida}%;"></div>
            <div class="enemy-bar-text">${vidaAtual}/${aliado.maxLife}</div>
          </div>
        </div>
        `;
      });
    }

    mainPanelHTML += `</div>`;
    mainPanelHTML += renderCombatTerminalHTML();
    if (logMensagem) {
      mainPanelHTML += `<div style="margin-bottom: 12px; font-size: 1.05rem; color: #ddd; text-align: center;">${logMensagem}</div>`;
    }

  } else if (estadoAtual === "RESUMO_BATALHA") {
    const contagemInimigos = battleSummary.inimigosDerrotados.reduce((acc, curr) => {
      acc[curr] = (acc[curr] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    let monstrosHTML = Object.entries(contagemInimigos).map(([nome, qtd]) => {
      return `<li style="color: #ff6b6b; margin-bottom: 5px;">💀 ${qtd}x ${nome}</li>`;
    }).join("");
    if (monstrosHTML === "") monstrosHTML = `<li style="color: #888;">Nenhum inimigo derrotado.</li>`;

    let dropsHTML = battleSummary.drops.map(d => {
      return `<li style="color: #a9e34b; margin-bottom: 5px;">✨ ${d}</li>`;
    }).join("");
    if (dropsHTML === "") dropsHTML = `<li style="color: #888;">Nenhum material recebido.</li>`;

    mainPanelHTML += `
      <div class="event-title" style="color: #ffd43b; margin-top: 0;">Batalha Vencida!</div>
      <div class="event-subtitle">Estatísticas do combate</div>
      <div style="display: flex; gap: 20px; justify-content: center; margin-top: 20px; text-align: left;">
        <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; border: 1px solid #444; flex: 1;">
           <h3 style="color: #ccc; margin-top:0; border-bottom: 1px solid #555; padding-bottom: 5px;">Criaturas Derrotadas</h3>
           <ul style="list-style: none; padding: 0; margin: 0;">${monstrosHTML}</ul>
        </div>
        <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; border: 1px solid #444; flex: 1;">
           <h3 style="color: #ccc; margin-top:0; border-bottom: 1px solid #555; padding-bottom: 5px;">Ganhos</h3>
           <ul style="list-style: none; padding: 0; margin: 0;">
              ${dropsHTML}
              <li style="color: #ffd43b; margin-top: 10px;">💰 +${battleSummary.ouroGanho} Ouro</li>
              <li style="color: #4dabf7;">🔵 +${battleSummary.xpGanho} XP</li>
              ${battleSummary.manaRecuperada > 0 || battleSummary.energiaRecuperada > 0 ? `<li style="color: #aaa;">💨 Fôlego: <span style="color:#74c0fc;">+${battleSummary.manaRecuperada} MP</span> / <span style="color:#fcc419;">+${battleSummary.energiaRecuperada} EP</span></li>` : ""}
           </ul>
        </div>
      </div>
    `;
    mainPanelHTML += `</div>`; // Close action-box
  } else if (estadoAtual === "LEVEL_UP_SCREEN") {
    mainPanelHTML += renderLevelUpHTML();
    mainPanelHTML += `</div>`; // Close action-box
  } else if (estadoAtual === "EVENTO_RECOMPENSA" && telaRecompensa) {
    mainPanelHTML += renderTelaRecompensaHTML();
    mainPanelHTML += `</div>`; // Close action-box
  } else if (estadoAtual === "ESCOLHA_SALA") {
    mainPanelHTML += renderEscolhaDestinoHTML();
    mainPanelHTML += `</div>`; // Close action-box
  } else if (estadoAtual === "UPGRADE_SKILLS" && opcoesUpgradeAtuais.length > 0) {
    mainPanelHTML += renderEvolucaoHTML();
    mainPanelHTML += `</div>`; // Close action-box
  } else {
    // Normal Log / Events
    if (["EVENTO_BOSS", "EVENTO_RECOMPENSA", "ESCOLHA_SALA", "EVENTO_FOGUEIRA", "EVENTO_ALTAR", "EVENTO_PORTAL", "EVENTO_MERCADOR", "EVENTO_MISTERIO", "UPGRADE_SKILLS"].includes(estadoAtual)) {
      let tituloEvento = "";
      let subtituloEvento = "";
      let iconeEvento = "";
      let corTituloEvento = "";
      if (estadoAtual === "EVENTO_BOSS") {
        const bossEntrada = inimigosAtuais[0];
        if (bossEntrada) {
          const cena = obterCenaEntradaBoss(bossEntrada);
          tituloEvento = cena.titulo;
          subtituloEvento = cena.subtitulo;
          corTituloEvento = cena.cor;
        } else {
          tituloEvento = "Cuidado!";
          subtituloEvento = "Uma presença esmagadora se aproxima...";
        }
        iconeEvento = "sprites/boss-sprite.png";
      } else if (estadoAtual === "EVENTO_RECOMPENSA") {
        tituloEvento = "Recompensa!"; subtituloEvento = "Você encontrou algo interessante.";
      } else if (estadoAtual === "UPGRADE_SKILLS") {
        tituloEvento = "Evolução!"; subtituloEvento = "Você aprimorou suas capacidades de combate.";
      }
      if (iconeEvento) {
        mainPanelHTML += `<div style="text-align: center;"><img src="${iconeEvento}" class="event-level-up-icon" alt="Event Icon"></div>`;
      }
      if (tituloEvento) {
        const styleCor = corTituloEvento ? ` style="margin-top: 0; color: ${corTituloEvento};"` : ` style="margin-top: 0;"`;
        mainPanelHTML += `<div class="event-title"${styleCor}>${tituloEvento}</div><div class="event-subtitle">${subtituloEvento}</div>`;
      }
    }

    if (logMensagem) {
      mainPanelHTML += `<div style="font-size: 1.25rem; line-height: 1.6; color: #ddd; text-align: center; margin: auto 0;">${logMensagem}</div></div>`;
    } else {
      mainPanelHTML += `</div>`;
    }
  }

  // Buttons rendering (if not LEVEL_UP_SCREEN, which has its own layout)
  const emEvolucao = estadoAtual === "UPGRADE_SKILLS" && opcoesUpgradeAtuais.length > 0;
  if (estadoAtual === "BATALHA" && painelHabilidades) {
    mainPanelHTML += renderPainelHabilidadesHTML();
  } else if (estadoAtual === "BATALHA" && painelCombate) {
    mainPanelHTML += renderPainelCombateHTML();
  } else if (estadoAtual === "BATALHA" && alvoAtaqueSel !== null && contextoAlvo !== null) {
    const alvoNome = inimigosAtuais[alvoAtaqueSel]?.name ?? "";
    mainPanelHTML += `<div class="action-buttons-container">
      <div class="btn-action-container"><button class="action-btn-styled alvo-confirmar" id="btn-alvo-atacar"><span class="key-hint" style="color: #a9e34b; margin-right: 5px;">(Enter)</span> ${contextoAlvo.rotuloConfirmar} ${alvoNome}</button></div>
      <div class="btn-action-container"><button class="action-btn-styled" id="btn-alvo-voltar"><span class="key-hint" style="color: #a9e34b; margin-right: 5px;">(Esc)</span> Voltar</button></div>
    </div>`;
  } else if (estadoAtual !== "LEVEL_UP_SCREEN" && estadoAtual !== "ESCOLHA_SALA" && !emEvolucao) {
    mainPanelHTML += `<div class="action-buttons-container">`;
    opcoesAcao.forEach((opcao, idx) => {
      mainPanelHTML += `<div class="btn-action-container">
        <button class="action-btn-styled" id="btn-acao-${idx}">
          <span class="key-hint" style="color: #a9e34b; margin-right: 5px;">(${idx + 1})</span> ${opcao.texto}
        </button>
        ${opcao.descricao ? `<div class="btn-tooltip">${opcao.descricao}</div>` : ""}
      </div>`;
    });
    mainPanelHTML += `</div>`;
  }

  mainPanelHTML += `</div>`; // Close main-content-box

  app.innerHTML = `<div class="game-layout">${sidebarHTML}${mainPanelHTML}</div>`;

  // Event Listeners
  opcoesAcao.forEach((opcao, idx) => {
    document.getElementById(`btn-acao-${idx}`)!.onclick = opcao.acao;
  });
  const btnBolso = document.getElementById("btn-bolso-diario");
  if (btnBolso && (estadoAtual === "ESCOLHA_SALA" || estadoAtual === "EVENTO_FOGUEIRA")) {
    const origemAtual = estadoAtual;
    btnBolso.onclick = () => abrirDiario(origemAtual);
  }

  if (estadoAtual === "BATALHA" && alvoAtaqueSel !== null && contextoAlvo !== null) {
    document.querySelectorAll<HTMLElement>("[data-alvo-idx]").forEach(el => {
      el.onclick = () => {
        const i = Number(el.dataset.alvoIdx);
        if (i === alvoAtaqueSel) confirmarAlvoAtaque(i);
        else { alvoAtaqueSel = i; playSfx("hover"); render(); }
      };
    });
    document.getElementById("btn-alvo-atacar")!.onclick = () => confirmarAlvoAtaque();
    document.getElementById("btn-alvo-voltar")!.onclick = cancelarAlvoAtaque;
  }

  window.onkeydown = (e) => {
    if (!document.getElementById("parry-overlay") && (e.code === "Space" || e.key === "Enter") && isTyping) {
      e.preventDefault();
      finalizarTypewriterImediato();
      return;
    }
    if (estadoAtual === "BATALHA" && alvoAtaqueSel !== null && contextoAlvo !== null && !document.getElementById("parry-overlay")) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); moverMiraAtaque(1); return; }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); moverMiraAtaque(-1); return; }
      if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); confirmarAlvoAtaque(); return; }
      if (e.key === "Escape" || e.key === "Backspace") { e.preventDefault(); cancelarAlvoAtaque(); return; }
      const n = parseInt(e.key) - 1;
      if (n >= 0 && inimigosAtuais[n] && inimigosAtuais[n]!.life > 0) {
        if (n === alvoAtaqueSel) confirmarAlvoAtaque(n);
        else { alvoAtaqueSel = n; playSfx("hover"); render(); }
      }
      return;
    }
    if (!document.getElementById("parry-overlay") && e.key.toLowerCase() === "d" && (estadoAtual === "ESCOLHA_SALA" || estadoAtual === "EVENTO_FOGUEIRA")) {
      e.preventDefault();
      abrirDiario(estadoAtual);
      return;
    }
    const num = parseInt(e.key) - 1;
    if (num >= 0 && num < opcoesAcao.length) {
      document.getElementById(`btn-acao-${num}`)?.click();
    }
  };

  if (estadoAtual === "BATALHA" && painelHabilidades) ligarPainelHabilidades();
  if (estadoAtual === "EVENTO_RECOMPENSA" && telaRecompensa) ligarCartasRecompensa();
  if (estadoAtual === "BATALHA" && painelCombate && !painelHabilidades) ligarPainelCombate();
  if (emEvolucao) ligarEvolucao();
  if (estadoAtual === "LEVEL_UP_SCREEN") ligarTeclasLevelUp();
}

// Lógica do Jogo
function iniciarNovaRun() {
  resetRunStats();
  clearCombatLog();
  dropsColetadosNaRun = [];
  armasEncontradasNaRun = [];
  consumiveisEncontradosNaRun = [];
  equipamentosEncontradosNaRun = [];
  consumiveisLevadosNaRun = [];
  salvarLoadout({ arma: "Espada Quebrada", armadura: "Robes Rasgados", acessorios: ["Sem Acessório", "Sem Acessório", "Sem Acessório"], itemSeguro: undefined });
  jogador = new mainCharacter("Herói", 15, 100, 100, 100, 0, 0, 0, 0, 0);
  iniciarClimaExpedicao(expedicaoAtiva.id);
  registrarExpedicaoVisitada(expedicaoAtiva.id);
  raioNegroStack = 0;
  setParryWindowBonus(0);
  const saveMarcos = lerSave();
  enemy.multDanoContraChefes = temCacadorDeChefes(saveMarcos) ? 1 + BONUS_DANO_CHEFES : 1;
  multJanelaBaseRun = (temIntocavel(saveMarcos) ? MULT_JANELA_INTOCAVEL : 1) * difAtiva().multJanelaDourada;
  setMultJanelaDourada(multJanelaBaseRun);
  setRupturaAtual(difAtiva().ruptura);
  setMultVelocidadeDefesa(difAtiva().multVelocidadeDefesa);
  enemy.multDanoJogador = 1;
  enemy.multDanoSala = 1;
  ecosUltimoChefe = 0;
  despertarPendente = 0;
  modoDespertar = false;
  runaGarantidaPendente = temPesadeloVencido(saveMarcos);
  tituloCalamidadeRun = temCalamidadeVencida(saveMarcos);
  setFaseTresSoberanos(difAtiva().faseTresChefeFinal);
  andarDosAgouros = 0;
  definirAgourosDoAndar([]);
  definirMultMarca(1);
  rerrolagensCartasRestantes = temEnciclopediaViva(saveMarcos) ? 1 : 0;
  cartaInicialDesbravador = false;
  danoNoChefeFinal = false;
  furiaPenalidade = false;
  furiaPenalidadeAtiva = false;
  furiaSkipouPrimeiroTurno = false;
  primeiroTurnoDoCombate = true;
  primeiraSalaCombate = true;
  for (const s of jogador.skills) if (s instanceof RenascerDasCinzas) { s.usadoNoCombate = false; s.segundoUsoNoCombate = false; }
  assassinoCritou = false;
  descricoesUsadasNaRun = new Set();
  altaresPegosNaRun = new Set();
  reliquiasCompradasNaRun = new Set();
  andarAtual = 1;
  salaAtual = 0;
  estadoAtual = "SELECAO_LOADOUT";
  render();
}

/**
 * Fase 5: aplica Juramentos e Runas no herói recém-criado (depois da classe e do loadout).
 * Devolve true se sobrou nível ou ponto de atributo para distribuir na tela de level up.
 */
function aplicarMetaNoInicioDaRun(): boolean {
  const save = lerSave();
  const b = bonusJuramentos(save.juramentos ?? {});
  const loadout = lerLoadout();
  const itens = [loadout.arma, loadout.armadura, ...loadout.acessorios].filter(n => n && n !== "Sem Acessório");
  jogador.runas = somarRunas(itens, save.encaixes ?? {}, save.graus ?? {});
  jogador.bonusDanoCritico = b.bonusDanoCritico;
  jogador.multCuraPocao = b.multPocao;
  enemy.multDanoJogador = b.multDano * (1 + RUNA_FURIA * (jogador.runas.FURIA ?? 0));

  const multVida = b.multVida + RUNA_BASTIAO * (jogador.runas.BASTIAO ?? 0);
  if (multVida > 1) {
    jogador.maxLife = Math.floor(jogador.maxLife * multVida);
    jogador.life = jogador.maxLife;
  }
  setRupturaAtual(Math.max(0, difAtiva().ruptura - b.reducaoRuptura));
  for (let i = 0; i < b.pocoesIniciais; i++) jogador.inventory.push("Poção de Cura");

  for (let i = 0; i < b.niveisIniciais; i++) {
    jogador.experience = jogador.experienceToNextLevel;
    jogador.levelUp();
  }
  if (b.niveisIniciais > 0) {
    jogador.life = jogador.maxLife; jogador.energy = jogador.maxEnergy; jogador.mana = jogador.maxMana;
    skillsPendenteDeEscolha = b.niveisIniciais;
    opcoesHabilidadesAtuais = [];
  }
  jogador.pontosDeAtributo += b.pontosIniciais;
  return b.niveisIniciais > 0 || b.pontosIniciais > 0;
}

function aplicarLoadoutAoJogador() {
  const loadout = lerLoadout();
  jogador.weaponInventory = [listaArmas["Espada Quebrada"]!];
  const arma = listaArmas[loadout.arma];
  if (arma) {
    jogador.equippedWeapon = arma;
    if (!jogador.weaponInventory.includes(arma)) jogador.weaponInventory.push(arma);
  }
  jogador.grausItens = lerGraus();
  const armadura = listaArmaduras[loadout.armadura];
  if (armadura) jogador.equiparArmadura(comGrauArmadura(armadura, jogador.grausItens[armadura.name] ?? 0));
  loadout.acessorios.forEach(accName => {
    const acessorio = listaAcessorios[accName];
    if (acessorio) jogador.equiparAcessorio(comGrauAcessorio(acessorio, jogador.grausItens[acessorio.name] ?? 0));
  });
  jogador.inventory = [...consumiveisLevadosNaRun];
  jogador.refinosArmas = lerRefinos();
}

// ---------------------------------------------------------------------
// Fase 4 das dificuldades: Agouros, Marca da Calamidade, Névoa Arcana
// ---------------------------------------------------------------------

let multJanelaBaseRun = 1;
/** Ecos ganhos no último chefe de andar (exibidos na tela de recompensa). */
let ecosUltimoChefe = 0;
let andarDosAgouros = 0;
let turnosMareCaotica = 0;
/** Avisos de Agouro guardados até o próximo combate (gerarInimigos limpa o log). */
let avisosAgourosPendentes: string[] = [];
const custosOriginaisSkill = new WeakMap<Habilidade, { mana: number | undefined; energia: number | undefined }>();

/** Aplica (ou desfaz) a Névoa Arcana nos custos das habilidades do jogador. Idempotente. */
function sincronizarCustosNevoa() {
  for (const s of jogador.skills) {
    let orig = custosOriginaisSkill.get(s);
    if (!orig) { orig = { mana: s.custoMana, energia: s.custoEnergia }; custosOriginaisSkill.set(s, orig); }
    if (orig.mana !== undefined) s.custoMana = custoComNevoa(orig.mana);
    if (orig.energia !== undefined) s.custoEnergia = custoComNevoa(orig.energia);
  }
}

/** Marca da Calamidade: +X% de dano inimigo por sala do andar sem o chefe derrotado. */
function atualizarMarcaCalamidade() {
  const m = difAtiva().marcaCalamidade;
  definirMultMarca(m > 0 ? 1 + m * Math.max(0, salaAtual) : 1);
  // Relíquia Coroa do Eclipse: +4% de dano por sala do andar
  const coroa = jogador?.equippedAccessories.some(a => a.name === "Coroa do Eclipse");
  enemy.multDanoSala = coroa ? 1 + RELIQUIA_COROA_POR_SALA * Math.max(0, salaAtual) : 1;
}

function qtdAgourosNoAndar(andar: number): number {
  if (!difAtiva().agouros) return 0;
  return andar >= 6 ? 2 : 1;
}

/** Na primeira vez em cada andar: sorteia os Agouros e reaplica as regras que dependem deles. */
function prepararAndarSeNecessario() {
  if (andarDosAgouros === andarAtual) return;
  andarDosAgouros = andarAtual;
  const agouros = sortearAgouros(qtdAgourosNoAndar(andarAtual));
  definirAgourosDoAndar(agouros);
  setMultJanelaDourada(multJanelaBaseRun * (temAgouro("ECLIPSE") ? MULT_JANELA_ECLIPSE : 1));
  sincronizarCustosNevoa();
  atualizarMarcaCalamidade();
  avisosAgourosPendentes = agouros.map(id => `! ☾ Agouro do andar ${andarAtual}: ${AGOUROS[id].nome}. ${AGOUROS[id].dica}`);
}

/** Linha de Agouros + Marca exibida abaixo do selo de dificuldade. */
function htmlRegrasDoAndar(): string {
  const partes: string[] = [];
  if (estadoAndar.agouros.length > 0) partes.push(renderTagsAgourosHTML(estadoAndar.agouros));
  if (estadoAndar.multMarca > 1) {
    const pct = Math.round((estadoAndar.multMarca - 1) * 100);
    partes.push(`<span class="tag-agouro tag-marca" title="Marca da Calamidade: inimigos causam +${pct}% de dano até o chefe do andar cair.">✷ Marca +${pct}%</span>`);
  }
  return partes.length ? `<div class="agouros-linha">${partes.join("")}</div>` : "";
}

function avancarSala() {
  resetBattleSummary();
  if (salaAtual === 7) {
    salaAtual = 1;
    andarAtual++;
    atualizarAndarMax(andarAtual);
    registrarChegadaAndar(andarAtual, expedicaoAtiva.id, dificuldadeAtiva);
    atualizarLog(`Você avançou para o andar ${andarAtual}, Sala 1!`);
  } else {
    salaAtual++;
    atualizarLog(`Você avançou para a sala ${salaAtual} do andar ${andarAtual}.`);
  }
  if (salaAtual === 1) historicoAndar = [];
  prepararAndarSeNecessario();
  atualizarMarcaCalamidade();
  if (salaAtual === 7) historicoAndar[7] = "BOSS";
  else if (!historicoAndar[salaAtual]) historicoAndar[salaAtual] = combateAtualIsElite ? "ELITE" : "COMBATE";
  const msgClimaSala = registrarAvancoSalaClima(jogador, false);
  gerarInimigos();
  if (msgClimaSala) pushCombatLog(`! ${msgClimaSala}`);
}

/** XP/ouro do inimigo vêm dos atributos-base (sem a escala de andar) — ver balance.ts. */
function aplicarRecompensa(ini: enemy, atkBase: number, hpBase: number) {
  const r = recompensaInimigo(atkBase, hpBase, andarAtual);
  const dif = difAtiva();
  ini.xpReward = Math.floor(r.xp * dif.xp);
  ini.goldReward = Math.floor(r.ouro * dif.ouro * (temAgouro("GANANCIA") ? MULT_OURO_GANANCIA : 1));
}

function gerarInimigos() {
  primeiraSalaCombate = true;
  assassinoCritou = false;
  inimigosAtuais = [];
  inimigosFugindo = [];
  clearCombatLog();
  turnosMareCaotica = 0;
  sincronizarCustosNevoa();
  for (const aviso of avisosAgourosPendentes) pushCombatLog(aviso);
  avisosAgourosPendentes = [];
  if (difAtiva().marcaCalamidade > 0 && estadoAndar.multMarca > 1) {
    pushCombatLog(`! ✷ Marca da Calamidade: inimigos causam +${Math.round((estadoAndar.multMarca - 1) * 100)}% de dano nesta sala.`);
  }
  if (salaAtual === 7) {
    playMusic("boss");
    danoNoChefeFinal = false;
    const lista = getBossesPorAndar()[andarAtual];
    if (lista) {
      const bossName = lista[Math.floor(Math.random() * lista.length)]!;
      const bossObj = battleEnemies[bossName as keyof typeof battleEnemies] || { attackPower: 20, life: 80 };

      const fatorEscalaATK = fatorAtaqueAndar(andarAtual);
      const fatorEscalaHP = fatorVidaAndar(andarAtual);
      const atkBaseBoss = bossObj.attackPower * 1.3 * multiplicadorStatusInimigos;
      const hpBaseBoss = bossObj.life * 2.0 * multiplicadorStatusInimigos;
      const finalATK = Math.floor(atkBaseBoss * fatorEscalaATK * difAtiva().ataque);
      const finalHP = Math.floor(hpBaseBoss * fatorEscalaHP * difAtiva().vida);

      const boss = new enemy(bossName, finalATK, finalHP, true);
      aplicarRecompensa(boss, atkBaseBoss, hpBaseBoss);
      if (difAtiva().faseChefes && andarAtual < expedicaoAtiva.andares) boss.faseDificuldade = "ESPERA";
      inimigosAtuais.push(boss);
      registrarMonstroNoDiario(bossName);

      const escoltas = inicializarBossNoCombate(boss, jogador, (nomeEscolta, multAtk, multHp) => {
        const escATK = Math.max(10, Math.floor(finalATK * multAtk));
        const escHP = Math.max(25, Math.floor(finalHP * multHp));
        registrarMonstroNoDiario(nomeEscolta);
        const escolta = new enemy(nomeEscolta, escATK, escHP, false);
        aplicarRecompensa(escolta, atkBaseBoss * multAtk, hpBaseBoss * multHp);
        return escolta;
      });
      escoltas.forEach((esc) => inimigosAtuais.push(esc));
    }
  } else {
    playMusic("dungeon");
    let listaInimigos = getMonstrosPorAndar()[andarAtual] || ["Goblin"];
    const temDescricaoEspecifica = salaEscolhidaDescricao && salaEscolhidaDescricao.inimigosRelacionados && salaEscolhidaDescricao.inimigosRelacionados.length > 0;

    const monstrosParaSpawnar: string[] = temDescricaoEspecifica
      ? salaEscolhidaDescricao!.inimigosRelacionados
      : Array.from({ length: Math.floor(Math.random() * 3) + 1 }, () => listaInimigos[Math.floor(Math.random() * listaInimigos.length)]!);

    for (const monstro of monstrosParaSpawnar) {
      const obj = battleEnemies[monstro] ?? { attackPower: 10, life: 30 };

      const eliteMultATK = combateAtualIsElite ? 1.5 : 1.0;
      const eliteMultHP = combateAtualIsElite ? 1.5 : 1.0;
      const atkBase = obj.attackPower * multiplicadorStatusInimigos * eliteMultATK;
      const hpBase = obj.life * multiplicadorStatusInimigos * eliteMultHP;

      const finalATK = Math.floor(atkBase * fatorAtaqueAndar(andarAtual) * difAtiva().ataque);
      const finalHP = Math.floor(hpBase * fatorVidaAndar(andarAtual) * difAtiva().vida);

      const novoInimigo = new enemy(monstro, finalATK, finalHP, false);
      aplicarRecompensa(novoInimigo, atkBase, hpBase);
      novoInimigo.isElite = combateAtualIsElite;
      const qtdAfixos = combateAtualIsElite ? difAtiva().afixosElite : Math.random() < difAtiva().chanceAfixoComum ? 1 : 0;
      novoInimigo.afixos = sortearAfixos(qtdAfixos);
      inimigosAtuais.push(novoInimigo);
      registrarMonstroNoDiario(monstro);
    }
  }

  salaEscolhidaDescricao = null;
  prepararBreuCombate(inimigosAtuais);
  jogador.emCombate = true;
  pushCombatLog(`> Encontro iniciado: ${inimigosAtuais.map(i => i.name).join(", ")}!`);

  estadoAtual = "BATALHA";
  if (furiaPenalidade) {
    furiaPenalidadeAtiva = true;
    furiaPenalidade = false;
    furiaSkipouPrimeiroTurno = false;
  } else {
    furiaPenalidadeAtiva = false;
    furiaSkipouPrimeiroTurno = false;
  }

  primeiroTurnoDoCombate = true;
  for (const s of jogador.skills) if (s instanceof RenascerDasCinzas) { s.usadoNoCombate = false; s.segundoUsoNoCombate = false; }

  if (salaAtual === 7) {
    estadoAtual = "EVENTO_BOSS";
    const bossPrincipal = inimigosAtuais[0];
    logMensagem = bossPrincipal
      ? obterCenaEntradaBoss(bossPrincipal).texto
      : `O ar fica pesado... O Boss apareceu!`;
    opcoesAcao = [
      {
        texto: "Enfrentar",
        acao: () => {
          estadoAtual = "BATALHA";
          atualizarLog(`O combate contra ${inimigosAtuais[0]?.name} começou!`);
          menuBatalhaPrincipal(true);
        }
      }
    ];
    render();
  } else {
    estadoAtual = "BATALHA";
    menuBatalhaPrincipal(true);
  }
}

let extracaoJaConsolidada = false;

function consolidarExtracaoVitoriosa(tipoResultado: "VITÓRIA" | "FUGA") {
  if (extracaoJaConsolidada) return;
  extracaoJaConsolidada = true;

  runStats.resultado = tipoResultado;
  runStats.ouroExtraido = jogador.gold;
  runStats.ouroPerdido = 0;
  adicionarGold(jogador.gold);

  dropsColetadosNaRun.forEach((d) => {
    adicionarDrop(d);
    registrarItemVisto(d);
  });
  runStats.materiaisSalvos = [...dropsColetadosNaRun];
  runStats.materiaisPerdidos = [];

  armasEncontradasNaRun.forEach((wName) => {
    adicionarArmaExtra(wName);
    registrarGrauItem(wName, dificuldadeAtiva);
    registrarItemVisto(wName);
  });
  consumiveisEncontradosNaRun.forEach((cName) => {
    adicionarConsumivelExtra(cName);
    registrarItemVisto(cName);
  });
  equipamentosEncontradosNaRun.forEach((eq) => {
    if (eq.tipo === "armadura") adicionarArmaduraExtra(eq.nome);
    else adicionarAcessorioExtra(eq.nome);
    registrarGrauItem(eq.nome, dificuldadeAtiva);
    registrarItemVisto(eq.nome);
  });
  runStats.itensExtraidos = [...armasEncontradasNaRun, ...consumiveisEncontradosNaRun, ...equipamentosEncontradosNaRun.map(e => e.nome)];
  runStats.itensPerdidos = [];

  jogador.removerEquipamentos();
}

function menuBatalhaPrincipal(inicioDeNovoTurno: boolean = true) {
  alvoAtaqueSel = null;
  contextoAlvo = null;
  painelHabilidades = null;
  painelCombate = null;
  extracaoJaConsolidada = false;
  jogador.sincronizarPassivas();

  if (jogador.life <= 0) tentarRenascer();
  if (jogador.life <= 0) {
    playSfx("derrota");
    runStats.resultado = "MORTE";
    runStats.andarDaMorte = andarAtual;
    runStats.salaDaMorte = salaAtual;
    runStats.mortoPor = inimigosAtuais.map(i => i.name).join(", ");
    estadoAtual = "ESTATISTICAS_RUN";
    opcoesAcao = [{ texto: "Ver Relatório", acao: () => render() }];

    // Regra Hardcore: Salva 50% do Ouro
    const goldGanho = Math.floor(jogador.gold / 2);
    const goldPerdido = jogador.gold - goldGanho;
    runStats.ouroExtraido = goldGanho;
    runStats.ouroPerdido = goldPerdido;
    if (goldGanho > 0) adicionarGold(goldGanho);

    // Regra Hardcore: Salva 50% dos Materiais (Drops) coletados na run
    const dropsEmbaralhados = [...dropsColetadosNaRun].sort(() => Math.random() - 0.5);
    const qtdDropsSalvos = Math.floor(dropsEmbaralhados.length / 2);
    const dropsSalvos = dropsEmbaralhados.slice(0, qtdDropsSalvos);
    const dropsPerdidos = dropsEmbaralhados.slice(qtdDropsSalvos);
    dropsSalvos.forEach((d) => {
      adicionarDrop(d);
      registrarItemVisto(d);
    });
    runStats.materiaisSalvos = dropsSalvos;
    runStats.materiaisPerdidos = dropsPerdidos;

    // Perda APENAS dos itens levados no Loadout (NUNCA apaga o estoque guardado no Lobby!)
    const armadurasBasicas = ["Robes Rasgados", "Vestes de Couro"];
    const acessoriosBasicos = ["Sem Acessório", "Amuleto da Vitalidade", "Anel da Força", "Anel da Sorte"];
    const loadoutAtual = lerLoadout();
    // Calamidade: o Espaço Seguro não funciona.
    const isSeguro = (itemName: string) => (difAtiva().espacoSeguro && loadoutAtual.itemSeguro === itemName && andarAtual <= 6);
    const itensPerdidosLog: string[] = [];

    if (loadoutAtual.arma && loadoutAtual.arma !== "Espada Quebrada" && !isSeguro(loadoutAtual.arma)) {
      removerItemExtra(loadoutAtual.arma);
      itensPerdidosLog.push(loadoutAtual.arma);
    }
    if (loadoutAtual.armadura && !armadurasBasicas.includes(loadoutAtual.armadura) && !isSeguro(loadoutAtual.armadura)) {
      removerItemExtra(loadoutAtual.armadura);
      itensPerdidosLog.push(loadoutAtual.armadura);
    }
    loadoutAtual.acessorios.forEach((accName: string) => {
      if (!acessoriosBasicos.includes(accName) && !isSeguro(accName)) {
        removerItemExtra(accName);
        itensPerdidosLog.push(accName);
      }
    });

    // Poções que foram empacotadas no Loadout e não bebidas também são perdidas na morte
    consumiveisLevadosNaRun.forEach((cName) => {
      if (removerConsumivelExtra(cName)) {
        itensPerdidosLog.push(cName);
      }
    });
    consumiveisLevadosNaRun = [];

    // Armas e poções achadas durante a run também são perdidas
    itensPerdidosLog.push(...armasEncontradasNaRun, ...consumiveisEncontradosNaRun, ...equipamentosEncontradosNaRun.map(e => e.nome));
    runStats.itensPerdidos = itensPerdidosLog;

    furiaPenalidade = false;
    furiaPenalidadeAtiva = false;
    jogador.removerEquipamentos();
    atualizarLog(`Você tombou em combate! Resgatou ${goldGanho}G e ${dropsSalvos.length}/${dropsColetadosNaRun.length} materiais.`);
    playMusic("title");
    return;
  }

  inimigosAtuais = inimigosAtuais.filter(i => i.life > 0);
  if (inimigosAtuais.length === 0) {
    vencerBatalha();
    return;
  }

  garantirIntencoes();

  if (inicioDeNovoTurno) {
    const vidaAntesCondicoes = jogador.life;
    jogador.processarCondicoesInicioTurno();
    if (jogador.life < vidaAntesCondicoes && emChefeFinal()) danoNoChefeFinal = true;
    if (jogador.life <= 0) {
      menuBatalhaPrincipal(false);
      return;
    }

    const caido = jogador.condicoes.find(c => c.nome === "Caído");
    if (caido) {
      opcoesAcao = [
        {
          texto: "Levantar (Gasta o turno)", acao: () => {
            pushCombatLog(`> Você gastou o turno se levantando do chão.`);
            atualizarLog("Você gasta seu turno se levantando do chão.", () => {
              jogador.condicoes = jogador.condicoes.filter(c => c.nome !== "Caído");
              setTimeout(() => turnoInimigo(), 600);
            });
          }
        }
      ];
      let avisos = "Você está caído! Levante-se antes de agir.";
      if (furiaPenalidadeAtiva) avisos += " ⚠️ -15% dano (ressaca da Fúria)";
      atualizarLog(avisos);
      render();
      return;
    }

    const paralisado = jogador.condicoes.find(c => c.nome === "Paralisado" || c.nome === "Atordoado");
    if (paralisado) {
      pushCombatLog(`! ⚡ Você está ${paralisado.nome.toLowerCase()} e perdeu o turno!`);
      atualizarLog(`Você está ${paralisado.nome.toLowerCase()} e não pode agir!`, () => {
        setTimeout(() => turnoInimigo(), 700);
      });
      return;
    }

    if (furiaPenalidadeAtiva && !furiaSkipouPrimeiroTurno) {
      furiaSkipouPrimeiroTurno = true;
      pushCombatLog(`! 💢 Exaustão da Fúria Descontrolada: 1º turno perdido!`);
      atualizarLog("💢 A exaustão da Fúria Descontrolada te impede de agir no primeiro turno!", () => {
        setTimeout(() => turnoInimigo(), 700);
      });
      return;
    }
  }

  let avisos = "";
  if (furiaPenalidadeAtiva) avisos += " ⚠️ -15% dano (ressaca da Fúria)";
  if (jogador.activeBuffs.some(b => b.name === "Fúria Descontrolada")) avisos += " 🔥 CRÍTICO GARANTIDO";

  opcoesAcao = [
    { texto: "Atacar", acao: () => escolherAlvoAtaque() },
    { texto: "Habilidades", acao: () => menuHabilidades() },
    { texto: "Inventário", acao: () => menuInventario() }
  ];
  if (avisos) atualizarLog(avisos);
  render();
}

// =================================================================
// PAINÉIS DE COMBATE — Inventário, Troca de Arma e Consumíveis
// =================================================================
type PainelCombate = "INVENTARIO" | "ARMAS" | "ITENS" | null;
let painelCombate: PainelCombate = null;
const CONSUMIVEIS = listaConsumiveis as Record<string, IConsumivel>;

const ORDEM_ESCALA = "SABCDE";
type CategoriaConsumivel = "RECUPERAR" | "FORTALECER" | "ATACAR";
const CATEGORIA_CONSUMIVEL: Record<string, CategoriaConsumivel> = {
  "Poção de Cura": "RECUPERAR", "Poção de Cura Gradual": "RECUPERAR", "Poção de Mana": "RECUPERAR", "Poção de Energia": "RECUPERAR",
  "Poção de Força": "FORTALECER", "Poção de Armadura": "FORTALECER",
  "Fogo Líquido": "ATACAR",
};
const INFO_CATEGORIA_CONSUMIVEL: Record<CategoriaConsumivel, { nome: string; sub: string; cor: string }> = {
  RECUPERAR: { nome: "Recuperar", sub: "vida · mana · energia", cor: "#ff8787" },
  FORTALECER: { nome: "Fortalecer", sub: "efeitos temporários", cor: "#69db7c" },
  ATACAR: { nome: "Atacar", sub: "pede um alvo", cor: "#ff922b" },
};

function categoriaConsumivel(item: IConsumivel): CategoriaConsumivel {
  return CATEGORIA_CONSUMIVEL[item.name] ?? (item.requiresTarget ? "ATACAR" : "FORTALECER");
}

function corConsumivel(nome: string): string {
  if (nome.includes("Mana")) return "#74c0fc";
  if (nome.includes("Energia")) return "#fcc419";
  const item = CONSUMIVEIS[nome];
  return item ? INFO_CATEGORIA_CONSUMIVEL[categoriaConsumivel(item)].cor : "#bbbbbb";
}

/** Consumíveis do inventário agrupados por nome, na ordem em que aparecem. */
function consumiveisAgrupados(): { item: IConsumivel; qtd: number }[] {
  const mapa = new Map<string, number>();
  jogador.inventory.forEach(n => mapa.set(n, (mapa.get(n) ?? 0) + 1));
  return [...mapa.entries()]
    .map(([nome, qtd]) => ({ item: CONSUMIVEIS[nome]!, qtd }))
    .filter(g => !!g.item);
}

/** "STR C · DEX D": escalas relevantes da arma (ignora E), da melhor para a pior. */
function escalaArmaTexto(a: IWeapons): string {
  const s = a.scaling;
  const pares: [string, ScalingGrade | undefined][] = [["STR", s.strength], ["DEX", s.dexterity], ["INT", s.intelligence], ["LUCK", s.luck]];
  const base = pares
    .filter((p): p is [string, ScalingGrade] => !!p[1] && p[1] !== "E")
    .sort((x, y) => ORDEM_ESCALA.indexOf(x[1]) - ORDEM_ESCALA.indexOf(y[1]))
    .map(([r, g]) => `${r} ${g}`).join(" · ") || "sem escala";
  const req = textoRequisito(a);
  return req ? `${base} · ${req}` : base;
}

/** Dano por ataque básico com esta arma, usando os atributos, passivas e refino atuais. */
function danoRealDaArma(arma: IWeapons): number {
  const refino = multiplicadorRefino(jogador.refinosArmas[arma.name] ?? 0);
  const grau = multiplicadorGrauArma(jogador.grausItens[arma.name] ?? 0);
  return Math.max(1, Math.floor((arma.calcularDano(jogador) + jogador.bonusDanoFixo) * jogador.multDanoArma * refino * grau));
}

function intencoesInimigasHTML(): string {
  const vivos = inimigosAtuais.filter(i => i.life > 0);
  if (vivos.length === 0) return "";
  return vivos.map(i => `${i.name}${formatarTagIntencao(i, jogador.defense, jogador.danoSofridoMultiplier, intencaoOcultaNoBreu(i, jogador))}`).join(" · ");
}

// ---------- Menu de Inventário (resumo em blocos) ----------
function menuInventario() {
  painelCombate = "INVENTARIO";
  opcoesAcao = [
    { texto: "Trocar Arma", acao: () => menuTrocarArma() },
    { texto: "Usar Item", acao: () => menuUsarConsumivel() },
    { texto: "Voltar", acao: () => menuBatalhaPrincipal(false) }
  ];
  render();
}

function renderInventarioHTML(): string {
  const atual = jogador.equippedWeapon;
  const danoAtual = danoRealDaArma(atual);
  const outras = jogador.weaponInventory.filter(a => a.name !== atual.name);
  const melhor = outras.map(a => ({ a, d: danoRealDaArma(a) })).sort((x, y) => y.d - x.d)[0];
  const grupos = consumiveisAgrupados();
  const totalItens = jogador.inventory.length;

  const blocoMelhor = melhor
    ? `<span class="inv-rot">MELHOR NA MOCHILA</span>
       <span class="inv-linha"><span style="color:${COR_RARIDADE[melhor.a.raridade]};">${melhor.a.name}</span> · ${melhor.d} dano
       <span style="color:${melhor.d > danoAtual ? "#69db7c" : melhor.d < danoAtual ? "#ff8787" : "#bbb"};">(${melhor.d - danoAtual > 0 ? "+" : ""}${melhor.d - danoAtual})</span></span>`
    : `<span class="inv-rot">MOCHILA</span><span class="inv-linha" style="color:#888;">Nenhuma outra arma.</span>`;

  const chips = grupos.length
    ? grupos.map(g => {
        const cor = corConsumivel(g.item.name);
        return `<span class="inv-chip" style="color:${cor};border-color:${cor};">${g.item.name.replace(/^Poção de /, "")} ×${g.qtd}</span>`;
      }).join("")
    : `<span style="color:#888;">Nenhum consumível.</span>`;

  return `
    <div class="inv-painel">
      <div class="inv-blocos">
        <button class="inv-bloco" id="btn-acao-0">
          <span class="inv-cab"><span class="inv-titulo"><span class="key-hint">(1)</span> Trocar Arma</span><span class="inv-qtd">${jogador.weaponInventory.length} ${jogador.weaponInventory.length === 1 ? "arma" : "armas"}</span></span>
          <span class="inv-rot">EQUIPADA</span>
          <span class="inv-linha">${atual.name} · <span style="color:#fcc419;">${danoAtual} dano</span></span>
          ${blocoMelhor}
        </button>
        <button class="inv-bloco" id="btn-acao-1">
          <span class="inv-cab"><span class="inv-titulo"><span class="key-hint">(2)</span> Usar Item</span><span class="inv-qtd">${totalItens} ${totalItens === 1 ? "item" : "itens"}</span></span>
          <span class="inv-rot">NA BOLSA</span>
          <span class="inv-chips">${chips}</span>
        </button>
      </div>
      <div class="inv-rodape">
        <span style="color:#ff922b;">Trocar de arma ou usar um item gasta o seu turno.</span>
        <button class="action-btn-styled inv-voltar" id="btn-acao-2"><span class="key-hint">(3)</span> Voltar</button>
      </div>
    </div>`;
}

// ---------- Troca de Arma (cartas com escalas comparadas) ----------
let armasOrdenadas: IWeapons[] = [];

function menuTrocarArma() {
  if (jogador.weaponInventory.length === 0) {
    atualizarLog("Você não possui outras armas!");
    menuInventario();
    return;
  }
  painelCombate = "ARMAS";
  armasOrdenadas = [...jogador.weaponInventory].sort((a, b) => danoRealDaArma(b) - danoRealDaArma(a));
  opcoesAcao = armasOrdenadas.map(arma => ({
    texto: arma.name,
    acao: () => {
      if (arma.name === jogador.equippedWeapon.name) return; // já equipada: não gasta o turno
      jogador.equippedWeapon = arma;
      playSfx("equipar");
      painelCombate = null;
      opcoesAcao = [];
      atualizarLog(`Você equipou a arma ${arma.name}!`, () => {
        setTimeout(() => turnoInimigo(), 500); // Gasta o turno
      });
    }
  }));
  opcoesAcao.push({ texto: "Voltar", acao: () => menuInventario() });
  render();
}

function renderTrocaArmaHTML(): string {
  const atual = jogador.equippedWeapon;
  const danoAtual = danoRealDaArma(atual);
  const danos = armasOrdenadas.map(danoRealDaArma);
  const melhorIdx = armasOrdenadas.findIndex((a, i) => a.name !== atual.name && danos[i]! > danoAtual);
  const attrs: { rot: string; chave: "strength" | "dexterity" | "intelligence" | "luck"; valor: number }[] = [
    { rot: "STR", chave: "strength", valor: jogador.strength },
    { rot: "DEX", chave: "dexterity", valor: jogador.dexterity },
    { rot: "INT", chave: "intelligence", valor: jogador.intelligence },
  ];
  if (armasOrdenadas.some(a => a.scaling.luck) || atual.scaling.luck) attrs.push({ rot: "LUCK", chave: "luck", valor: jogador.luck });

  const cartas = armasOrdenadas.map((arma, i) => {
    const equipada = arma.name === atual.name;
    const dano = danos[i]!;
    const diff = dano - danoAtual;
    const cor = COR_RARIDADE[arma.raridade];
    // Melhor escala da arma cai num atributo que o jogador não tem?
    const melhorEsc = attrs
      .map(at => ({ at, g: arma.scaling[at.chave] }))
      .filter((x): x is { at: typeof attrs[number]; g: ScalingGrade } => !!x.g)
      .sort((x, y) => ORDEM_ESCALA.indexOf(x.g) - ORDEM_ESCALA.indexOf(y.g))[0];
    const naoCombina = !equipada && !!melhorEsc && "SAB".includes(melhorEsc.g) && melhorEsc.at.valor === 0;

    let tag = "", tagCor = "#333";
    if (equipada) { tag = "EQUIPADA"; tagCor = "#bbbbbb"; }
    else if (i === melhorIdx) { tag = "MELHOR PRA VOCÊ"; tagCor = "#fcc419"; }
    else if (naoCombina) { tag = "NÃO COMBINA"; tagCor = "#ff8787"; }
    if (!atendeRequisito(arma, jogador)) { tag = `${textoRequisito(arma).toUpperCase()} · -${Math.round(PENALIDADE_REQUISITO * 100)}%`; tagCor = "#ff922b"; }

    const linhasEsc = attrs.map(at => {
      const gAtual = atual.scaling[at.chave] ?? "—";
      const gNova = arma.scaling[at.chave] ?? "—";
      const ia = ORDEM_ESCALA.indexOf(gAtual), ib = ORDEM_ESCALA.indexOf(gNova);
      const corNova = equipada || gAtual === gNova ? "#bbb" : ib === -1 ? "#ff8787" : ia === -1 || ib < ia ? "#69db7c" : "#ff8787";
      return `<span class="arma-esc-rot">${at.rot} <span style="color:#777;">${at.valor}</span></span><span class="arma-esc-val" style="color:#888;">${gAtual}</span><span class="arma-esc-val" style="color:${corNova};">${gNova}</span>`;
    }).join("");

    return `
      <button class="arma-carta ${equipada ? "equipada" : ""}" id="btn-acao-${i}" style="--rc-cor:${cor};" ${equipada ? 'aria-disabled="true"' : ""}>
        <span class="rc-faixa"></span>
        <span class="arma-corpo">
          <span class="arma-topo"><span class="key-hint">${i < 9 ? `[${i + 1}]` : "[—]"}</span><span style="color:${cor};">${ROTULO_RARIDADE[arma.raridade]}</span></span>
          <span class="arma-nome">${nomeComRefino(arma.name, jogador.refinosArmas[arma.name] ?? 0, jogador.grausItens[arma.name] ?? 0)}</span>
          <span class="arma-dano" style="color:${equipada ? "#bbb" : diff >= 0 ? "#fff" : "#ff8787"};">${dano}</span>
          <span class="arma-sub">dano · base ${arma.damage}</span>
          <span class="arma-delta" style="color:${equipada ? "#888" : diff > 0 ? "#69db7c" : diff < 0 ? "#ff8787" : "#bbb"};">${equipada ? "em uso" : `${diff > 0 ? "+" : ""}${diff} vs. atual`}</span>
          <span class="arma-escalas">
            <span class="arma-esc-cab">ESCALA</span><span class="arma-esc-cab">atual</span><span class="arma-esc-cab">esta</span>
            ${linhasEsc}
          </span>
          <span class="arma-tag" style="color:${tagCor};border-color:${tagCor};">${tag}</span>
        </span>
      </button>`;
  }).join("");

  const idxVoltar = opcoesAcao.length - 1;
  return `
    <div class="arma-painel">
      <div class="arma-cab">
        <span class="arma-titulo">Escolha uma arma</span>
        <span style="color:#bbb;font-size:0.85rem;">dano por ataque com seus atributos · escala: atual × esta</span>
      </div>
      <div class="arma-cartas">${cartas}</div>
      <div class="inv-rodape">
        <span style="color:#ff922b;">Trocar gasta o seu turno.</span>
        <button class="action-btn-styled inv-voltar" id="btn-acao-${idxVoltar}"><span class="key-hint">(Esc)</span> Voltar</button>
      </div>
    </div>`;
}

// ---------- Consumíveis (colunas por situação + prévia) ----------
let consumiveisNoPainel: string[] = [];

function usarConsumivelPorNome(nome: string) {
  const idx = jogador.inventory.indexOf(nome);
  const item = CONSUMIVEIS[nome];
  if (idx === -1 || !item) return;
  painelCombate = null;
  if (item.requiresTarget) {
    escolherAlvoParaItem(item, idx);
    return;
  }
  const hpAntes = jogador.life;
  if (item.name.startsWith("Poção")) playSfx("pocao");
  const buff = item.usar(jogador);
  const curado = jogador.life - hpAntes;
  if (curado > 0) runStats.vidaCurada += curado;
  if (buff) jogador.adicionarBuff(buff);
  jogador.inventory.splice(idx, 1);
  registrarConsumoItemNaRun(item.name);

  opcoesAcao = [];
  atualizarLog(`Você usou ${item.name}!`, () => {
    setTimeout(() => turnoInimigo(), 500);
  });
}

function menuUsarConsumivel() {
  if (jogador.inventory.length === 0) {
    atualizarLog("Você não tem itens consumíveis!");
    menuInventario();
    return;
  }
  painelCombate = "ITENS";
  const grupos = consumiveisAgrupados();
  const ordem: CategoriaConsumivel[] = ["RECUPERAR", "FORTALECER", "ATACAR"];
  consumiveisNoPainel = ordem.flatMap(cat => grupos.filter(g => categoriaConsumivel(g.item) === cat).map(g => g.item.name));
  opcoesAcao = consumiveisNoPainel.map(nome => ({ texto: nome, acao: () => usarConsumivelPorNome(nome) }));
  opcoesAcao.push({ texto: "Voltar", acao: () => menuInventario() });
  render();
}

/** Efeito imediato de cada consumível nos recursos (para a prévia). */
const EFEITO_IMEDIATO: Record<string, { vida?: number; mana?: number; energia?: number }> = {
  "Poção de Cura": { vida: 30 },
  "Poção de Mana": { mana: 35 },
  "Poção de Energia": { energia: 35 },
};

function curaComBonus(base: number): number {
  let cura = base;
  const encanto = jogador.skills.find(s => s.nome === "Encanto do Bardo");
  if (encanto) {
    const mult = encanto.nivel === 1 ? 1.25 : encanto.nivel === 2 ? 1.40 : 1.60;
    cura = Math.floor(cura * mult);
  }
  const multClima = multiplicadorCuraClima(jogador, estadoAtual === "BATALHA");
  if (multClima !== 1.0 && cura > 0) {
    cura = Math.max(1, Math.floor(cura * multClima));
  }
  return cura;
}

function previaConsumivelHTML(nome: string): string {
  const item = CONSUMIVEIS[nome];
  if (!item) return "";
  const ef = EFEITO_IMEDIATO[nome] ?? {};
  const recursos = [
    { nome: "Vida", atual: jogador.life, max: jogador.maxLife, delta: ef.vida ? curaComBonus(ef.vida) : 0, cor: "#ff6b6b" },
    { nome: "Mana", atual: jogador.mana, max: jogador.maxMana, delta: ef.mana ?? 0, cor: "#4dabf7" },
    { nome: "Energia", atual: jogador.energy, max: jogador.maxEnergy, delta: ef.energia ?? 0, cor: "#fcc419" },
  ];
  const barras = recursos.map(r => {
    const antes = Math.floor(r.atual);
    const depois = Math.min(r.max, antes + r.delta);
    const muda = depois !== antes;
    const pa = r.max > 0 ? Math.round(antes / r.max * 100) : 0;
    const pd = r.max > 0 ? Math.round(depois / r.max * 100) : 0;
    return `<div class="cons-barra">
      <div class="cons-barra-topo"><span>${r.nome}</span><span><span style="color:#888;">${antes}</span> <span style="color:${muda ? "#69db7c" : "#555"};">${muda ? "→" : "="}</span> <span style="color:${r.cor};">${depois}</span> / ${r.max}</span></div>
      <div class="cons-barra-fundo"><div style="width:${pd}%;background:${r.cor};opacity:0.35;"></div><div style="width:${pa}%;background:${r.cor};"></div></div>
    </div>`;
  }).join("");

  let extra = "";
  const cheio = (atual: number, max: number) => atual >= max;
  if (ef.vida && cheio(jogador.life, jogador.maxLife)) extra = "Sua vida já está cheia — usar agora desperdiça o item.";
  else if (ef.mana && cheio(jogador.mana, jogador.maxMana)) extra = "Sua mana já está cheia — usar agora desperdiça o item.";
  else if (ef.energia && cheio(jogador.energy, jogador.maxEnergy)) extra = "Sua energia já está cheia — usar agora desperdiça o item.";
  else if (nome === "Poção de Força") extra = `STR ${jogador.strength} → ${jogador.strength + 5} enquanto durar.`;
  else if (nome === "Poção de Armadura") extra = `DEF ${jogador.defense} → ${jogador.defense + 10} enquanto durar — já vale para o próximo ataque inimigo.`;
  else if (item.requiresTarget) extra = "Depois de escolher, você seleciona o alvo.";

  const intencoes = intencoesInimigasHTML();
  return `
    <div class="cons-previa-cab">SE VOCÊ USAR ${item.name.toUpperCase()}</div>
    <div class="cons-previa-corpo">
      <div class="cons-barras">${barras}</div>
      <div class="cons-previa-texto">
        <div>${item.description}</div>
        ${extra ? `<div style="color:${extra.includes("desperdiça") ? "#ff8787" : "#fcc419"};">${extra}</div>` : ""}
        ${intencoes ? `<div class="cons-inimigo"><span style="color:#ff922b;">Depois, o turno é do inimigo:</span> ${intencoes}</div>` : ""}
      </div>
    </div>`;
}

function renderConsumiveisHTML(): string {
  const grupos = consumiveisAgrupados();
  const qtd = new Map(grupos.map(g => [g.item.name, g.qtd]));
  const ordem: CategoriaConsumivel[] = ["RECUPERAR", "FORTALECER", "ATACAR"];
  const colunas = ordem.map(cat => {
    const info = INFO_CATEGORIA_CONSUMIVEL[cat];
    const itens = consumiveisNoPainel
      .map((nome, idx) => ({ nome, idx }))
      .filter(x => categoriaConsumivel(CONSUMIVEIS[x.nome]!) === cat)
      .map(({ nome, idx }) => {
        const item = CONSUMIVEIS[nome]!;
        const ef = EFEITO_IMEDIATO[nome] ?? {};
        const inutil = (ef.vida && jogador.life >= jogador.maxLife) || (ef.mana && jogador.mana >= jogador.maxMana) || (ef.energia && jogador.energy >= jogador.maxEnergy);
        return `<button class="cons-item ${inutil ? "inutil" : ""}" id="btn-acao-${idx}" data-nome="${nome}">
          <span class="cons-item-topo"><span><span class="key-hint">${idx < 9 ? `(${idx + 1})` : ""}</span> ${nome}</span><span style="color:#fcc419;">×${qtd.get(nome) ?? 1}</span></span>
          <span class="cons-item-desc">${item.description}</span>
        </button>`;
      }).join("");
    return `<div class="cons-coluna">
      <div class="cons-coluna-cab" style="border-color:${info.cor};"><span style="color:${info.cor};">${info.nome}</span><span>${info.sub}</span></div>
      ${itens || `<div class="cons-vazio">—</div>`}
    </div>`;
  }).join("");

  const idxVoltar = opcoesAcao.length - 1;
  return `
    <div class="cons-painel">
      <div class="arma-cab">
        <span class="arma-titulo">Usar item</span>
        <span style="color:#ff922b;font-size:0.85rem;">Usar gasta o seu turno</span>
      </div>
      <div class="cons-colunas">${colunas}</div>
      <div class="cons-previa" id="cons-previa">${consumiveisNoPainel[0] ? previaConsumivelHTML(consumiveisNoPainel[0]) : ""}</div>
      <div class="inv-rodape">
        <span style="color:#888;">Passe o mouse para ver o efeito · [1–9] usar · [Esc] voltar</span>
        <button class="action-btn-styled inv-voltar" id="btn-acao-${idxVoltar}"><span class="key-hint">(Esc)</span> Voltar</button>
      </div>
    </div>`;
}

function renderPainelCombateHTML(): string {
  if (painelCombate === "INVENTARIO") return renderInventarioHTML();
  if (painelCombate === "ARMAS") return renderTrocaArmaHTML();
  if (painelCombate === "ITENS") return renderConsumiveisHTML();
  return "";
}

function ligarPainelCombate() {
  if (painelCombate === "ITENS") {
    const previa = document.getElementById("cons-previa");
    document.querySelectorAll<HTMLElement>(".cons-item").forEach(el => {
      const mostrar = () => {
        if (previa) previa.innerHTML = previaConsumivelHTML(el.dataset.nome!);
        document.querySelectorAll(".cons-item.foco").forEach(o => o.classList.remove("foco"));
        el.classList.add("foco");
      };
      el.addEventListener("mouseenter", mostrar);
      el.addEventListener("focus", mostrar);
    });
  }
  const teclaPadrao = window.onkeydown;
  window.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      opcoesAcao[opcoesAcao.length - 1]?.acao();
      return;
    }
    teclaPadrao?.call(window, e);
  };
}

function escolherAlvoParaItem(item: any, itemIdx: number) {
  if (inimigosAtuais.length === 1) {
    usarConsumivelEmAlvo(item, itemIdx, inimigosAtuais[0]!);
  } else {
    opcoesAcao = inimigosAtuais.map((ini) => ({
      texto: `Usar em ${ini.name}`,
      acao: () => usarConsumivelEmAlvo(item, itemIdx, ini)
    }));
    opcoesAcao.push({ texto: "Voltar", acao: () => menuUsarConsumivel() });
    render();
  }
}

function registrarConsumoItemNaRun(nomeConsumivel: string) {
  const idxAchado = consumiveisEncontradosNaRun.indexOf(nomeConsumivel);
  if (idxAchado !== -1) {
    consumiveisEncontradosNaRun.splice(idxAchado, 1);
  } else {
    const idxLevado = consumiveisLevadosNaRun.indexOf(nomeConsumivel);
    if (idxLevado !== -1) {
      consumiveisLevadosNaRun.splice(idxLevado, 1);
    }
    removerConsumivelExtra(nomeConsumivel);
  }
}

function usarConsumivelEmAlvo(item: IConsumivel, itemIdx: number, alvo: enemy) {
  const hpAntes = jogador.life;
  if (item.name.startsWith("Poção")) playSfx("pocao");
  const buff = item.usar(jogador, alvo);
  const curado = Math.max(0, jogador.life - hpAntes);
  if (curado > 0) runStats.vidaCurada += curado;
  if (buff) jogador.adicionarBuff(buff);
  jogador.inventory.splice(itemIdx, 1);
  registrarConsumoItemNaRun(item.name);

  opcoesAcao = [];
  atualizarLog(`Você usou ${item.name}!`, () => {
    setTimeout(() => turnoInimigo(), 500);
  });
}

/** Índice do inimigo na mira durante uma escolha de alvo (null = fora da escolha). */
let alvoAtaqueSel: number | null = null;

/** O que a escolha de alvo atual está escolhendo: ataque básico, habilidade ou projétil da Rajada. */
interface ContextoAlvo {
  titulo: string;
  /** Texto do botão de confirmar, antes do nome do alvo ("Atacar", "Usar Golpe Duplo em"). */
  rotuloConfirmar: string;
  previa: (ini: enemy, idx: number) => PrevisaoGolpe;
  /** Etiqueta extra ao lado do nome (ex.: projéteis já mirados nele). */
  marca?: (idx: number) => string;
  confirmar: (idx: number) => void;
  cancelar: () => void;
}
let contextoAlvo: ContextoAlvo | null = null;

function abrirSelecaoAlvo(ctx: ContextoAlvo, selInicial: number) {
  contextoAlvo = ctx;
  alvoAtaqueSel = selInicial;
  opcoesAcao = [];
  render();
}

/** Primeiro vivo, ou o último alvo escolhido se ainda estiver vivo. */
function alvoInicialPadrao(): number {
  if (alvoUltimoAtaque !== null && (inimigosAtuais[alvoUltimoAtaque]?.life ?? 0) > 0) return alvoUltimoAtaque;
  return Math.max(0, inimigosAtuais.findIndex(i => i.life > 0));
}

/** Avisos de afixo/guarda que valem para qualquer golpe de habilidade. */
function avisosContraHabilidade(alvo: enemy): string[] {
  const avisos: string[] = [];
  if (alvo.temAfixo("ANULADOR") && !alvo.anuladorUsado) avisos.push(`${AFIXOS.ANULADOR.nome}: anula a 1ª habilidade que o acertar`);
  if (alvo.temAfixo("BLINDADO") && alvo.golpesBlindagem < GOLPES_BLINDAGEM) avisos.push(`${AFIXOS.BLINDADO.nome}: −${Math.round(REDUCAO_BLINDADO * 100)}% de dano`);
  if (alvo.emGuarda()) avisos.push("Em guarda: dano reduzido neste turno");
  return avisos;
}

/** Dano bruto do próximo ataque básico contra este alvo, sem crítico e sem gastar buffs. */
function danoBrutoAtaqueBasico(alvo: enemy): number {
  let dano = jogador.danoComArma();
  const dominio = jogador.skills.find(s => s.nome === "Domínio da Morte");
  if (dominio && MORTOS_VIVOS_SET.has(alvo.name)) dano = Math.floor(dano * (dominio.nivel === 1 ? 1.5 : dominio.nivel === 2 ? 1.75 : 2.0));
  if (furiaPenalidadeAtiva) dano = Math.floor(dano * 0.85);
  if (jogador.activeBuffs.some(b => b.name === "Prontidão")) dano = Math.floor(dano * 1.5);
  return dano;
}

interface PrevisaoGolpe {
  /** null = a habilidade só calcula o dano ao ser usada. */
  dano: number | null;
  danoCritico?: number;
  /** Vida antes deste golpe (padrão: a vida atual). */
  vidaAntes?: number;
  vidaDepois: number;
  abate: boolean;
  avisos: string[];
}

function preverAtaqueBasico(alvo: enemy): PrevisaoGolpe {
  const bruto = danoBrutoAtaqueBasico(alvo);
  const dano = alvo.preverDano(bruto);
  const vida = Math.max(0, Math.floor(alvo.life));
  const avisos: string[] = [];
  if (alvo.temAfixo("ESPINHOSO") && !armaADistancia(jogador.equippedWeapon)) {
    avisos.push(`${AFIXOS.ESPINHOSO.nome}: devolve ~${Math.max(1, Math.floor(dano * REFLEXO_ESPINHOSO))} de dano a você`);
  }
  if (alvo.temAfixo("BLINDADO") && alvo.golpesBlindagem < GOLPES_BLINDAGEM) {
    avisos.push(`${AFIXOS.BLINDADO.nome}: −${Math.round(REDUCAO_BLINDADO * 100)}% de dano (${GOLPES_BLINDAGEM - alvo.golpesBlindagem} golpe${GOLPES_BLINDAGEM - alvo.golpesBlindagem > 1 ? "s" : ""} até quebrar)`);
  }
  if (alvo.emGuarda()) avisos.push("Em guarda: dano reduzido neste turno");
  if (alvo.temAfixo("EXPLOSIVO") && dano >= vida) avisos.push(`${AFIXOS.EXPLOSIVO.nome}: explode em você ao morrer`);
  return { dano, danoCritico: alvo.preverDano(bruto * 2), vidaDepois: Math.max(0, vida - dano), abate: dano >= vida, avisos };
}

function escolherAlvoAtaque() {
  const vivos = inimigosAtuais.map((ini, idx) => ({ ini, idx })).filter(v => v.ini.life > 0);
  if (vivos.length <= 1) {
    atacarInimigo(vivos[0]?.idx ?? 0);
    return;
  }
  // Começa no alvo que morre com o golpe; senão, mantém o último alvo (se vivo) ou o primeiro
  const abate = vivos.find(v => preverAtaqueBasico(v.ini).abate);
  abrirSelecaoAlvo({
    titulo: "Escolha o alvo",
    rotuloConfirmar: "Atacar",
    previa: (ini) => preverAtaqueBasico(ini),
    confirmar: (idx) => atacarInimigo(idx),
    cancelar: () => menuBatalhaPrincipal(false),
  }, abate?.idx ?? alvoInicialPadrao());
}
let alvoUltimoAtaque: number | null = null;

function moverMiraAtaque(passo: number) {
  if (alvoAtaqueSel === null) return;
  const vivos = inimigosAtuais.map((ini, idx) => ({ ini, idx })).filter(v => v.ini.life > 0).map(v => v.idx);
  if (vivos.length === 0) return;
  const pos = Math.max(0, vivos.indexOf(alvoAtaqueSel));
  alvoAtaqueSel = vivos[(pos + passo + vivos.length) % vivos.length]!;
  playSfx("hover");
  render();
}

function confirmarAlvoAtaque(idx?: number) {
  const alvo = idx ?? alvoAtaqueSel;
  const ctx = contextoAlvo;
  if (alvo === null || !ctx || !inimigosAtuais[alvo] || inimigosAtuais[alvo]!.life <= 0) return;
  alvoAtaqueSel = null;
  contextoAlvo = null;
  alvoUltimoAtaque = alvo;
  ctx.confirmar(alvo);
}

function cancelarAlvoAtaque() {
  const ctx = contextoAlvo;
  alvoAtaqueSel = null;
  contextoAlvo = null;
  if (ctx) ctx.cancelar(); else menuBatalhaPrincipal(false);
}

const MORTOS_VIVOS_SET = new Set([
  "Zumbi", "Esqueleto", "Esqueleto Arqueiro", "Esqueleto Guerreiro", "Esqueleto de Gelo", "Esqueleto das Trevas",
  "Múmia", "Vampiro", "Vampiro Menor", "Vampiro Nobre", "Conde Vampiro Menor", "Vampiro Ancestral",
  "Necromante", "Necromante do Véu", "Ghoul", "Lich", "Lich do Gelo", "Lich do Permafrost",
  "Lich das Trevas", "Lich Supremo", "ArquLich", "Banshee", "Rainha Banshee", "Wraith",
  "Espectro do Frio", "Espectro Menor", "Cavaleiro Caído", "Campeão Caído", "Cavaleiro do Inverno",
  "Cavaleiro do Inverno Eterno", "Senhor das Cinzas", "Cavaleiro das Cinzas", "Abominação"
]);

function atacarInimigo(alvoIdx: number) {
  alvoAtaqueSel = null;
  contextoAlvo = null;
  const alvo = inimigosAtuais[alvoIdx]!;
  let danoBase = jogador.danoComArma();

  const skillDominio = jogador.skills.find(s => s.nome === "Domínio da Morte");
  let multMortoVivo = 1.0;
  if (skillDominio && MORTOS_VIVOS_SET.has(alvo.name)) {
    multMortoVivo = skillDominio.nivel === 1 ? 1.5 : skillDominio.nivel === 2 ? 1.75 : 2.0;
    danoBase = Math.floor(danoBase * multMortoVivo);
  }

  if (furiaPenalidadeAtiva) danoBase = Math.floor(danoBase * 0.85);

  const prontidaoIndex = jogador.activeBuffs.findIndex(b => b.name === "Prontidão");
  if (prontidaoIndex !== -1) {
    danoBase = Math.floor(danoBase * 1.5);
    jogador.activeBuffs.splice(prontidaoIndex, 1);
  }

  const critTotal = jogador.taxaCritica;
  const furiaAtivaNow = jogador.activeBuffs.some(b => b.name === "Fúria Descontrolada");
  const isCrit = furiaAtivaNow || Math.random() < critTotal || (jogador.classe === "Assassino" && primeiraSalaCombate && !assassinoCritou);
  const danoBruto = Math.floor(isCrit ? danoBase * (2 + jogador.bonusDanoCritico) : danoBase);
  if (isCrit) {
    triggerScreenShake = true;
  }

  enemy.origemDano = armaADistancia(jogador.equippedWeapon) ? "OUTRO" : "BASICO";
  const danoFinal = alvo.receberDano(danoBruto);
  enemy.origemDano = "OUTRO";
  runStats.danoCausado += danoFinal;
  if (isCrit) {
    runStats.acertosCriticos++;
    if (alvo.life > 0) iluminarInimigoNoBreu(alvo, "Crítico");
  }
  const tagsCritico = isCrit ? jogador.aoCriticar(alvo, danoFinal, inimigosAtuais) : [];
  playSfx(isCrit ? "critico" : "hit");

  const lifesteal = jogador.aplicarRouboDeVida(danoFinal);
  if (lifesteal > 0) runStats.vidaCurada += lifesteal;

  let msg = `Você atacou ${alvo.name} causando ${danoFinal} de dano!`;
  if (lifesteal > 0) msg += ` (Roubou ${lifesteal} vida)`;
  if (furiaAtivaNow && isCrit) msg = `🔥 CRÍTICO (Fúria)! ` + msg;
  else if (isCrit) msg = `⚡ CRÍTICO! ` + msg;
  if (furiaPenalidadeAtiva) msg += ` [ressaca -15%]`;
  if (prontidaoIndex !== -1) msg += ` [Prontidão +50%]`;
  if (multMortoVivo > 1.0) msg += ` [Domínio da Morte x${multMortoVivo}]`;
  if (tagsCritico.length) msg += ` [${tagsCritico.join(" · ")}]`;

  if (jogador.equippedWeapon.name === "Adaga Venenosa" && alvo.life > 0 && Math.random() <= 0.50) {
    alvo.adicionarCondicao({ nome: "Envenenado", duracao: 3, danoOpcional: 10 });
    msg += ` [Veneno!]`;
  }
  if (jogador.equippedWeapon.name === "Martelo de Guerra" && alvo.life > 0 && Math.random() <= 0.15) {
    if (!alvo.jaCaiu) {
      alvo.adicionarCondicao({ nome: "Caído", duracao: 1 });
      msg += ` [Derrubado!]`;
    }
  }

  const efeitoArma = jogador.equippedWeapon.aoAcertar?.(jogador, alvo, inimigosAtuais, danoFinal);
  if (efeitoArma) msg += ` [${efeitoArma}]`;
  verificarContatoCouracaMagma(alvo, jogador);

  if (alvo.life <= 0) {
    msg += ` ${alvo.name} foi derrotado!`;
  }

  const ganhoRecurso = regenerarPorAtaqueBasico();
  if (ganhoRecurso) msg += ` [${ganhoRecurso}]`;

  pushCombatLog(`> ${msg}`);

  opcoesAcao = [];
  atualizarLog(msg, () => {
    setTimeout(() => {
      turnoInimigo();
    }, 450);
  });
}

// =================================================================
// MENU DE HABILIDADES — Grade de Atalhos (abas, favoritas, teclas 1–9)
// =================================================================
type AbaHabilidades = "TODAS" | "FAVORITAS" | CategoriaHabilidade;
const ABAS_HABILIDADES: AbaHabilidades[] = ["TODAS", "FAVORITAS", "DANO", "CONTROLE", "SUPORTE"];
const ROTULO_ABA_HAB: Record<AbaHabilidades, string> = { TODAS: "Todas", FAVORITAS: "★ Favoritas", DANO: "Dano", CONTROLE: "Controle", SUPORTE: "Suporte" };
let painelHabilidades: { aba: AbaHabilidades; visiveis: Habilidade[]; favoritas: string[] } | null = null;
let abaHabilidadesAtual: AbaHabilidades = "TODAS";
let skillEmFoco: string | null = null;

/** Passiva Única: chance de repetir a habilidade de graça (recursos gastos na repetição são devolvidos). */
function tentarEcoPrimordial(habilidade: Habilidade, alvo: number): void {
  const eco = jogador.skills.find((s): s is EcoPrimordial => s instanceof EcoPrimordial);
  const ecoInfinito = jogador.skills.find((s): s is EcoInfinito => s instanceof EcoInfinito);
  // Fase 5: a Runa do Eco soma 15% por runa à chance (com ou sem a passiva Eco Primordial)
  const chanceRuna = RUNA_ECO * (jogador.runas.ECO ?? 0);
  const chance = (eco?.chance ?? 0) + chanceRuna + (ecoInfinito?.chance ?? 0);
  if (chance <= 0 || habilidade.tipo !== "ATIVA" || habilidade.nome === "Juízo Final") return;
  // Fase 6: Eco Infinito (Mítica) ou Eco Primordial Desperto deixam o Eco ecoar de novo (até 3 seguidos)
  const maxEcos = ecoInfinito || eco?.desperta ? 3 : 1;
  const fonte = ecoInfinito ? "Eco Infinito" : eco ? "Eco Primordial" : RUNAS.ECO.nome;
  for (let n = 1; n <= maxEcos; n++) {
    if (!inimigosAtuais.some(i => i.life > 0) || Math.random() >= chance) return;
    let alvoEco = alvo;
    if (!inimigosAtuais[alvoEco] || inimigosAtuais[alvoEco]!.life <= 0) alvoEco = inimigosAtuais.findIndex(i => i.life > 0);
    const mana = jogador.mana, energia = jogador.energy, vida = jogador.life;
    pushCombatLog(`* 🔁 [${fonte}] ${habilidade.nome} ecoa${n > 1 ? ` de novo (${n}×)` : ""}!`);
    if (!habilidade.usar(jogador, inimigosAtuais, alvoEco)) return;
    aplicarDesperta(habilidade, jogador, inimigosAtuais, alvoEco);
    jogador.mana = Math.max(jogador.mana, mana);
    jogador.energy = Math.max(jogador.energy, energia);
    if (habilidade.custoVida) jogador.life = Math.min(jogador.maxLife, Math.max(jogador.life, vida));
  }
}

/** Passiva Lendária: tenta impedir a morte uma vez por combate. */
function tentarRenascer(): boolean {
  const r = jogador.skills.find((s): s is RenascerDasCinzas => s instanceof RenascerDasCinzas);
  return !!r && r.tentarRenascer(jogador);
}

function custoDaSkill(s: Habilidade): { txt: string; cor: string; falta: string } {
  if (s.custoMana) return { txt: `${s.custoMana} MP`, cor: "#74c0fc", falta: jogador.mana >= s.custoMana ? "" : `Falta ${s.custoMana - jogador.mana} MP` };
  if (s.custoEnergia) return { txt: `${s.custoEnergia} EP`, cor: "#fcc419", falta: jogador.energy >= s.custoEnergia ? "" : `Falta ${s.custoEnergia - jogador.energy} EP` };
  if (s.custoVida) { const cv = custoVidaDe(s, jogador); return { txt: `${cv} HP`, cor: "#ff8787", falta: jogador.life > cv ? "" : "Vida insuficiente" }; }
  if (s.custoTexto) { const total = Math.floor(jogador.mana + jogador.energy); return { txt: s.custoTexto, cor: "#f06595", falta: total >= 40 ? "" : `Requer 40 MP+EP (tem ${total})` }; }
  return { txt: "grátis", cor: "#888", falta: "" };
}

function menuHabilidades() {
  const ativas = jogador.skills.filter(s => s.tipo === "ATIVA");
  if (ativas.length === 0) {
    painelHabilidades = null;
    atualizarLog("Você não possui habilidades ativas!");
    menuBatalhaPrincipal(false);
    return;
  }

  const favoritas = lerSkillsFavoritas();
  if (abaHabilidadesAtual === "FAVORITAS" && !ativas.some(s => favoritas.includes(s.nome))) abaHabilidadesAtual = "TODAS";
  const ordenadas = [...ativas].sort((a, b) => Number(favoritas.includes(b.nome)) - Number(favoritas.includes(a.nome)));
  const visiveis = ordenadas.filter(s =>
    abaHabilidadesAtual === "TODAS" ||
    (abaHabilidadesAtual === "FAVORITAS" ? favoritas.includes(s.nome) : categoriaDaHabilidade(s) === abaHabilidadesAtual)
  );
  if (!skillEmFoco || !visiveis.some(s => s.nome === skillEmFoco)) skillEmFoco = visiveis[0]?.nome ?? null;

  painelHabilidades = { aba: abaHabilidadesAtual, visiveis, favoritas };
  opcoesAcao = visiveis.map(skill => ({
    texto: skill.nome,
    acao: () => { painelHabilidades = null; usarHabilidade(jogador.skills.indexOf(skill)); },
  }));
  render();
}

function trocarAbaHabilidades(aba: AbaHabilidades) {
  abaHabilidadesAtual = aba;
  menuHabilidades();
}

function fecharMenuHabilidades() {
  painelHabilidades = null;
  menuBatalhaPrincipal(false);
}

function detalheSkillHTML(nome: string | null): string {
  const s = painelHabilidades?.visiveis.find(k => k.nome === nome);
  if (!s || !painelHabilidades) return `<div style="color:#888;">Nenhuma habilidade nesta aba.</div>`;
  const idx = painelHabilidades.visiveis.indexOf(s);
  const custo = custoDaSkill(s);
  const fav = painelHabilidades.favoritas.includes(s.nome);
  return `
    <div class="hab-det-rotulo">DETALHES</div>
    <div class="hab-det-nome">${fav ? "★ " : ""}${s.nome}</div>
    <div class="hab-det-meta">${ROTULO_ABA_HAB[categoriaDaHabilidade(s)]} · Nível ${s.nivel} · <span style="color:${custo.cor};">${custo.txt}</span></div>
    <div class="hab-det-desc">${s.descricao}</div>
    ${custo.falta ? `<div class="hab-det-falta">${custo.falta}</div>` : ""}
    <div class="hab-det-acoes">
      <button class="hab-det-usar" data-usar="${idx}" ${custo.falta ? "disabled" : ""}>Usar ${idx < 9 ? `[${idx + 1}]` : ""}</button>
      <button class="hab-det-fav" data-fav="${s.nome}">[F] ${fav ? "Remover favorita" : "Fixar como favorita"}</button>
    </div>`;
}

function renderPainelHabilidadesHTML(): string {
  if (!painelHabilidades) return "";
  const { visiveis, favoritas } = painelHabilidades;
  const ativas = jogador.skills.filter(s => s.tipo === "ATIVA");
  const contar = (aba: AbaHabilidades) => aba === "TODAS" ? ativas.length
    : aba === "FAVORITAS" ? ativas.filter(s => favoritas.includes(s.nome)).length
    : ativas.filter(s => categoriaDaHabilidade(s) === aba).length;

  const abas = ABAS_HABILIDADES.map(a => {
    const n = contar(a);
    return `<button class="hab-aba ${a === painelHabilidades!.aba ? "ativa" : ""}" data-aba="${a}" ${n === 0 ? "disabled" : ""}>${ROTULO_ABA_HAB[a]} <span class="qtd">${n}</span></button>`;
  }).join("");

  const tiles = visiveis.map((s, idx) => {
    const custo = custoDaSkill(s);
    const pode = !custo.falta;
    const fav = favoritas.includes(s.nome);
    const pips = "●".repeat(s.nivel) + "○".repeat(3 - s.nivel) + (s.desperta ? "✦" : "");
    return `<button class="hab-tile ${pode ? "" : "sem-recurso"} ${s.nome === skillEmFoco ? "foco" : ""}" id="btn-acao-${idx}" data-nome="${s.nome}">
      <span class="hab-tile-topo">
        <span class="hab-tecla">${idx < 9 ? `[${idx + 1}]` : "[—]"}</span>
        <span class="hab-custo" style="color:${pode ? custo.cor : "#555"}; border-color:${pode ? custo.cor : "#333"};">${custo.txt}</span>
      </span>
      <span class="hab-nome"${s.desperta ? ` style="color:#ff922b;" title="Desperta: ${DESPERTAS[s.nome]?.efeito ?? ""}"` : ""}>${fav ? "★ " : ""}${s.nome}${s.desperta ? " ✦" : ""}</span>
      <span class="hab-tile-base">
        <span style="color:#888;">${ROTULO_ABA_HAB[categoriaDaHabilidade(s)]} · ${pips}</span>
        <span style="color:#ff8787;">${custo.falta}</span>
      </span>
    </button>`;
  }).join("");

  return `
    <div class="hab-painel">
      <div class="hab-abas">${abas}<span style="flex:1;"></span><button class="hab-aba" id="btn-hab-voltar">[Esc] Voltar</button></div>
      <div class="hab-corpo">
        <div class="hab-grade">${tiles}</div>
        <div class="hab-detalhe" id="hab-detalhe">${detalheSkillHTML(skillEmFoco)}</div>
      </div>
      <div class="hab-dica">[1–9] usar · [Q / E] trocar aba · [F] fixar favorita (ocupa as primeiras teclas) · [Esc] voltar</div>
    </div>`;
}

function ligarPainelHabilidades() {
  if (!painelHabilidades) return;
  const detalhe = document.getElementById("hab-detalhe");
  const ligarDetalhe = () => {
    detalhe?.querySelector<HTMLButtonElement>(".hab-det-usar")?.addEventListener("click", (ev) => {
      const idx = Number((ev.currentTarget as HTMLElement).dataset.usar);
      opcoesAcao[idx]?.acao();
    });
    detalhe?.querySelector<HTMLButtonElement>(".hab-det-fav")?.addEventListener("click", (ev) => {
      alternarSkillFavorita((ev.currentTarget as HTMLElement).dataset.fav!);
      menuHabilidades();
    });
  };
  ligarDetalhe();
  document.querySelectorAll<HTMLButtonElement>(".hab-tile").forEach(tile => {
    tile.addEventListener("mouseenter", () => {
      skillEmFoco = tile.dataset.nome ?? null;
      document.querySelectorAll(".hab-tile.foco").forEach(t => t.classList.remove("foco"));
      tile.classList.add("foco");
      if (detalhe) { detalhe.innerHTML = detalheSkillHTML(skillEmFoco); ligarDetalhe(); }
    });
  });
  document.querySelectorAll<HTMLButtonElement>(".hab-aba[data-aba]").forEach(btn => {
    btn.onclick = () => trocarAbaHabilidades(btn.dataset.aba as AbaHabilidades);
  });
  document.getElementById("btn-hab-voltar")!.onclick = fecharMenuHabilidades;
  document.querySelector(".hab-painel")?.scrollIntoView({ block: "nearest" });

  window.onkeydown = (e) => {
    if (estadoAtual !== "BATALHA" || !painelHabilidades || document.getElementById("parry-overlay")) return;
    const k = e.key.toLowerCase();
    const i = ABAS_HABILIDADES.indexOf(painelHabilidades.aba);
    const abasValidas = ABAS_HABILIDADES.filter(a => !document.querySelector(`.hab-aba[data-aba="${a}"]`)?.hasAttribute("disabled"));
    if (k === "escape") { fecharMenuHabilidades(); return; }
    if (k === "q" || k === "e") {
      const passo = k === "e" ? 1 : -1;
      let j = i;
      for (let n = 0; n < ABAS_HABILIDADES.length; n++) {
        j = (j + passo + ABAS_HABILIDADES.length) % ABAS_HABILIDADES.length;
        if (abasValidas.includes(ABAS_HABILIDADES[j]!)) break;
      }
      trocarAbaHabilidades(ABAS_HABILIDADES[j]!);
      return;
    }
    if (k === "f" && skillEmFoco) { alternarSkillFavorita(skillEmFoco); menuHabilidades(); return; }
    const num = parseInt(e.key) - 1;
    if (num >= 0 && num < Math.min(9, opcoesAcao.length)) document.getElementById(`btn-acao-${num}`)?.click();
  };
}

function usarHabilidade(idx: number) {
  const habilidade = jogador.skills[idx]!;

  if (habilidade.nome === "Rajada Mística") {
    const custo = habilidade.custoMana ?? 15;
    if (jogador.mana < custo) {
      pushCombatLog(`! Mana insuficiente para Rajada Mística (${custo} MP).`);
      atualizarLog(`Mana insuficiente! (Necessário: ${custo} MP)`, () => {
        setTimeout(() => menuBatalhaPrincipal(false), 450);
      });
      return;
    }

    const maxRajadas = habilidade.nivel === 1 ? 2 : 3;
    const vivos = inimigosAtuais.filter(i => i.life > 0);
    const alvosEscolhidos: enemy[] = [];

    const danoBaseHit = Math.floor((habilidade.nivel === 1 ? 10 : habilidade.nivel === 2 ? 14 : 20) * escalaMagiaPorNivel(jogador));
    const multStatus = habilidade.nivel === 3 ? 0.15 : 0.10;
    const bonusInt = calcBonusAtributo(jogador.intelligence, multStatus);
    const bonusLuck = calcBonusAtributo(jogador.luck, multStatus);
    const danoPorRajada = jogador.calcularDanoSkill(danoBaseHit + bonusInt + bonusLuck);

    const dispararRajadas = () => {
      jogador.mana -= custo;
      playSfx("magia");

      pushCombatLog(`> ✨ RAJADA MÍSTICA v${habilidade.nivel} (${alvosEscolhidos.length} projéteis)!`);
      let totalLS = 0;
      let totalCausado = 0;
      enemy.origemDano = "HABILIDADE";
      alvosEscolhidos.forEach(a => {
        if (a.life <= 0) {
          const substituto = inimigosAtuais.find(x => x.life > 0);
          if (substituto) a = substituto;
          else return;
        }
        const causado = a.receberDano(danoPorRajada);
        totalCausado += causado;
        runStats.danoCausado += causado;
        const lifesteal = jogador.aplicarRouboDeVida(causado);
        totalLS += lifesteal;
        if (lifesteal > 0) runStats.vidaCurada += lifesteal;
        pushCombatLog(`* 🎯 Projétil em ${a.name}: ${causado} de dano mágico.`);
      });
      aplicarDesperta(habilidade, jogador, inimigosAtuais, 0);
      enemy.origemDano = "OUTRO";

      const inimigosDiferentes = new Set(alvosEscolhidos);
      const manaRestaurada = (5 + Math.floor(jogador.maxMana * 0.04)) * inimigosDiferentes.size;
      jogador.mana = Math.min(jogador.maxMana, jogador.mana + manaRestaurada);
      pushCombatLog(`* 💧 Recuperou +${manaRestaurada} MP (${inimigosDiferentes.size} alvo(s) distinto(s)).`);

      opcoesAcao = [];
      atualizarLog(`Rajada Mística causou ${totalCausado} de dano total (+${manaRestaurada} MP)!`, () => {
        setTimeout(() => turnoInimigo(), 650);
      });
    };

    if (vivos.length === 1) {
      for (let i = 0; i < maxRajadas; i++) alvosEscolhidos.push(vivos[0]!);
      dispararRajadas();
      return;
    } else {
      const escolherProximoAlvo = (rajadaAtual: number) => {
        if (rajadaAtual > maxRajadas) {
          dispararRajadas();
          return;
        }
        const vivosAtuais = inimigosAtuais.filter(i => i.life > 0);
        if (vivosAtuais.length === 0) {
          dispararRajadas();
          return;
        }
        // Previsão: projéteis já mirados no mesmo inimigo contam antes deste (o 1º contra um Anulador é anulado)
        const danosNoAlvo = (ini: enemy, qtd: number): number[] => {
          const hit = ini.preverDano(danoPorRajada);
          return Array.from({ length: qtd }, (_, i) => (i === 0 && ini.temAfixo("ANULADOR") && !ini.anuladorUsado) ? 0 : hit);
        };
        const jaMirados = (ini: enemy) => alvosEscolhidos.filter(a => a === ini).length;
        const selAnterior = alvosEscolhidos.length > 0 ? inimigosAtuais.indexOf(alvosEscolhidos[alvosEscolhidos.length - 1]!) : -1;
        abrirSelecaoAlvo({
          titulo: `Rajada Mística · projétil ${rajadaAtual}/${maxRajadas}`,
          rotuloConfirmar: `Disparar projétil ${rajadaAtual} em`,
          previa: (ini) => {
            const c = jaMirados(ini);
            const danos = danosNoAlvo(ini, c + 1);
            const vida = Math.max(0, Math.floor(ini.life));
            const vidaAntes = Math.max(0, vida - danos.slice(0, c).reduce((t, d) => t + d, 0));
            const dano = danos[c]!;
            const avisos = avisosContraHabilidade(ini).filter(a => !a.startsWith(AFIXOS.ANULADOR.nome) || c === 0);
            if (c > 0) avisos.unshift(`${c} ${c > 1 ? "projéteis já mirados" : "projétil já mirado"} aqui`);
            return { dano, vidaAntes, vidaDepois: Math.max(0, vidaAntes - dano), abate: dano >= vidaAntes && vidaAntes > 0, avisos };
          },
          marca: (idx) => {
            const c = jaMirados(inimigosAtuais[idx]!);
            return c > 0 ? ` <span class="tag-afixo" style="color:#c77dff;border-color:#c77dff;">✦×${c}</span>` : "";
          },
          confirmar: (idx) => {
            alvosEscolhidos.push(inimigosAtuais[idx]!);
            escolherProximoAlvo(rajadaAtual + 1);
          },
          cancelar: () => menuHabilidades(),
        }, selAnterior >= 0 && (inimigosAtuais[selAnterior]?.life ?? 0) > 0 ? selAnterior : alvoInicialPadrao());
      };
      escolherProximoAlvo(1);
      return;
    }
  }

  const executar = (alvo: number) => {
    const hpInimigosAntes = inimigosAtuais.reduce((acc, i) => acc + Math.max(0, i.life), 0);
    const hpAntes = jogador.life;
    enemy.origemDano = "HABILIDADE";
    let sucesso: boolean;
    try { sucesso = habilidade.usar(jogador, inimigosAtuais, alvo); } finally { enemy.origemDano = "OUTRO"; }
    if (sucesso) {
      if ((habilidade.custoMana ?? 0) > 0) playSfx("magia");
      aplicarDesperta(habilidade, jogador, inimigosAtuais, alvo);
      tentarEcoPrimordial(habilidade, alvo);
    }
    const hpInimigosDepois = inimigosAtuais.reduce((acc, i) => acc + Math.max(0, i.life), 0);
    const danoTotalSkill = Math.max(0, hpInimigosAntes - hpInimigosDepois);
    if (danoTotalSkill > 0) runStats.danoCausado += danoTotalSkill;

    const curado = jogador.life - hpAntes;
    if (curado > 0) runStats.vidaCurada += curado;

    opcoesAcao = [];
    if (sucesso) {
      const nv = habilidade.desperta ? "✦" : `v${habilidade.nivel}`;
      const resumo = danoTotalSkill > 0
        ? `${habilidade.nome} ${nv} causou ${danoTotalSkill} de dano!`
        : `${habilidade.nome} ${nv} ativada!`;
      atualizarLog(resumo, () => {
        setTimeout(() => {
          turnoInimigo();
        }, 500);
      });
    } else {
      atualizarLog(`Recursos insuficientes para ${habilidade.nome}.`, () => {
        setTimeout(() => {
          menuBatalhaPrincipal(false);
        }, 450);
      });
    }
  };

  if (habilidade.alvoUnico) {
    const vivos = inimigosAtuais.filter(i => i.life > 0);
    if (vivos.length > 1) {
      abrirSelecaoAlvo({
        titulo: `Alvo de ${habilidade.nome}`,
        rotuloConfirmar: "Usar em",
        previa: (ini) => ({ dano: null, vidaDepois: Math.max(0, Math.floor(ini.life)), abate: false, avisos: avisosContraHabilidade(ini) }),
        confirmar: (idx) => executar(idx),
        cancelar: () => menuHabilidades(),
      }, alvoInicialPadrao());
      return;
    } else {
      const indexUnico = inimigosAtuais.findIndex(i => i.life > 0);
      executar(indexUnico !== -1 ? indexUnico : 0);
      return;
    }
  }

  executar(0);
}


/** Relíquia Brasa Primordial: inimigos derrotados explodem nos outros (em cadeia, cada um explode uma vez). */
function explodirBrasaPrimordial(): void {
  if (!jogador.equippedAccessories.some(a => a.name === "Brasa Primordial")) return;
  for (let rodada = 0; rodada < 6; rodada++) {
    const novos = inimigosAtuais.filter(i => i.life <= 0 && !explodidosBrasa.has(i));
    if (novos.length === 0) return;
    for (const morto of novos) {
      explodidosBrasa.add(morto);
      const vivos = inimigosAtuais.filter(i => i.life > 0);
      if (vivos.length === 0) continue;
      const dano = Math.max(1, Math.floor(morto.maxLife * RELIQUIA_BRASA_EXPLOSAO));
      let total = 0;
      for (const v of vivos) total += v.receberDano(dano);
      runStats.danoCausado += total;
      pushCombatLog(`* 💥 [Brasa Primordial] ${morto.name} explode: ${total} de dano em ${vivos.length} inimigo${vivos.length > 1 ? "s" : ""}.`);
    }
  }
}

function processarMortes(): boolean {
  explodirBrasaPrimordial();
  let mortos = false;
  const skillNecromante = jogador.skills.find(s => s.nome === "Domínio da Morte");

  for (let i = inimigosAtuais.length - 1; i >= 0; i--) {
    const alvo = inimigosAtuais[i]!;
    if (alvo.life <= 0) {
      if (tentarRenascerSubBoss(alvo, jogador)) {
        continue;
      }
      mortos = true;
      jogador.experience += alvo.xpReward;
      jogador.gold += Math.floor(alvo.goldReward * jogador.goldMultiplier);

      // Drops de materiais ficam na Sacola da Expedição (regra hardcore: 100% ao extrair, 50% se morrer)
      const drops = rolarDrops(alvo.name, jogador.luck);
      if (drops.length > 0) {
        drops.forEach(d => {
          dropsColetadosNaRun.push(d);
          battleSummary.drops.push(d);
          pushCombatLog(`* 🎒 Coletou na sacola: ${d}`);
        });
      }

      // Fragmentos de Grau: chefes e elites das dificuldades (Desafiador = I … Calamidade = IV)
      const fragmentos = qtdFragmentosGrau(alvo);
      if (fragmentos > 0) {
        const nomeFrag = nomeFragmentoGrau(dificuldadeAtiva);
        for (let f = 0; f < fragmentos; f++) {
          dropsColetadosNaRun.push(nomeFrag);
          battleSummary.drops.push(nomeFrag);
        }
        pushCombatLog(`* ◆ Coletou na sacola: ${nomeFrag}${fragmentos > 1 ? ` x${fragmentos}` : ""}`);
      }

      // Fase 5: Runas (Pesadelo+) e Pó Estelar (Arcano+) de chefes e elites
      const chefeFinalMorto = alvo.isBoss && emChefeFinal();
      const qRunas = qtdRunasDoInimigo(dificuldadeAtiva, alvo.isBoss, chefeFinalMorto, !!alvo.isElite);
      for (let r = 0; r < qRunas; r++) {
        const runa = sortearRuna();
        dropsColetadosNaRun.push(runa);
        battleSummary.drops.push(runa);
        pushCombatLog(`* ${RUNAS[idRunaPorNome(runa) ?? "FURIA"].simbolo} Coletou na sacola: ${runa}`);
      }
      const qPo = qtdPoEstelar(dificuldadeAtiva, alvo.isBoss, chefeFinalMorto, !!alvo.isElite);
      if (qPo > 0) {
        for (let k = 0; k < qPo; k++) { dropsColetadosNaRun.push(NOME_PO_ESTELAR); battleSummary.drops.push(NOME_PO_ESTELAR); }
        pushCombatLog(`* ✦ Coletou na sacola: ${NOME_PO_ESTELAR}${qPo > 1 ? ` x${qPo}` : ""}`);
      }

      battleSummary.inimigosDerrotados.push(alvo.name);
      battleSummary.xpGanho += alvo.xpReward;

      // Afixo Explosivo: fere o jogador ao morrer (nunca abaixo de 1 de vida)
      if (alvo.temAfixo("EXPLOSIVO")) {
        const bruto = calcularDanoContraJogador(alvo, MULT_EXPLOSAO, jogador.defense, jogador.danoSofridoMultiplier);
        const real = Math.min(bruto, Math.max(0, jogador.life - 1));
        if (real > 0) {
          jogador.life -= real;
          runStats.danoRecebido += real;
          playSfx("dano", 150);
          tremerDanoRecebido(real >= jogador.maxLife * 0.2);
          if (emChefeFinal()) danoNoChefeFinal = true;
        }
        pushCombatLog(`! 💥 [${AFIXOS.EXPLOSIVO.nome}] ${alvo.name} explodiu: ${real} de dano em você!`);
      }
      battleSummary.ouroGanho += Math.floor(alvo.goldReward * jogador.goldMultiplier);

      // Domínio da Morte (Necromante v1/v2/v3)
      if (skillNecromante) {
        const baseRevive = skillNecromante.nivel === 1 ? 0.20 : skillNecromante.nivel === 2 ? 0.30 : 0.40;
        const intMult = skillNecromante.nivel === 3 ? 0.015 : 0.01;
        const chanceRevive = Math.min(0.70, baseRevive + jogador.intelligence * intMult);
        if (Math.random() < chanceRevive) {
          const hpRatio = skillNecromante.nivel === 1 ? 0.50 : skillNecromante.nivel === 2 ? 0.75 : 1.0;
          const atkRatio = skillNecromante.nivel === 3 ? 1.25 : 1.0;
          const revivido = new enemy(
            `Espectro de ${alvo.name}`,
            Math.max(1, Math.floor(alvo.attackPower * atkRatio)),
            Math.max(1, Math.floor(alvo.maxLife * hpRatio))
          );
          aliadosAtuais.push(revivido);
          pushCombatLog(`* 👻 [Domínio da Morte] ${alvo.name} ergueu-se como seu aliado!`);
        }
      }

      inimigosAtuais.splice(i, 1);
    }
  }
  return mortos;
}

function turnoInimigo() {
  const teveMorte = processarMortes();
  if (inimigosAtuais.length === 0) {
    vencerBatalha();
    return;
  }

  // Velocidade Superior (Keth v1/v2/v3)
  if (teveMorte) {
    const velSup = jogador.skills.find(s => s.nome === "Velocidade Superior");
    if (velSup) {
      const baseChance = velSup.nivel === 1 ? 0.05 : velSup.nivel === 2 ? 0.10 : 0.15;
      const dexScale = velSup.nivel === 1 ? 0.01 : velSup.nivel === 2 ? 0.0125 : 0.015;
      const cap = velSup.nivel === 1 ? 0.35 : velSup.nivel === 2 ? 0.45 : 0.55;
      const chance = Math.min(cap, baseChance + jogador.dexterity * dexScale);
      if (Math.random() < chance) {
        if (velSup.nivel === 3) {
          jogador.energy = Math.min(jogador.maxEnergy, jogador.energy + 15);
        }
        pushCombatLog(`* 🗡️ [Velocidade Superior] Abate veloz concedeu um turno extra!`);
        atualizarLog(`🗡️ Velocidade Superior! Após o abate, você age tão rápido que ganha um turno extra!`, () => {
          setTimeout(() => menuBatalhaPrincipal(true), 700);
        });
        return;
      }
    }
  }

  // Processa passivas de turno dos equipamentos e habilidades
  jogador.processarPassivasDeEquipamento(inimigosAtuais);
  processarMortes();
  if (inimigosAtuais.length === 0) {
    vencerBatalha();
    return;
  }

  if (primeiroTurnoDoCombate) {
    primeiroTurnoDoCombate = false;
  }

  // Sorte de Principiante
  const skillSorte = jogador.skills.find(s => s.nome === "Sorte de Principiante");
  if (skillSorte) {
    const baseChance = skillSorte.nivel === 1 ? 0.04 : skillSorte.nivel === 2 ? 0.07 : 0.10;
    const chance = Math.min(0.25, baseChance + (jogador.luck * 0.008));
    if (Math.random() < chance) {
      pushCombatLog(`* 🍀 [Sorte de Principiante] Turno extra concedido!`);
      atualizarLog(`🍀 Sorte de Principiante! Você ganha um turno extra!`, () => {
        setTimeout(() => menuBatalhaPrincipal(true), 700);
      });
      return;
    }
  }

  // --- FASE ALIADOS ---
  if (aliadosAtuais.length > 0) {
    aliadosAtuais = aliadosAtuais.filter(a => a.life > 0);
    if (aliadosAtuais.length > 0) {
      let logAliados = ``;
      let totalLSAliados = 0;
      aliadosAtuais.forEach(aliado => {
        const vivos = inimigosAtuais.filter(i => i.life > 0);
        if (vivos.length === 0) return;
        const alvo = vivos[Math.floor(Math.random() * vivos.length)]!;
        const causado = alvo.receberDano(aliado.attackPower);
        runStats.danoCausado += causado;
        const lifesteal = jogador.aplicarRouboDeVida(causado);
        totalLSAliados += lifesteal;
        if (lifesteal > 0) runStats.vidaCurada += lifesteal;
        pushCombatLog(`* 👻 ${aliado.name} atacou ${alvo.name} (${causado} dano).`);
        logAliados += `👻 Seu ${aliado.name} ataca ${alvo.name} por ${causado} dano! `;
      });
      if (totalLSAliados > 0) logAliados += `(+${totalLSAliados} HP)`;

      atualizarLog(logAliados.trim(), () => {
        setTimeout(() => faseBardo(), 700);
      });
      return;
    }
  }

  faseBardo();
}

function faseBardo() {
  processarMortes();
  if (inimigosAtuais.length === 0) {
    vencerBatalha();
    return;
  }

  const skillBardo = jogador.skills.find(s => s.nome === "Encanto do Bardo");
  if (skillBardo) {
    const baseEncanto = skillBardo.nivel === 1 ? 0.05 : skillBardo.nivel === 2 ? 0.10 : 0.15;
    const multSorte = skillBardo.nivel === 1 ? 0.01 : skillBardo.nivel === 2 ? 0.012 : 0.015;
    const chanceEncanto = Math.min(0.50, baseEncanto + jogador.luck * multSorte);

    if (Math.random() < chanceEncanto) {
      const alvoIdx = Math.floor(Math.random() * inimigosAtuais.length);
      const atacante = inimigosAtuais[alvoIdx]!;
      const alvoReal = inimigosAtuais.length > 1 ? inimigosAtuais[(alvoIdx + 1) % inimigosAtuais.length]! : atacante;
      const multDano = skillBardo.nivel === 3 ? 1.3 : 1.0;
      const dano = alvoReal.receberDano(Math.floor(atacante.attackPower * multDano));
      runStats.danoCausado += dano;
      const lifesteal = jogador.aplicarRouboDeVida(dano);
      if (lifesteal > 0) runStats.vidaCurada += lifesteal;

      const encantoLog = `🎵 Encanto do Bardo! ${atacante.name} traiu os aliados e golpeou ${alvoReal.name} (${dano} dano)!`;
      pushCombatLog(`* ${encantoLog}`);
      atualizarLog(encantoLog, () => {
        setTimeout(() => faseAtaqueInimigos(), 750);
      });
      return;
    }
  }

  faseAtaqueInimigos();
}

function faseAtaqueInimigos() {
  processarMortes();
  if (inimigosAtuais.length === 0) {
    vencerBatalha();
    return;
  }

  // Processar tempestade contínua da Nevasca (antes de descontar duração dos buffs)
  const nevasca = jogador.activeBuffs.find(b => b.name === "Nevasca");
  if (nevasca) {
    const turnosPassados = Math.max(1, 4 - nevasca.duration);
    const chance = Math.min(0.35, turnosPassados * 0.12);
    const danoNevasca = jogador.calcularDanoSkill(Math.max(5, Math.floor(jogador.intelligence * 0.4) + 10));

    for (const ini of inimigosAtuais) {
      if (ini.life > 0) {
        const causado = ini.receberDano(danoNevasca);
        runStats.danoCausado += causado;
        let msg = `* ❄️ [Nevasca] ${ini.name} sofreu ${causado} de dano glacial.`;
        if (ini.life > 0 && Math.random() < chance) {
          ini.adicionarCondicao({ nome: "Paralisado", duracao: 1 });
          msg += ` [Congelado!]`;
        }
        pushCombatLog(msg);
      }
    }
  }

  // Atualiza bônus da janela de Parry ANTES de processarBuffs expirar Velocidade deste turno
  const temVelocidade = jogador.activeBuffs.some(b => b.name === "Velocidade");
  const imuneAoFrio = jogador.equippedAccessories.some(a => a.name === "Amuleto do Frio");
  const temLentidao = !imuneAoFrio && jogador.condicoes.some(c => c.nome === "Lentidão");
  let parryBonus = (temVelocidade ? 20 : 0) + jogador.bonusJanelaParry + penalidadeJanelaParryClima(jogador);
  if (temLentidao) parryBonus -= 25;
  setParryWindowBonus(parryBonus);

  jogador.processarBuffs();

  const fila: FilaAtaqueInimigo[] = [];
  const reenvolverNoBreu = new Set<enemy>();

  for (let i = inimigosAtuais.length - 1; i >= 0; i--) {
    const ini = inimigosAtuais[i]!;

    // 1. Ticks de dano contínuo (Queimando, Sangrando, Envenenado)
    ini.processarCondicoesInicioTurno();
    if (ini.life <= 0) continue;

    // 2. Amedrontado
    const amedrontado = ini.condicoes.find(c => c.nome === "Amedrontado");
    if (amedrontado) {
      if (Math.random() <= 0.15) {
        pushCombatLog(`* 👻 ${ini.name} fugiu apavorado! (+${ini.xpReward} XP)`);
        jogador.experience += ini.xpReward;
        jogador.levelUp();
        jogador.gold += Math.floor(ini.goldReward * jogador.goldMultiplier);

        inimigosFugindo.push(ini);
        inimigosAtuais.splice(i, 1);

        setTimeout(() => {
          const idx = inimigosFugindo.indexOf(ini);
          if (idx !== -1) {
            inimigosFugindo.splice(idx, 1);
            if (estadoAtual === "BATALHA") render();
          }
        }, 2000);
        continue;
      } else {
        pushCombatLog(`* 😨 ${ini.name} hesitou de medo e não atacou.`);
        ini.consumirDuracaoCondicoes();
        continue;
      }
    }

    // 3. Paralisado ou Atordoado (impede ação e só então consome 1 turno de duração)
    const cc = ini.condicoes.find(c => c.nome === "Paralisado" || c.nome === "Atordoado");
    if (cc) {
      pushCombatLog(`* ⚡ ${ini.name} está ${cc.nome.toLowerCase()} e perdeu a ação!`);
      ini.consumirDuracaoCondicoes();
      continue;
    }

    // 4. Caído
    if (ini.condicoes.some(c => c.nome === "Caído")) {
      pushCombatLog(`* 💫 ${ini.name} gastou o turno se levantando.`);
      ini.condicoes = ini.condicoes.filter(c => c.nome !== "Caído");
      ini.consumirDuracaoCondicoes();
      continue;
    }

    const intencao = ini.intencao ?? rolarIntencao(ini, inimigosAtuais);

    // 5. Guarda: não ataca (a redução de dano valeu durante o turno do jogador)
    if (intencao.tipo === "GUARDA") {
      pushCombatLog(`* 🛡️ ${ini.name} sustentou a guarda e não atacou.`);
      ini.consumirDuracaoCondicoes();
      continue;
    }

    // 6. Cura: restaura o aliado mais ferido; se ninguém estiver ferido, ataca normalmente
    let multDano = intencao.multDano;
    if (intencao.tipo === "CURA") {
      const alvoCura = escolherAlvoCura(inimigosAtuais);
      if (alvoCura) {
        const cura = Math.max(1, Math.floor(alvoCura.maxLife * FRACAO_CURA));
        alvoCura.life = Math.min(alvoCura.maxLife, alvoCura.life + cura);
        pushCombatLog(`! ✨ ${ini.name} curou ${alvoCura === ini ? "a si mesmo" : alvoCura.name} (+${cura} HP).`);
        ini.consumirDuracaoCondicoes();
        continue;
      }
      multDano = MULT_INTENCAO.ATAQUE;
    }

    // 7. Envenenado (chance de errar o golpe)
    const envenenado = ini.condicoes.find(c => c.nome === "Envenenado");
    if (envenenado) {
      const stacks = envenenado.stacks || 1;
      const missChance = Math.min(0.50, stacks * 0.05);
      if (Math.random() <= missChance) {
        pushCombatLog(`* 🤢 ${ini.name} cambaleou pelo veneno e errou o golpe!`);
        ini.consumirDuracaoCondicoes();
        continue;
      }
    }

    // 8. Golpe anunciado (o valor é o mesmo exibido na tag de intenção) entra na fila de defesa
    ini.turnosAgidos++;
    const dano = calcularDanoContraJogador(ini, multDano, jogador.defense, jogador.danoSofridoMultiplier);
    const tipoGolpe: TipoIntencao = intencao.tipo === "CURA" ? "ATAQUE" : intencao.tipo;
    const rotuloCustom = intencao.rotulo !== "ATQ" && intencao.rotulo !== "PESADO" ? intencao.rotulo : undefined;
    const entrada: FilaAtaqueInimigo = {
      ini,
      tipo: tipoGolpe,
      rotulo: rotuloCustom ?? ROTULO_GOLPE[tipoGolpe] ?? intencao.rotulo,
      dano,
      batidas: batidasDoGolpe(ini, tipoGolpe),
    };
    if (intencao.condicao && (tipoGolpe === "ESPECIAL" || tipoGolpe === "SELO" || tipoGolpe === "PESADO")) entrada.condicao = intencao.condicao;
    if (tipoGolpe === "ESPECIAL" || tipoGolpe === "AREA" || tipoGolpe === "SELO" || tipoGolpe === "RAJADA") entrada.rotulo = intencao.rotulo;
    if (intencao.modoParry) entrada.modoParry = intencao.modoParry;
    if (intencao.multVelocidadeParry !== undefined) entrada.multVelocidadeParry = intencao.multVelocidadeParry;
    if (intencao.drenarVida) entrada.drenarVida = true;
    if (intencao.vulneravelPerfeitoTurnos !== undefined) entrada.vulneravelPerfeitoTurnos = intencao.vulneravelPerfeitoTurnos;
    if (intencao.padraoArena) entrada.padraoArena = intencao.padraoArena;
    if (intencao.qtdAlvosFixo !== undefined) entrada.qtdAlvosFixo = intencao.qtdAlvosFixo;
    if (intencao.velMiraMult !== undefined) entrada.velMiraMult = intencao.velMiraMult;
    const minigame = MINIGAME_DA_INTENCAO[tipoGolpe];
    if (minigame) entrada.minigame = minigame;
    if (golpeEhDeSombra(entrada.rotulo)) reenvolverNoBreu.add(ini);
    if (ini.temAfixo("AMALDICOADOR") && !entrada.condicao) {
      const nome = MALDICOES_AMALDICOADOR[Math.floor(Math.random() * MALDICOES_AMALDICOADOR.length)]!;
      entrada.condicao = nome === "Lentidão"
        ? { nome, duracao: 2 }
        : { nome, duracao: 3, danoOpcional: Math.max(3, Math.floor(ini.attackPower * 0.15)) };
    }
    fila.push(entrada);
    const cicloAfixo = ini.turnosAgidos % CICLO_VELOZ_INVOCADOR === 0;
    if (cicloAfixo && ini.temAfixo("VELOZ")) {
      fila.push({ ini, tipo: "ATAQUE", rotulo: "ATAQUE VELOZ", batidas: 1,
        dano: calcularDanoContraJogador(ini, MULT_INTENCAO.ATAQUE, jogador.defense, jogador.danoSofridoMultiplier) });
      pushCombatLog(`! 💨 [${AFIXOS.VELOZ.nome}] ${ini.name} ataca duas vezes!`);
    }
    if (cicloAfixo && ini.temAfixo("INVOCADOR") && inimigosAtuais.filter(x => x.life > 0).length < 5) {
      invocarLacaio(ini);
    }

    if (tipoGolpe === "PESADO") {
      const descCombo = entrada.batidas === 3 ? " em combo triplo" : entrada.batidas === 2 ? " em combo duplo" : "";
      pushCombatLog(`! 💢 ${ini.name} desfere ${entrada.rotulo} (${dano})${descCombo}!`);
    } else if (tipoGolpe !== "ATAQUE") {
      pushCombatLog(`! ${ini.name} prepara ${intencao.rotulo} (${dano})!`);
    }
    ini.consumirDuracaoCondicoes();
  }

  // Maré Caótica: a cada 3 turnos, um inimigo que já ia atacar ataca uma vez a mais
  turnosMareCaotica++;
  if (temAgouro("MARE_CAOTICA") && turnosMareCaotica % CICLO_MARE_CAOTICA === 0) {
    const candidatos = fila.filter(f => f.ini.life > 0);
    const escolhido = candidatos[Math.floor(Math.random() * candidatos.length)];
    if (escolhido) {
      const ini = escolhido.ini;
      fila.push({ ini, tipo: "ATAQUE", rotulo: "MARÉ CAÓTICA", batidas: 1,
        dano: calcularDanoContraJogador(ini, MULT_INTENCAO.ATAQUE, jogador.defense, jogador.danoSofridoMultiplier) });
      pushCombatLog(`! 🌊 [Maré Caótica] ${ini.name} é arrastado pela maré e ataca de novo!`);
    }
  }

  processarMortes();
  if (inimigosAtuais.length === 0) {
    vencerBatalha();
    return;
  }

  if (fila.length === 0) {
    atualizarBreuFimTurnoInimigo(inimigosAtuais, reenvolverNoBreu);
    avancarIntencoes();
    atualizarLog("Os inimigos não conseguiram atacar!", () => {
      setTimeout(() => menuBatalhaPrincipal(true), 700);
    });
    return;
  }

  // A ordem da fila segue a ordem dos inimigos na tela (esquerda → direita)
  fila.reverse();
  opcoesAcao = [];
  render();

  executarFilaDefesa(fila, 0, {
    linhas: [], danoTotal: 0, rupturaTotal: 0, perfeitos: 0,
    temVelocidade, marcoDesbloqueado: false, reenvolverNoBreu,
  });
}

// --- INTENÇÕES, PARRY 2.0 E FLUXO DE RECURSOS ---

/** Sorteia intenção para todo inimigo vivo que ainda não anunciou a próxima ação. */
function garantirIntencoes() {
  for (const ini of inimigosAtuais) {
    if (ini.life > 0 && !ini.intencao) {
      ini.intencao = rolarIntencao(ini, inimigosAtuais);
    }
  }
}

/** Encerra as intenções do turno inimigo que passou e anuncia as próximas. */
function avancarIntencoes() {
  for (const ini of inimigosAtuais) ini.consumirIntencao();
  garantirIntencoes();
}

/** Restaura Mana ou Energia respeitando o máximo; retorna o quanto foi realmente recuperado. */
function recuperarRecurso(tipo: "mana" | "energia", quantidade: number): number {
  if (quantidade <= 0) return 0;
  if (tipo === "mana") {
    if (jogador.maxMana <= 0) return 0;
    const antes = jogador.mana;
    jogador.mana = Math.min(jogador.maxMana, jogador.mana + quantidade);
    return jogador.mana - antes;
  }
  if (jogador.maxEnergy <= 0) return 0;
  const antes = jogador.energy;
  jogador.energy = Math.min(jogador.maxEnergy, jogador.energy + quantidade);
  return jogador.energy - antes;
}

const VALOR_GRAU_ESCALA: Record<string, number> = { S: 6, A: 5, B: 4, C: 3, D: 2, E: 1 };

/** Armas cujo melhor escalonamento é Inteligência (cajados, tomos, instrumentos) canalizam Mana. */
function armaEhArcana(arma: IWeapons): boolean {
  const s = arma.scaling;
  const grauInt = VALOR_GRAU_ESCALA[s.intelligence] ?? 0;
  const grauFisico = Math.max(VALOR_GRAU_ESCALA[s.strength] ?? 0, VALOR_GRAU_ESCALA[s.dexterity] ?? 0);
  return grauInt > grauFisico;
}

/** Fragmentos de Grau que um inimigo deixa: chefe do andar 2, chefe final 4, elite 50% de chance de 1. */
function qtdFragmentosGrau(alvo: enemy): number {
  if (dificuldadeAtiva <= 0) return 0;
  if (alvo.isBoss) return emChefeFinal() ? 4 : 2;
  if (alvo.isElite) return Math.random() < 0.5 ? 1 : 0;
  return 0;
}

/** Arma achada na run: vai para a sacola e já luta com o Grau da dificuldade atual. */
function registrarArmaDaRun(nome: string): void {
  armasEncontradasNaRun.push(nome);
  if (dificuldadeAtiva > (jogador.grausItens[nome] ?? 0)) jogador.grausItens[nome] = dificuldadeAtiva;
}

/** Arcos, bestas e armas arcanas atacam à distância (o afixo Espinhoso não devolve dano). */
function armaADistancia(arma: IWeapons): boolean {
  return armaEhArcana(arma) || /\b(Arco|Besta|Funda|Zarabatana)\b/i.test(arma.name);
}

/** Afixo Espinhoso: devolve dano ao jogador (nunca abaixo de 1 de vida). */
enemy.aoRefletirEspinhos = (dano, ini) => {
  const real = Math.min(dano, Math.max(0, jogador.life - 1));
  if (real <= 0) return;
  jogador.life -= real;
  runStats.danoRecebido += real;
  playSfx("dano");
  tremerDanoRecebido(real >= jogador.maxLife * 0.2);
  pushCombatLog(`! 🌵 [${AFIXOS.ESPINHOSO.nome}] ${ini.name} devolveu ${real} de dano!`);
};

/** Afixo Invocador: chama um lacaio fraco do andar (sem afixos, recompensa reduzida). */
function invocarLacaio(invocador: enemy): void {
  const lista = getMonstrosPorAndar()[andarAtual] ?? [];
  const nome = lista[Math.floor(Math.random() * lista.length)] ?? invocador.name;
  const atk = Math.max(1, Math.floor(invocador.attackPower * 0.4));
  const hp = Math.max(10, Math.floor(invocador.maxLife * 0.3));
  const lacaio = new enemy(nome, atk, hp, false);
  lacaio.xpReward = Math.floor(invocador.xpReward * 0.25);
  lacaio.goldReward = Math.floor(invocador.goldReward * 0.25);
  inimigosAtuais.push(lacaio);
  registrarMonstroNoDiario(nome);
  pushCombatLog(`! 🔮 [${AFIXOS.INVOCADOR.nome}] ${invocador.name} invocou ${nome}!`);
}

const MALDICOES_AMALDICOADOR = ["Queimando", "Envenenado", "Lentidão"] as const;

const REGEN_ATAQUE_BASICO_MIN = 6;
const REGEN_ATAQUE_BASICO_PCT = 0.06;
const REGEN_FIM_DE_SALA_PCT = 0.15;
const REGEN_PARRY_PERFEITO_EP = 10;

/** Ataques básicos recuperam Energia (armas marciais) ou Mana (armas arcanas). */
function regenerarPorAtaqueBasico(): string {
  if (armaEhArcana(jogador.equippedWeapon)) {
    const ganho = recuperarRecurso("mana", Math.max(REGEN_ATAQUE_BASICO_MIN, Math.floor(jogador.maxMana * REGEN_ATAQUE_BASICO_PCT)));
    return ganho > 0 ? `+${ganho} MP` : "";
  }
  const ganho = recuperarRecurso("energia", Math.max(REGEN_ATAQUE_BASICO_MIN, Math.floor(jogador.maxEnergy * REGEN_ATAQUE_BASICO_PCT)));
  return ganho > 0 ? `+${ganho} EP` : "";
}

const ICONE_CONDICAO: Record<string, string> = {
  Queimando: "🔥", Envenenado: "🤢", Paralisado: "⚡", Caído: "💢", Lentidão: "🐌", Amedrontado: "😨",
};

// =================================================================
// DEFESA ATIVA 3.0 — Fila encadeada por inimigo (Fase 4.1)
// =================================================================

/** Um golpe na fila defensiva do turno inimigo. */
interface FilaAtaqueInimigo {
  ini: enemy;
  tipo: TipoIntencao;
  /** Nome do golpe no cabeçalho (ex.: "GOLPE PESADO", "RAJADA ◎"). */
  rotulo: string;
  /** Dano integral anunciado na tag de intenção. */
  dano: number;
  /** Batidas de Parry exigidas (2 = Parry Duplo, 3 = Parry Triplo). */
  batidas: number;
  condicao?: Condicao;
  minigame?: MinigameIntencao;
  modoParry?: ModoParry;
  multVelocidadeParry?: number;
  drenarVida?: boolean;
  vulneravelPerfeitoTurnos?: number;
  padraoArena?: PadraoArenaEsquiva;
  qtdAlvosFixo?: number;
  velMiraMult?: number;
}

interface ResumoDefesa {
  linhas: string[];
  danoTotal: number;
  /** Parte do dano que passou só pela Ruptura (defesas perfeitas). */
  rupturaTotal: number;
  perfeitos: number;
  temVelocidade: boolean;
  marcoDesbloqueado: boolean;
  reenvolverNoBreu: Set<enemy>;
}

const ROTULO_GOLPE: Partial<Record<TipoIntencao, string>> = {
  ATAQUE: "ATAQUE",
  PESADO: "GOLPE PESADO",
};

/** Modo da barra de Parry do combate atual (as Fases 4.2/4.3 trocam por clima ou Soberano). */
let modoParryDoCombate: ModoParry = "NORMAL";

const REGEN_COMBO_PERFEITO_EP = 15;
const REGEN_MINIGAME_PERFEITO_EP = 10;

function resultadoGeral(partes: ResultadoParry[]): ResultadoParry {
  if (partes.every(p => p === "PERFEITO")) return "PERFEITO";
  if (partes.every(p => p === "FALHA")) return "FALHA";
  return "PARCIAL";
}

/** Mostra o dano recebido por um instante dentro do painel de defesa. */
function flashDanoDefesa(texto: string, cor: string) {
  const cont = document.getElementById("parry-container");
  if (!cont) return;
  cont.insertAdjacentHTML("beforeend", `<div class="defesa-dano" style="color:${cor};">${texto}</div>`);
}

/** Resolve os atacantes um a um, na mesma tela de defesa, sem fechar e reabrir modais. */
function executarFilaDefesa(fila: FilaAtaqueInimigo[], i: number, resumo: ResumoDefesa) {
  // Fim da fila: fecha a defesa e mostra o resumo do turno
  if (i >= fila.length) {
    finalizarFilaDefesa(resumo);
    return;
  }

  const golpe = fila[i]!;
  // Atacante morreu no meio da fila (ex.: Espinhos) → remove fisicamente o golpe
  if (golpe.ini.life <= 0 || !inimigosAtuais.includes(golpe.ini)) {
    executarFilaDefesa(fila, i + 1, resumo);
    return;
  }

  const rotulo = `[${i + 1}/${fila.length}] ${golpe.ini.name} — ${golpe.rotulo} (${golpe.dano})`;
  const pesado = golpe.tipo === "PESADO";
  const aoResolver = (partes: ResultadoParry[], detalhe: string) => {
    aplicarGolpeDaFila(golpe, partes, detalhe, resumo);

    // Derrota no meio da fila: interrompe os ataques restantes
    if (jogador.life <= 0) {
      fecharOverlayDefesa();
      avancarIntencoes();
      resumo.linhas.push(`<span style="color:#ff6b6b;">Você caiu antes do fim da investida.</span>`);
      atualizarLog(resumo.linhas.join("<br>"), () => {
        setTimeout(() => menuBatalhaPrincipal(true), 600);
      });
      return;
    }
    // Espinhos podem ter matado o último inimigo
    processarMortes();
    if (inimigosAtuais.length === 0) {
      fecharOverlayDefesa();
      vencerBatalha();
      return;
    }
    render();
    executarFilaDefesa(fila, i + 1, resumo);
  };

  if (golpe.minigame) {
    const cfgMinigame: Parameters<typeof iniciarMinigameDefesa>[1] = {
      rotulo,
      destreza: jogador.dexterity,
      inteligencia: jogador.intelligence,
      velocidade: resumo.temVelocidade,
      nivel: golpe.ini.isBoss ? 2 : golpe.ini.isElite ? 1 : 0,
      variante: golpe.rotulo.split(" ")[0] ?? "MALDIÇÃO",
      pesado: golpe.tipo === "AREA",
      multVelocidadeAvatar: multiplicadorVelocidadeAvatarClima(jogador),
    };
    if (golpe.padraoArena) cfgMinigame.padraoArena = golpe.padraoArena;
    if (golpe.qtdAlvosFixo !== undefined) cfgMinigame.qtdAlvosFixo = golpe.qtdAlvosFixo;
    if (golpe.velMiraMult !== undefined) cfgMinigame.velMiraMult = golpe.velMiraMult;
    iniciarMinigameDefesa(golpe.minigame, cfgMinigame, (r) => aoResolver(r.partes, r.detalhe));
    return;
  }

  showParryBar((resultados) => aoResolver(resultados, ""), {
    rotulo,
    multiplicadorVelocidade: (pesado ? 1.25 : 1.0) * (golpe.multVelocidadeParry ?? 1.0),
    batidas: golpe.batidas,
    modo: golpe.modoParry ?? modoParryDoCombate,
    pesado,
  });
}

/** Aplica o resultado da defesa contra UM atacante: dano, passivas, condições e recursos. */
function aplicarGolpeDaFila(golpe: FilaAtaqueInimigo, partes: ResultadoParry[], detalhe: string, resumo: ResumoDefesa) {
  const { ini } = golpe;
  const resultado = resultadoGeral(partes);
  const tagDetalhe = detalhe ? ` ${detalhe}` : "";
  const ehCombo = !golpe.minigame && golpe.batidas > 1;

  if (resultado === "PERFEITO") runStats.parryAcertos++;
  else if (resultado === "PARCIAL") runStats.parryParciais++;
  else runStats.parryErros++;

  // --- PERFEITO: golpe anulado ---
  if (resultado === "PERFEITO") {
    resumo.perfeitos++;
    resumo.reenvolverNoBreu.delete(ini);
    iluminarInimigoNoBreu(ini, "Defesa Perfeita");
    // Atualiza o bônus de Parry caso o clima tenha mudado durante a fila
    const ganhoBase = ehCombo ? REGEN_COMBO_PERFEITO_EP : golpe.minigame ? REGEN_MINIGAME_PERFEITO_EP : REGEN_PARRY_PERFEITO_EP;
    const ganhoEP = recuperarRecurso("energia", ganhoBase);
    const tagEP = ganhoEP > 0 ? ` (+${ganhoEP} EP)` : "";
    let extra = "";
    if (ehCombo) {
      const durVuln = golpe.vulneravelPerfeitoTurnos ?? 1;
      ini.adicionarCondicao({ nome: "Vulnerável", duracao: durVuln });
      extra = ` Postura de ${ini.name} rompida: Vulnerável (${durVuln}t)!`;
    }
    const nomeDefesa = golpe.minigame ? "DEFESA PERFEITA" : ehCombo ? "COMBO APARADO" : "PARRY PERFEITO";
    // Ruptura (Pesadelo+): parte do golpe passa mesmo na defesa perfeita. Não conta para o Intocável.
    // rupturaAtual já desconta a Firmeza do Altar; a Mítica Sangue Frio anula a Ruptura
    const sangueFrio = jogador.skills.find((s): s is SangueFrio => s instanceof SangueFrio);
    const ruptura = sangueFrio ? 0 : Math.floor(golpe.dano * rupturaAtual);
    const tagRuptura = ruptura > 0 ? ` Ruptura: ${ruptura} passou.` : "";
    if (ruptura > 0) {
      jogador.life -= ruptura;
      runStats.danoRecebido += ruptura;
      resumo.danoTotal += ruptura;
      resumo.rupturaTotal += ruptura;
    }
    // Runa da Égide: o PERFEITO cura 3% da vida máxima por runa
    const egide = jogador.runas.EGIDE ?? 0;
    if (egide > 0 && jogador.life > 0 && jogador.life < jogador.maxLife) {
      const curaEgide = Math.min(jogador.maxLife - jogador.life, Math.max(1, Math.floor(jogador.maxLife * RUNA_EGIDE * egide)));
      jogador.life += curaEgide;
      runStats.vidaCurada += curaEgide;
      pushCombatLog(`* ${RUNAS.EGIDE.simbolo} [${RUNAS.EGIDE.nome}] O PERFEITO fechou suas feridas (+${curaEgide} HP).`);
    }
    if (sangueFrio) {
      const mp = Math.min(jogador.maxMana - jogador.mana, sangueFrio.mana);
      if (mp > 0) { jogador.mana += mp; extra += ` Sangue Frio: +${mp} MP.`; }
    }
    // Mítica Contragolpe Perfeito: o PERFEITO devolve um golpe no atacante
    const contragolpe = jogador.skills.find((s): s is ContragolpePerfeito => s instanceof ContragolpePerfeito);
    if (contragolpe && ini.life > 0) {
      const causado = ini.receberDano(Math.max(1, Math.floor(jogador.danoComArma() * contragolpe.pct)));
      runStats.danoCausado += causado;
      extra += ` Contragolpe: ${causado} de dano em ${ini.name}${ini.life <= 0 ? " (derrotado!)" : ""}.`;
    }
    pushCombatLog(`* ⚔️ ${nomeDefesa}! ${ini.name}: ${golpe.dano - ruptura} de dano anulado.${tagRuptura}${tagEP}${extra}`);
    resumo.linhas.push(`<span style="color:#ffd43b;">${nomeDefesa}</span> contra ${ini.name}${tagDetalhe}${tagEP}.${ruptura > 0 ? ` <span style="color:${difAtiva().cor};">Ruptura: −${ruptura} HP.</span>` : ""}${extra}`);
    flashDanoDefesa(ruptura > 0 ? `-${ruptura} HP · Ruptura${tagEP}` : `0 dano${tagEP}`, "#ffd43b");

    if (parryStreak >= 10 && !temFlag("marco_10_parrys") && !resumo.marcoDesbloqueado) {
      desbloquearFlag("marco_10_parrys");
      resumo.marcoDesbloqueado = true;
      resumo.linhas.push(`<span style="color:#ffd700">🏆 MARCO DESBLOQUEADO: Mestre do Parry! (+3 Destreza Permanente)</span>`);
    }
    return;
  }

  const parcial = resultado === "PARCIAL";

  // --- FALHA total: Evasivo e Entre Sombras ainda podem salvar ---
  if (!parcial) {
    const skillEvasivo = jogador.skills.find(s => s.nome === "Evasivo");
    if (skillEvasivo) {
      const baseDodge = skillEvasivo.nivel === 1 ? 0.05 : skillEvasivo.nivel === 2 ? 0.10 : 0.15;
      const dexDodge = skillEvasivo.nivel === 1 ? 0.015 : skillEvasivo.nivel === 2 ? 0.0175 : 0.02;
      const capDodge = skillEvasivo.nivel === 1 ? 0.35 : skillEvasivo.nivel === 2 ? 0.45 : 0.55;
      const chanceEsquiva = Math.min(capDodge, baseDodge + jogador.dexterity * dexDodge);
      if (Math.random() < chanceEsquiva) {
        if (jogador.classe === "Keth") jogador.adicionarBuff({ name: "Prontidão", duration: 1 });
        if (skillEvasivo.nivel === 3) jogador.energy = Math.min(jogador.maxEnergy, jogador.energy + 15);
        runStats.esquivas++;
        pushCombatLog(`* 💨 EVASIVO! Você esquivou de ${golpe.dano} de dano de ${ini.name}!`);
        resumo.linhas.push(`💨 Evasivo! Você desviou de ${ini.name} por um fio (${(chanceEsquiva * 100).toFixed(0)}%).`);
        flashDanoDefesa("ESQUIVOU!", "#74c0fc");
        return;
      }
    }
    if (jogador._armorPassivaAtiva === "Entre Sombras" && Math.random() < 0.20) {
      runStats.esquivas++;
      pushCombatLog(`* 🌑 [Entre Sombras] Você atravessou ${golpe.dano} de dano de ${ini.name} pelo vazio!`);
      resumo.linhas.push(`🌑 Entre Sombras! O golpe de ${ini.name} atravessa seu corpo sem tocá-lo.`);
      flashDanoDefesa("ATRAVESSOU!", "#cc5de8");
      return;
    }
  }

  // --- Dano: média das partes (cada parte PERFEITO 0%, PARCIAL 50%/30%, FALHA 100%) ---
  const fracaoParcial = jogador._armorPassivaAtiva === "Muralha Antiga" ? 0.3 : FRACAO_DANO_PARCIAL;
  const fracao = partes.reduce((acc, p) => acc + (p === "PERFEITO" ? difAtiva().ruptura : p === "PARCIAL" ? fracaoParcial : 1), 0) / partes.length;
  let danoFinal = Math.floor(golpe.dano * fracao);
  const bastiaoAtivo = jogador._armorPassivaAtiva === "Bastião" && jogador.life > jogador.maxLife * 0.5;
  if (bastiaoAtivo) danoFinal = Math.floor(danoFinal * 0.90);
  danoFinal = Math.max(1, danoFinal);
  jogador.life -= danoFinal;
  if (danoFinal > 0 && emChefeFinal()) danoNoChefeFinal = true;
  if (danoFinal > 0 && temAgouro("LUA_DE_SANGUE") && ini.life > 0 && ini.life < ini.maxLife) {
    const curaLua = Math.min(ini.maxLife - ini.life, Math.max(1, Math.floor(ini.maxLife * CURA_LUA_DE_SANGUE)));
    ini.life += curaLua;
    pushCombatLog(`! 🩸 [Lua de Sangue] ${ini.name} bebe o seu sangue (+${curaLua} HP).`);
  }
  runStats.danoRecebido += danoFinal;
  resumo.danoTotal += danoFinal;

  const bastMsg = bastiaoAtivo ? " [Bastião: -10%]" : "";
  const muralhaMsg = parcial && fracaoParcial < FRACAO_DANO_PARCIAL ? " [Muralha Antiga]" : "";
  if (parcial) {
    pushCombatLog(`* 🛡️ DEFESA PARCIAL contra ${ini.name}: ${danoFinal}/${golpe.dano} de dano.${bastMsg}${muralhaMsg}`);
    resumo.linhas.push(`<span style="color:#51cf66;">Defesa parcial</span> contra ${ini.name}${tagDetalhe}: ${danoFinal}/${golpe.dano} de dano.${bastMsg}${muralhaMsg}`);
  } else {
    pushCombatLog(`! ${ini.name} acertou você: ${danoFinal} de dano!${bastMsg}`);
    resumo.linhas.push(`<span style="color:#ff6b6b;">${ini.name} acertou</span>${tagDetalhe}: ${danoFinal} de dano.${bastMsg}`);
  }
  flashDanoDefesa(`-${danoFinal} HP`, parcial ? "#51cf66" : "#ff6b6b");
  playSfx("dano");
  tremerDanoRecebido(danoFinal >= jogador.maxLife * 0.2);

  // Armadura de Espinhos: reflete apenas no atacante deste golpe
  if (jogador.equippedArmor?.passiva?.onTakeDamage && danoFinal > 0) {
    jogador.equippedArmor.passiva.onTakeDamage(jogador, [ini], danoFinal, (msg) => {
      const limpo = msg.replace(/<br>/g, "").trim();
      resumo.linhas.push(limpo);
      pushCombatLog(`* ${limpo}`);
    });
    if (ini.life <= 0) {
      pushCombatLog(`* 🌵 ${ini.name} sucumbiu aos espinhos!`);
      resumo.linhas.push(`🌵 ${ini.name} sucumbiu aos espinhos!`);
    } else {
      verificarTransicaoFase2Soberano(ini);
    }
  }

  // Condições do golpe: garantidas na falha; na defesa parcial, ESPECIAL tem 50% de ser evitada
  // e o SELO reduz a duração em 1 turno (debuff de 1 turno é evitado).
  const aplicarCondicao = (c: Condicao) => {
    jogador.adicionarCondicao({ ...c });
    playSfx("debuff", 250);
    const icone = ICONE_CONDICAO[c.nome] ?? "!";
    resumo.linhas.push(`${icone} ${ini.name} aplicou ${c.nome} (${c.duracao}t) em você!`);
    pushCombatLog(`! ${icone} ${ini.name} aplicou ${c.nome} em você!`);
  };
  if (golpe.condicao) {
    if (!parcial) {
      aplicarCondicao(golpe.condicao);
    } else if (golpe.tipo === "SELO") {
      const duracao = golpe.condicao.duracao - 1;
      if (duracao >= 1) aplicarCondicao({ ...golpe.condicao, duracao });
      else pushCombatLog(`* 🛡️ O selo parcial evitou ${golpe.condicao.nome} de ${ini.name}.`);
    } else if (Math.random() < 0.5) {
      pushCombatLog(`* 🛡️ O bloqueio evitou ${golpe.condicao.nome} de ${ini.name}.`);
    } else {
      aplicarCondicao(golpe.condicao);
    }
  }

  // Montanha de Gelo: sofrer golpe [CONGELAR] sem Parry Perfeito eleva a Geada em +1
  if (golpe.rotulo === "CONGELAR" && elevarGeada(1, jogador, `golpe glacial de ${ini.name}`)) {
    const teto = tetoGeada(jogador);
    resumo.linhas.push(`<span style="color:#4fc3f7;">❄️ Geada subiu para Nv.${getNivelGeada()}/${teto}!</span>`);
    const temLentidao = !jogador.equippedAccessories.some(a => a.name === "Amuleto do Frio") && jogador.condicoes.some(c => c.nome === "Lentidão");
    setParryWindowBonus((resumo.temVelocidade ? 20 : 0) + jogador.bonusJanelaParry + penalidadeJanelaParryClima(jogador) - (temLentidao ? 25 : 0));
  }

  // Afixo Vampírico: cura 20% do dano que conectou
  if (ini.temAfixo("VAMPIRICO") && danoFinal > 0 && ini.life > 0 && ini.life < ini.maxLife) {
    const cura = Math.min(ini.maxLife - ini.life, Math.max(1, Math.floor(danoFinal * ROUBO_VAMPIRICO)));
    ini.life += cura;
    pushCombatLog(`! 🩸 [${AFIXOS.VAMPIRICO.nome}] ${ini.name} drenou +${cura} HP.`);
    resumo.linhas.push(`<span style="color:${AFIXOS.VAMPIRICO.cor};">🩸 ${ini.name} drenou +${cura} HP.</span>`);
  }

  // Colheita de Almas (Senhor das Trevas): cura o Soberano em 100% do dano causado ao jogador
  if (golpe.drenarVida && danoFinal > 0 && ini.life > 0) {
    const antesBoss = ini.life;
    ini.life = Math.min(ini.maxLife, ini.life + danoFinal);
    const drenado = ini.life - antesBoss;
    if (drenado > 0) {
      pushCombatLog(`! 🌑 [Colheita de Almas] ${ini.name} drenou +${drenado} HP de você!`);
      resumo.linhas.push(`<span style="color:#c77dff;">🌑 Colheita de Almas: ${ini.name} drenou +${drenado} HP!</span>`);
    }
  }

  // Modo ERUPÇÃO: bloqueio parcial ainda queima; só o PERFEITO isola o calor
  if (parcial && (golpe.modoParry ?? modoParryDoCombate) === "ERUPCAO" && !golpe.minigame) {
    aplicarCondicao({ nome: "Queimando", duracao: 1, danoOpcional: Math.max(3, Math.floor(golpe.dano * 0.2)) });
  }
}

function finalizarFilaDefesa(resumo: ResumoDefesa) {
  fecharOverlayDefesa();
  atualizarBreuFimTurnoInimigo(inimigosAtuais, resumo.reenvolverNoBreu);
  avancarIntencoes();
  const titulo = resumo.danoTotal === resumo.rupturaTotal
    ? `<span style="color:#ffd43b;">Você defendeu toda a investida!</span>${resumo.rupturaTotal > 0 ? ` A Ruptura ainda tirou ${resumo.rupturaTotal} HP.` : ""}`
    : `Você sofreu ${resumo.danoTotal} de dano neste turno.`;
  atualizarLog(`${titulo}<br>${resumo.linhas.join("<br>")}`, () => {
    setTimeout(() => menuBatalhaPrincipal(true), 500);
  });
}

// --- EVENTOS E ESCOLHA DE SALAS ---

let combateAtualIsElite = false;
let mensagemRecompensaElite = "";
let salaEscolhidaDescricao: RoomDescription | null = null;
function gerarOpcoesDeSala() {
  if (salaAtual === 6) {
    estadoAtual = "ESCOLHA_SALA";
    const descBoss = sortearDescricaoSala(expedicaoAtiva, "boss", descricoesUsadasNaRun, andarAtual);
    logMensagem = descBoss ? descBoss.texto : "Uma aura pesada emana da próxima sala... O Boss aguarda!";
    opcoesAcao = [
      {
        texto: "Entrar no Covil do Boss", acao: () => {
          if (descBoss) { descricoesUsadasNaRun.add(descBoss.id); salaEscolhidaDescricao = descBoss; }
          combateAtualIsElite = false; avancarSala();
        }
      }
    ];
    render();
    return;
  }

  if (salaAtual === 7) {
    estadoAtual = "EVENTO_PORTAL";
    logMensagem = "Com o Boss derrotado, um Portal de Extração se abre diante de você, emanando uma energia segura.";
    opcoesAcao = [
      { texto: "🌀 Entrar no Portal (Extrair 100% do Espólio)", acao: () => extrairJogador() },
      { texto: "Avançar para o Próximo Andar", acao: () => { combateAtualIsElite = false; avancarSala(); } }
    ];
    render();
    return;
  }

  estadoAtual = "ESCOLHA_SALA";
  logMensagem = "Escolha seu próximo destino:";

  prepararAndarSeNecessario();
  const temFogueira = (salaAtual === 5) && !temAgouro("VIGILIA");
  const opcoesPossiveis: typeof opcoesAcao = [];

  if (temFogueira) {
    const descFogueira = sortearDescricaoSala(expedicaoAtiva, "fogueira", descricoesUsadasNaRun, andarAtual);
    const textoFogueira = descFogueira ? descFogueira.texto : "Fogueira";
    opcoesPossiveis.push({
      texto: textoFogueira, acao: () => {
        if (descFogueira) descricoesUsadasNaRun.add(descFogueira.id);
        ultimoEventoSala = "FOGUEIRA"; marcarSala("FOGUEIRA"); eventoFogueira();
      }
    });

    const descCombate = sortearDescricaoSala(expedicaoAtiva, "combate", descricoesUsadasNaRun, andarAtual);
    const textoCombate = descCombate ? descCombate.texto : "Combate Comum";
    opcoesPossiveis.push({
      texto: textoCombate, acao: () => {
        if (descCombate) { descricoesUsadasNaRun.add(descCombate.id); salaEscolhidaDescricao = descCombate; }
        marcarSala("COMBATE"); combateAtualIsElite = false; avancarSala();
      }
    });
  } else {
    const numPortas = Math.random() < 0.3 ? 3 : 2;
    const tipos = ["COMBATE", "ELITE", "FOGUEIRA", "ALTAR", "BAU", "PORTAL", "MERCADOR", "MISTERIO"];
    const pesos = [52, 15 * difAtiva().multElite, temAgouro("VIGILIA") ? 0 : 5, 5, 5, 5, 6, 8];

    // Fase 4.4: permite até 2 portas COMBATE simultâneas (com pistas e criaturas distintas!),
    // enquanto eventos e elites continuam limitados a no máximo 1 por encruzilhada.
    const selecionados: string[] = [];
    let contagemCombate = 0;
    while (selecionados.length < numPortas) {
      const sum = pesos.reduce((a, b) => a + b, 0);
      const r = Math.random() * sum;
      let acc = 0;
      for (let i = 0; i < tipos.length; i++) {
        acc += pesos[i]!;
        if (r <= acc) {
          const tipoSorteado = tipos[i]!;
          if (tipoSorteado === ultimoEventoSala && !["COMBATE", "ELITE"].includes(tipoSorteado)) {
            break;
          }
          if (tipoSorteado === "COMBATE") {
            if (contagemCombate >= 2) break;
            contagemCombate++;
            selecionados.push(tipoSorteado);
          } else {
            if (selecionados.includes(tipoSorteado)) break;
            selecionados.push(tipoSorteado);
          }
          break;
        }
      }
    }

    const idsNasPortas = new Set<string>();
    const gruposMonstrosNasPortas = new Set<string>();

    selecionados.forEach(tipo => {
      let desc: RoomDescription | null = null;
      let texto = "";
      switch (tipo) {
        case "COMBATE":
          desc = sortearDescricaoSala(expedicaoAtiva, "combate", descricoesUsadasNaRun, andarAtual, idsNasPortas, gruposMonstrosNasPortas);
          if (desc) {
            idsNasPortas.add(desc.id);
            gruposMonstrosNasPortas.add(chaveGrupoMonstros(desc));
          }
          texto = desc ? desc.texto : "Combate Comum";
          opcoesPossiveis.push({
            texto: texto, acao: () => {
              if (desc) { descricoesUsadasNaRun.add(desc.id); salaEscolhidaDescricao = desc; }
              ultimoEventoSala = "COMBATE"; marcarSala("COMBATE"); combateAtualIsElite = false; avancarSala();
            }
          });
          break;
        case "ELITE":
          desc = sortearDescricaoSala(expedicaoAtiva, "elite", descricoesUsadasNaRun, andarAtual) || sortearDescricaoSala(expedicaoAtiva, "combate", descricoesUsadasNaRun, andarAtual);
          texto = desc ? desc.texto : "Combate de Elite";
          opcoesPossiveis.push({
            texto: texto, acao: () => {
              if (desc) { descricoesUsadasNaRun.add(desc.id); salaEscolhidaDescricao = desc; }
              ultimoEventoSala = "ELITE"; marcarSala("ELITE"); combateAtualIsElite = true; avancarSala();
            }
          });
          break;
        case "FOGUEIRA":
          desc = sortearDescricaoSala(expedicaoAtiva, "fogueira", descricoesUsadasNaRun, andarAtual);
          texto = desc ? desc.texto : "Fogueira";
          opcoesPossiveis.push({
            texto: texto, acao: () => {
              if (desc) descricoesUsadasNaRun.add(desc.id);
              ultimoEventoSala = "FOGUEIRA"; marcarSala("FOGUEIRA"); eventoFogueira();
            }
          });
          break;
        case "ALTAR":
          desc = sortearDescricaoSala(expedicaoAtiva, "altar", descricoesUsadasNaRun, andarAtual);
          texto = desc ? desc.texto : "Altar Sombrio";
          opcoesPossiveis.push({
            texto: texto, acao: () => {
              if (desc) descricoesUsadasNaRun.add(desc.id);
              ultimoEventoSala = "ALTAR"; marcarSala("ALTAR"); eventoAltar();
            }
          });
          break;
        case "BAU":
          desc = sortearDescricaoSala(expedicaoAtiva, "tesouro", descricoesUsadasNaRun, andarAtual);
          texto = desc ? desc.texto : "Sala do Tesouro";
          opcoesPossiveis.push({
            texto: texto, acao: () => {
              if (desc) descricoesUsadasNaRun.add(desc.id);
              ultimoEventoSala = "BAU"; marcarSala("BAU"); eventoBauRandom();
            }
          });
          break;
        case "PORTAL":
          opcoesPossiveis.push({ texto: "[PORTAL] Um facho de luz azulada e estável escapa pela fresta — o zumbido suave de um Portal de Extração rumo à vila.", acao: () => { ultimoEventoSala = "PORTAL"; marcarSala("PORTAL"); eventoPortal(); } });
          break;
        case "MERCADOR":
          opcoesPossiveis.push({ texto: sortear(TEXTOS_PORTA_MERCADOR), acao: () => { ultimoEventoSala = "MERCADOR"; marcarSala("MERCADOR"); eventoMercador(); } });
          break;
        case "MISTERIO":
          opcoesPossiveis.push({ texto: sortear(TEXTOS_PORTA_MISTERIO), acao: () => { ultimoEventoSala = "MISTERIO"; marcarSala("MISTERIO"); eventoMisterio(); } });
          break;
      }
    });
    if (expedicaoAtiva.id === "shadow_realm" && opcoesPossiveis.length >= 3 && !visaoPortasPenumbraAtiva(jogador)) {
      const candidatas = opcoesPossiveis.filter(op => !op.texto.includes("Portal de Extração"));
      const alvoPenumbra = candidatas[candidatas.length - 1];
      if (alvoPenumbra) {
        alvoPenumbra.texto = aplicarPenumbraNaPorta(alvoPenumbra.texto);
      }
    }
  }

  opcoesAcao = opcoesPossiveis;
  render();
}

function eventoFogueira() {
  salaAtual++;
  jogador.emCombate = false;
  const msgClimaFogueira = registrarAvancoSalaClima(jogador, true);
  estadoAtual = "EVENTO_FOGUEIRA";
  logMensagem = "Você encontra uma fogueira acolhedora. Seu calor revigora seu corpo e mente."
    + (msgClimaFogueira ? `<br><span style="color:#4fc3f7;">❄️ ${msgClimaFogueira}</span>` : "");
  const curaFogueira = 0.4 * difAtiva().multCuraFogueira;
  opcoesAcao = [
    {
      texto: `Descansar (Cura ${Math.round(curaFogueira * 100)}% HP/Mana/Energia)`, acao: () => {
        jogador.life = Math.min(jogador.maxLife, jogador.life + Math.floor(jogador.maxLife * curaFogueira));
        jogador.mana = Math.min(jogador.maxMana, jogador.mana + Math.floor(jogador.maxMana * curaFogueira));
        jogador.energy = Math.min(jogador.maxEnergy, jogador.energy + Math.floor(jogador.maxEnergy * curaFogueira));
        atualizarLog("Você descansou e recuperou vida, mana e energia.", () => gerarOpcoesDeSala());
      }
    },
    {
      texto: "Meditar (+1 Atributo)", acao: () => {
        jogador.pontosDeAtributo++;
        irParaTelaLevelUp();
      }
    },
    {
      texto: "Consultar Diário de Bolso [D]", acao: () => {
        abrirDiario("EVENTO_FOGUEIRA");
      }
    }
  ];
  render();
}

function eventoAltar() {
  salaAtual++;
  jogador.emCombate = false;
  registrarAvancoSalaClima(jogador, false);
  estadoAtual = "EVENTO_ALTAR";
  logMensagem = "Um altar sombrio feito de obsidiana pulsa com magia antiga. Um sussurro oferece poder em troca de sacrifício.";

  const pactosGerais = [
    {
      texto: "Pacto de Sangue (-40% Max HP / +5 Atributo)", acao: () => {
        const hpPerdido = Math.max(100, Math.floor(jogador.maxLife * 0.4));
        jogador.maxLife -= hpPerdido;
        if (jogador.life > jogador.maxLife) jogador.life = jogador.maxLife;
        jogador.pontosDeAtributo += 5;
        atualizarLog(`Sua força vital foi drenada (-${hpPerdido} Max HP). O poder flui por suas veias!`, () => irParaTelaLevelUp());
      }
    },
    {
      texto: "Pacto do Caniçal (-50% Max HP / +20% Dano e Roubo de Vida)", acao: () => {
        const hpPerdido = Math.max(100, Math.floor(jogador.maxLife * 0.5));
        jogador.maxLife -= hpPerdido;
        if (jogador.life > jogador.maxLife) jogador.life = jogador.maxLife;
        jogador.lifesteal += 0.20;
        jogador.multDanoArma += 0.20;
        jogador.multDanoSkill += 0.20;
        atualizarLog(`Sua humanidade se esvai (-${hpPerdido} Max HP). Você se sente faminto por sangue!`, () => gerarOpcoesDeSala());
      }
    },
    {
      texto: "Pacto da Ganância (+35% Dano Inimigo / +75% Ouro)", acao: () => {
        jogador.danoSofridoMultiplier += 0.35;
        jogador.goldMultiplier += 0.75;
        atualizarLog("O brilho do ouro te cega para o perigo. Inimigos causarão mais dano, mas você será rico!", () => gerarOpcoesDeSala());
      }
    },
    {
      texto: "Pacto do Eremita (0 Max Mana / +20% Crítico, +3 FOR/DES)", acao: () => {
        jogador.maxMana = 0;
        jogador.mana = 0;
        jogador.strength += 3;
        jogador.dexterity += 3;
        jogador.bonusCritico += 0.20;
        atualizarLog("Sua ligação com a mana foi cortada, mas seu instinto físico foi maximizado.", () => gerarOpcoesDeSala());
      }
    },
    {
      texto: "Pacto do Estudioso (-75% Dano Arma / +30% Dano Habilidade)", acao: () => {
        jogador.multDanoArma -= 0.75;
        jogador.multDanoSkill += 0.30;
        atualizarLog("Você abdica da força bruta em favor do conhecimento arcano.", () => gerarOpcoesDeSala());
      }
    }
  ];

  // Seleciona 2 ou 3 aleatórios
  const pactosEscolhidos = [];

  const pactosFiltrados = pactosGerais.filter(p => !altaresPegosNaRun.has(p.texto));
  pactosFiltrados.forEach(p => {
    const originalAction = p.acao;
    p.acao = () => {
      altaresPegosNaRun.add(p.texto);
      originalAction();
    };
  });
  if (pactosFiltrados.length === 0) {
    pactosFiltrados.push({
      texto: "O altar está em silêncio. Nada mais pode ser extraído.", acao: () => {
        atualizarLog("Não há mais poder aqui.", () => gerarOpcoesDeSala());
      }
    });
  }
  const copiaPactos = [...pactosFiltrados];
  const qdt = Math.random() < 0.5 ? 2 : 3;
  for (let i = 0; i < qdt; i++) {
    const idx = Math.floor(Math.random() * copiaPactos.length);
    pactosEscolhidos.push(copiaPactos.splice(idx, 1)[0]);
  }

  opcoesAcao = pactosEscolhidos as typeof opcoesAcao;
  opcoesAcao.push({
    texto: "Ignorar o Altar", acao: () => {
      atualizarLog("Você recusa o chamado das sombras e decide seguir adiante.", () => gerarOpcoesDeSala());
    }
  });
  render();
}

function eventoPortal() {
  salaAtual++;
  jogador.emCombate = false;
  registrarAvancoSalaClima(jogador, false);
  estadoAtual = "EVENTO_PORTAL";
  logMensagem = "Um portal brilhante de energia estabilizada está no centro da sala. Ele leva de volta ao lobby.";
  opcoesAcao = [
    { texto: "🌀 Extrair (Salva Ouro e Itens)", acao: () => extrairJogador() },
    { texto: "Ignorar (Continuar Explorando)", acao: () => gerarOpcoesDeSala() }
  ];
  render();
}

function eventoBauRandom() {
  salaAtual++;
  jogador.emCombate = false;
  registrarAvancoSalaClima(jogador, false);
  estadoAtual = "EVENTO_RECOMPENSA";
  const bau = listaBaus[bauDaSalaTesouro(andarLoot(), jogador.luck)];
  const recompensa = abrirBau(bau, jogador, tetoLootExpedicao(expedicaoAtiva.id));
  playSfx("bau");
  let carta: CartaRecompensa;
  if (recompensa.tipo === "arma") {
    jogador.weaponInventory.push(recompensa.item);
    registrarArmaDaRun(recompensa.item.name);
    carta = cartaDeArma(recompensa.item);
  } else {
    jogador.inventory.push(recompensa.item.name);
    consumiveisEncontradosNaRun.push(recompensa.item.name);
    carta = cartaDeConsumivel(recompensa.item);
  }
  const selosBau = [{ txt: `Sala do Tesouro · ${bau.nome}`, cor: "#fcc419" }];
  if (Math.random() < chanceRunaNoBau(dificuldadeAtiva)) {
    const runa = sortearRuna();
    dropsColetadosNaRun.push(runa);
    selosBau.push({ txt: `${RUNAS[idRunaPorNome(runa) ?? "FURIA"].simbolo} ${runa} na sacola`, cor: RUNAS[idRunaPorNome(runa) ?? "FURIA"].cor });
  }
  mostrarTelaRecompensa(selosBau, [carta], () => gerarOpcoesDeSala());
}

// =================================================================
// MERCADOR AMBULANTE & EVENTOS MISTERIOSOS (?) — dão uso ao ouro da run
// =================================================================
let reliquiasCompradasNaRun = new Set<string>();

function precoNoAndarBase(base: number): number {
  return Math.max(10, Math.floor(base * fatorPrecoAndar(andarAtual, multiplicadorStatusInimigos)));
}

function eventoMercador() {
  salaAtual++;
  jogador.emCombate = false;
  registrarAvancoSalaClima(jogador, false);
  estadoAtual = "EVENTO_MERCADOR";

  // Arcano+: 1 item a menos e preços maiores; o Agouro Ganância encarece ainda mais.
  const multPreco = difAtiva().multPrecoMercador * (temAgouro("GANANCIA") ? MULT_PRECO_GANANCIA : 1);
  const precoNoAndar = (v: number) => Math.floor(precoNoAndarBase(v) * multPreco);
  const consumiveisDisponiveis = Object.values(listaConsumiveis).filter(c => c.price > 0);
  const estoqueConsumiveis = [...consumiveisDisponiveis].sort(() => Math.random() - 0.5).slice(0, Math.max(0, 2 - difAtiva().itensMercadorMenos));
  const reliquiasDisponiveis = RELIQUIAS_RUN.filter(r => !reliquiasCompradasNaRun.has(r.nome));
  const estoqueReliquias = [...reliquiasDisponiveis].sort(() => Math.random() - 0.5).slice(0, 2);
  const vendidos = new Set<string>();

  const ofertas: { id: string; texto: string; descricao: string; preco: number; comprar: () => string }[] = [];
  estoqueConsumiveis.forEach(c => ofertas.push({
    id: `c:${c.name}`, texto: `🧪 ${c.name}`, descricao: c.description, preco: precoNoAndar(c.price * 1.5),
    comprar: () => {
      jogador.inventory.push(c.name);
      consumiveisEncontradosNaRun.push(c.name);
      return `Você guarda ${c.name} na mochila.`;
    },
  }));
  estoqueReliquias.forEach(r => ofertas.push({
    id: `r:${r.nome}`, texto: `🔮 Relíquia: ${r.nome}`, descricao: `${r.descricao} (perdida ao sair da run)`, preco: precoNoAndar(r.precoBase),
    comprar: () => {
      r.aplicar(jogador);
      reliquiasCompradasNaRun.add(r.nome);
      return `A relíquia ${r.nome} pulsa em suas mãos. ${r.descricao}`;
    },
  }));
  ofertas.push({
    id: "bandagens", texto: "🩹 Bandagens Limpas", descricao: "Recupera 35% da Vida Máxima agora.", preco: precoNoAndar(60),
    comprar: () => {
      const cura = Math.floor(jogador.maxLife * 0.35 * (temAgouro("FOME") ? 0.5 : 1));
      jogador.life = Math.min(jogador.maxLife, jogador.life + cura);
      return `Você enfaixa os ferimentos (+${cura} HP).`;
    },
  });
  const temMaldicao = jogador.condicoes.length > 0 || jogador.danoSofridoMultiplier > 1;
  if (temMaldicao) {
    ofertas.push({
      id: "purificar", texto: "✨ Ritual de Purificação", descricao: "Remove todas as condições negativas e anula maldições que aumentam o dano sofrido.", preco: precoNoAndar(110),
      comprar: () => {
        jogador.condicoes = [];
        if (jogador.danoSofridoMultiplier > 1) jogador.danoSofridoMultiplier = 1;
        return "Uma luz fria atravessa seu corpo. As maldições se desfazem.";
      },
    });
  }

  const montarLoja = (fala: string) => {
    logMensagem = `<span style="color:#fcc419;">[MERCADOR AMBULANTE]</span><br>${fala}<br><br><small style="color:#888;">Ouro da run: <span style="color:#fcc419;">${jogador.gold}G</span> — cada moeda gasta aqui é uma moeda a menos extraída.</small>`;
    opcoesAcao = ofertas
      .filter(o => !vendidos.has(o.id))
      .map(o => ({
        texto: `${o.texto} — ${o.preco}G${jogador.gold < o.preco ? " (sem ouro)" : ""}`,
        descricao: o.descricao,
        acao: () => {
          if (jogador.gold < o.preco) {
            montarLoja(`"Sem ouro, sem negócio, viajante."`);
            return;
          }
          jogador.gold -= o.preco;
          vendidos.add(o.id);
          const resultado = o.comprar();
          pushCombatLog(`* 💰 Mercador: ${o.texto.replace(/^\S+\s/, "")} por ${o.preco}G.`);
          playSfx("hit");
          montarLoja(`"Bom negócio!" ${resultado}`);
        },
      }));
    opcoesAcao.push({ texto: "Seguir viagem", acao: () => gerarOpcoesDeSala() });
    render();
  };

  montarLoja(`Um encapuzado sentado sobre caixotes ergue a lanterna. "Moedas da masmorra valem aqui embaixo, amigo. Veja o que tenho."`);
}

function eventoMisterio() {
  salaAtual++;
  jogador.emCombate = false;
  registrarAvancoSalaClima(jogador, false);
  estadoAtual = "EVENTO_MISTERIO";
  const tipo: TipoMisterio = sortear(TIPOS_MISTERIO);
  const sair = { texto: "Seguir adiante", acao: () => gerarOpcoesDeSala() };
  const concluir = (msg: string) => atualizarLog(msg, () => gerarOpcoesDeSala());

  switch (tipo) {
    case "SANTUARIO": {
      const aposta = Math.floor(jogador.gold * 0.25);
      logMensagem = `<span style="color:#da77f2;">[?] SANTUÁRIO DA FORTUNA</span><br>Uma estátua de olhos vendados segura uma balança. Uma inscrição: <em>"Ofereça e veja dobrar — ou sumir."</em>`;
      opcoesAcao = [];
      if (aposta >= 10) {
        opcoesAcao.push({
          texto: `Ofertar ${aposta}G (50%: dobra / 50%: perde)`, acao: () => {
            const chance = Math.min(0.6, 0.5 + jogador.luck * 0.002);
            if (Math.random() < chance) {
              jogador.gold += aposta;
              pushCombatLog(`* ⚖️ Santuário: aposta ganha! +${aposta}G.`);
              concluir(`A balança pende a seu favor! Moedas jorram da estátua (+${aposta}G).`);
            } else {
              jogador.gold -= aposta;
              pushCombatLog(`* ⚖️ Santuário: aposta perdida. -${aposta}G.`);
              concluir(`As moedas derretem na balança. A estátua permanece em silêncio (-${aposta}G).`);
            }
          },
        });
      }
      opcoesAcao.push(sair);
      break;
    }
    case "FONTE": {
      logMensagem = `<span style="color:#da77f2;">[?] FONTE TURVA</span><br>Uma fonte de água escura borbulha no centro da sala. O cheiro é doce demais.`;
      opcoesAcao = [{
        texto: "Beber da fonte (60%: cura / 40%: veneno)", acao: () => {
          if (Math.random() < 0.6) {
            const hp = Math.floor(jogador.maxLife * 0.3);
            const mp = Math.floor(jogador.maxMana * 0.3);
            jogador.life = Math.min(jogador.maxLife, jogador.life + hp);
            jogador.mana = Math.min(jogador.maxMana, jogador.mana + mp);
            pushCombatLog(`* ⛲ Fonte: +${hp} HP, +${mp} MP.`);
            concluir(`A água é revigorante! (+${hp} HP, +${mp} MP)`);
          } else {
            const dano = Math.min(jogador.life - 1, Math.floor(jogador.maxLife * 0.12));
            jogador.life -= Math.max(0, dano);
            pushCombatLog(`* ⛲ Fonte: água envenenada, -${dano} HP.`);
            concluir(`Você engasga — a água estava podre! (-${dano} HP)`);
          }
        },
      }, sair];
      break;
    }
    case "VIAJANTE": {
      const itemParaDoar = jogador.inventory[0];
      logMensagem = `<span style="color:#da77f2;">[?] VIAJANTE FERIDO</span><br>Um aventureiro encostado na parede segura o abdômen. "Por favor... qualquer coisa que cure..."`;
      opcoesAcao = [];
      if (itemParaDoar) {
        opcoesAcao.push({
          texto: `Doar ${itemParaDoar} (recompensa desconhecida)`, acao: () => {
            const idx = jogador.inventory.indexOf(itemParaDoar);
            if (idx !== -1) jogador.inventory.splice(idx, 1);
            registrarConsumoItemNaRun(itemParaDoar);
            pushCombatLog(`* 🤝 Viajante: você doou ${itemParaDoar}.`);
            if (Math.random() < 0.5) {
              jogador.pontosDeAtributo++;
              atualizarLog(`"Obrigado... deixe-me te ensinar algo." Ele compartilha técnicas de sobrevivência. (+1 Atributo)`, () => irParaTelaLevelUp());
            } else {
              const ouro = precoNoAndarBase(120);
              jogador.gold += ouro;
              concluir(`"Não tenho muito... mas leve isto." Ele te entrega uma bolsa pesada. (+${ouro}G)`);
            }
          },
        });
      }
      opcoesAcao.push({ texto: "Ignorar e seguir", acao: () => concluir("Você segue em frente. Os gemidos somem atrás de você.") });
      break;
    }
    case "BAU_SUSPEITO": {
      logMensagem = `<span style="color:#da77f2;">[?] BAÚ SUSPEITO</span><br>Um baú ornamentado repousa sozinho no meio da sala, limpo demais para este lugar. Você jura que ele respirou.`;
      opcoesAcao = [{
        texto: "Abrir o baú (65%: tesouro / 35%: Mímico)", acao: () => {
          if (Math.random() < 0.65) {
            salaAtual--; // eventoBauRandom já avança a sala
            eventoBauRandom();
          } else {
            pushCombatLog("* 📦 O baú tinha dentes! Um Mímico ataca!");
            resetBattleSummary();
            combateAtualIsElite = andarAtual >= 4;
            salaEscolhidaDescricao = { id: "misterio_mimico", texto: "", tipo: "combate", inimigosRelacionados: ["Mímico"] };
            gerarInimigos();
          }
        },
      }, sair];
      break;
    }
    case "PEDRA_SANGUE": {
      const custoHp = Math.floor(jogador.maxLife * 0.2);
      const ouro = precoNoAndarBase(150);
      logMensagem = `<span style="color:#da77f2;">[?] PEDRA DE SANGUE</span><br>Uma pedra vermelha pulsa sobre um pedestal. Moedas antigas brilham sob uma lâmina enferrujada.`;
      opcoesAcao = [];
      if (jogador.life > custoHp) {
        opcoesAcao.push({
          texto: `Oferecer sangue (-${custoHp} HP / +${ouro}G)`, acao: () => {
            jogador.life -= custoHp;
            jogador.gold += ouro;
            pushCombatLog(`* 🩸 Pedra de Sangue: -${custoHp} HP, +${ouro}G.`);
            concluir(`A lâmina corta sua palma. A pedra bebe e cospe ouro. (-${custoHp} HP, +${ouro}G)`);
          },
        });
      }
      opcoesAcao.push(sair);
      break;
    }
  }
  render();
}

function extrairJogador() {
  const resultado = (andarAtual >= 10 && salaAtual === 7) ? "VITÓRIA" : "FUGA";
  consolidarExtracaoVitoriosa(resultado);
  estadoAtual = "ESTATISTICAS_RUN";
  opcoesAcao = [{ texto: "Ver Relatório", acao: () => render() }];
  playMusic("title");
  render();
}


/** Sorteia uma Recompensa Exclusiva da expedição ativa que o jogador ainda não possui. */
function rolarRecompensaExclusiva(chance: number): string {
  if (Math.random() >= chance) return "";
  const save = lerSave();
  const possui = new Set<string>([
    ...save.armasExtras, ...save.armadurasExtras, ...save.acessoriosExtras,
    ...armasEncontradasNaRun, ...equipamentosEncontradosNaRun.map(e => e.nome),
  ]);
  const candidatas = expedicaoAtiva.recompensasExclusivas.filter(n => !possui.has(n));
  if (candidatas.length === 0) return "";
  const nome = candidatas[Math.floor(Math.random() * candidatas.length)]!;

  const arma = listaArmas[nome];
  if (arma) {
    jogador.weaponInventory.push(arma);
    registrarArmaDaRun(nome);
  } else if (listaArmaduras[nome]) {
    equipamentosEncontradosNaRun.push({ tipo: "armadura", nome });
  } else if (listaAcessorios[nome]) {
    equipamentosEncontradosNaRun.push({ tipo: "acessorio", nome });
  } else {
    return "";
  }
  pushCombatLog(`* ★ RECOMPENSA EXCLUSIVA: ${nome}!`);
  ultimaExclusivaNome = nome;
  return `<br><span style="color:${expedicaoAtiva.corTema};">★ Recompensa Exclusiva de ${expedicaoAtiva.nome}: <strong>${nome}</strong>!</span> <small style="color:#888;">(salva ao extrair)</small>`;
}

/** Fase 6: chance da Relíquia Calamitosa no chefe final da Calamidade. */
const CHANCE_RELIQUIA = 0.2;
function rolarReliquiaCalamitosa(chance: number): string {
  const nome = RELIQUIAS_CALAMITOSAS[expedicaoAtiva.id];
  if (!nome || !listaAcessorios[nome] || Math.random() >= chance) return "";
  const save = lerSave();
  if (save.acessoriosExtras.includes(nome) || equipamentosEncontradosNaRun.some(e => e.nome === nome)) return "";
  equipamentosEncontradosNaRun.push({ tipo: "acessorio", nome });
  pushCombatLog(`* ☄ RELÍQUIA CALAMITOSA: ${nome}!`);
  ultimaExclusivaNome = nome;
  return `<br><span style="color:#ff4d4d;">☄ Relíquia Calamitosa: <strong>${nome}</strong>!</span> <small style="color:#888;">(salva ao extrair)</small>`;
}

function vencerBatalha() {
  aliadosAtuais = [];
  const furiaEraAtiva = jogador.activeBuffs.some(b => b.name === "Fúria Descontrolada");
  if (furiaEraAtiva) {
    furiaPenalidade = true;
  }
  // Limpa e reverte todos os buffs temporários deste combate para não vazar atributos entre salas
  jogador.limparBuffsDeCombate();
  jogador.emCombate = false;
  jogador.sincronizarPassivas();
  mensagemRecompensaElite = "";
  mensagemExclusiva = "";
  ultimaExclusivaNome = "";
  bauRecompensaNome = "";

  // Fôlego de fim de sala: recupera parte da Mana e Energia (Geada Nv.3 reduz regen de EP em 5%)
  battleSummary.manaRecuperada = recuperarRecurso("mana", Math.floor(jogador.maxMana * REGEN_FIM_DE_SALA_PCT));
  battleSummary.energiaRecuperada = recuperarRecurso("energia", Math.floor(jogador.maxEnergy * REGEN_FIM_DE_SALA_PCT * multiplicadorRegenEnergiaSalaClima(jogador)));

  // Salas de Elite rendem +50% de XP e Ouro de sala
  const multRecompensaElite = combateAtualIsElite && salaAtual !== 7 ? 1.5 : 1.0;
  const xpBonusSala = Math.floor(((andarAtual * andarAtual * 20) + (salaAtual * andarAtual * 5)) * multiplicadorDificuldade * multRecompensaElite * difAtiva().xp);
  const goldSala = Math.floor(((andarAtual * 5) + salaAtual) * multiplicadorDificuldade * jogador.goldMultiplier * multRecompensaElite * difAtiva().ouro * (temAgouro("GANANCIA") ? MULT_OURO_GANANCIA : 1));
  jogador.experience += xpBonusSala;
  jogador.gold += goldSala;

  let nivelUp = 0;
  while (jogador.experience >= jogador.experienceToNextLevel) {
    jogador.levelUp();
    nivelUp++;
  }
  (jogador as any)._pendingLevelUps = nivelUp;

  battleSummary.xpGanho += xpBonusSala;
  battleSummary.ouroGanho += goldSala;

  // BOSS (Sala 7): sempre dá baú e registra a recompensa para exibição e extração
  if (salaAtual === 7) {
    if (andarAtual === 4 && jogador.life >= jogador.maxLife / 2) {
      desbloquearFlag("necromante_unlock");
    }

    const bau = bauDoAndar(andarAtual + difAtiva().bonusLoot, multiplicadorDificuldade);
    bauRecompensaNome = bau.nome;
    const recompensa = abrirBau(bau, jogador, tetoLootExpedicao(expedicaoAtiva.id));
    playSfx("bau");

    if (recompensa.tipo === "arma") {
      jogador.weaponInventory.push(recompensa.item);
      registrarArmaDaRun(recompensa.item.name);
      battleSummary.armasEncontradas.push(recompensa.item);
    } else {
      jogador.inventory.push(recompensa.item.name);
      consumiveisEncontradosNaRun.push(recompensa.item.name);
      battleSummary.consumiveisEncontrados.push(recompensa.item);
    }

    // Chefe do andar caiu: a Marca da Calamidade se desfaz (e a Coroa do Eclipse zera).
    definirMultMarca(1);
    enemy.multDanoSala = 1;

    // Fase 6: Runa garantida (marco Pesadelo Vencido) no primeiro chefe de andar da run
    if (runaGarantidaPendente) {
      runaGarantidaPendente = false;
      const nomeRuna = sortearRuna();
      dropsColetadosNaRun.push(nomeRuna);
      battleSummary.drops.push(nomeRuna);
      pushCombatLog(`* 🏅 [Pesadelo Vencido] Runa garantida da run: ${nomeRuna} (na sacola).`);
    }
    // Fase 6: a carta de Despertar aparece ao chegar nos andares 4, 7 e 10
    if (temPesadeloVencido(lerSave()) && ANDARES_DESPERTAR.includes(andarAtual + 1) && andarAtual < expedicaoAtiva.andares) {
      despertarPendente++;
    }

    // Fase 5: Ecos (Desafiador+) vão direto para o Altar dos Juramentos, mesmo se você morrer depois
    ecosUltimoChefe = ecosDoAndar(dificuldadeAtiva, andarAtual >= expedicaoAtiva.andares);
    if (ecosUltimoChefe > 0) {
      adicionarEcos(ecosUltimoChefe);
      pushCombatLog(`* ◈ +${ecosUltimoChefe} Ecos guardados no Altar dos Juramentos.`);
    }

    // Agouro Vigília: andar sem fogueira, mas o chefe deixa um Baú Épico extra.
    if (temAgouro("VIGILIA")) {
      const extra = abrirBau(listaBaus.EPICO!, jogador, tetoLootExpedicao(expedicaoAtiva.id));
      if (extra.tipo === "arma") {
        jogador.weaponInventory.push(extra.item);
        registrarArmaDaRun(extra.item.name);
        battleSummary.armasEncontradas.push(extra.item);
      } else {
        jogador.inventory.push(extra.item.name);
        consumiveisEncontradosNaRun.push(extra.item.name);
        battleSummary.consumiveisEncontrados.push(extra.item);
      }
      bauRecompensaNome = `${bauRecompensaNome} + ${listaBaus.EPICO!.nome} (Vigília)`;
      pushCombatLog(`* ☾ [Vigília] Você atravessou o andar sem descanso: ${listaBaus.EPICO!.nome} extra (${extra.item.name}).`);
    }

    mensagemExclusiva = rolarRecompensaExclusiva(andarAtual >= 10 ? 0.35 : andarAtual >= 7 ? 0.10 : 0);
    if (emChefeFinal() && dificuldadeAtiva >= DIFICULDADE_MAX) mensagemExclusiva += rolarReliquiaCalamitosa(CHANCE_RELIQUIA);

    if (andarAtual >= 10) {
      const saveAntes = lerSave();
      const novaDificuldade = registrarExpedicaoConcluida(expedicaoAtiva.id, dificuldadeAtiva, DIFICULDADE_MAX);
      if (novaDificuldade) {
        const prox = infoDificuldade(dificuldadeAtiva + 1);
        pushCombatLog(`* 🔓 Dificuldade ${prox.nome} liberada em ${expedicaoAtiva.nome}! Escolha no cartaz da expedição.`);
      }
      const totalChefes = registrarChefeFinalDerrotado();
      const saveDepois = lerSave();
      if (!temPesadeloVencido(saveAntes) && temPesadeloVencido(saveDepois)) {
        anunciarMarco("Pesadelo Vencido", "+1 Runa garantida por run e as Habilidades Despertas, a partir da próxima run.");
      }
      if (!temCalamidadeVencida(saveAntes) && temCalamidadeVencida(saveDepois)) {
        anunciarMarco("Calamidade Vencida", `Você agora é ${TITULO_CALAMIDADE}.`);
      }
      if (!temDesbravador(saveAntes) && temDesbravador(saveDepois)) {
        anunciarMarco("Desbravador", "Nas próximas runs você começa escolhendo 1 carta de habilidade.");
      }
      if (totalChefes === META_CHEFES_FINAIS) {
        anunciarMarco("Caçador de Chefes", `+${Math.round(BONUS_DANO_CHEFES * 100)}% de dano contra chefes, a partir da próxima run.`);
      }
      if (!danoNoChefeFinal && !temIntocavel(saveDepois)) {
        desbloquearFlag(FLAG_INTOCAVEL);
        anunciarMarco("Intocável", `Janela dourada da defesa ativa ${Math.round((MULT_JANELA_INTOCAVEL - 1) * 100)}% maior, a partir da próxima run.`);
      }
      if (expedicaoAtiva.id === "ancient_dungeon" && dificuldadeAtiva >= 1 && jogador.dexterity >= 20) {
        desbloquearFlag("EXP_1_HARD_DEX_20");
      }
      (jogador as any)._expedicaoConcluidaMsg = `🎉 EXPEDIÇÃO CONCLUÍDA! Você derrotou o Boss Final e abriu um ${bau.nome}!<br>`;
    }

    estadoAtual = "RESUMO_BATALHA";
    opcoesAcao = [
      {
        texto: "Continuar",
        acao: () => processarPosResumoBatalha()
      }
    ];
    render();
    return;
  }

  // ELITE: baú garantido (Raro nos primeiros andares, chance/garantia de Épico nos andares profundos)
  if (combateAtualIsElite) {
    const bauElite = listaBaus[bauDaElite(andarLoot())];
    bauRecompensaNome = `${bauElite.nome} garantido`;
    const recompensaElite = abrirBau(bauElite, jogador, tetoLootExpedicao(expedicaoAtiva.id));
    playSfx("bau");
    if (recompensaElite.tipo === "arma") {
      jogador.weaponInventory.push(recompensaElite.item);
      registrarArmaDaRun(recompensaElite.item.name);
      battleSummary.armasEncontradas.push(recompensaElite.item);
    } else {
      jogador.inventory.push(recompensaElite.item.name);
      consumiveisEncontradosNaRun.push(recompensaElite.item.name);
      battleSummary.consumiveisEncontrados.push(recompensaElite.item);
    }
    mensagemExclusiva = rolarRecompensaExclusiva(andarAtual >= 6 ? 0.05 : 0);
    mensagemRecompensaElite = `⭐ Elite derrotada! Você abriu um ${bauElite.nome} garantido (+50% XP/Ouro da sala).\n`;
  }

  // SALA COMUM / ELITE: chance de drop aleatório influenciada levemente pela Sorte e Elite
  const bonusSorteDrop = Math.min(0.15, jogador.luck * 0.005);
  const bonusElite = combateAtualIsElite ? 1.5 : 1.0;
  const chanceConsumivel = (0.25 + bonusSorteDrop) * bonusElite;
  const chanceArma = (0.05 + (andarAtual * 0.015) + bonusSorteDrop * 0.5) * bonusElite;
  const roll = Math.random();

  if (roll < chanceArma) {
    const raridadeEscolhida = raridadeArmaSolta(andarLoot(), combateAtualIsElite);
    const armasFiltradas = Object.values(listaArmas).filter(
      a => a.raridade === raridadeEscolhida && a.name !== "Espada Quebrada" && !a.exclusivaDe
    );
    if (armasFiltradas.length > 0) {
      const armaDropada = armasFiltradas[Math.floor(Math.random() * armasFiltradas.length)]!;
      jogador.weaponInventory.push(armaDropada);
      registrarArmaDaRun(armaDropada.name);
      battleSummary.armasEncontradas.push(armaDropada);
    }
  } else if (roll < chanceArma + chanceConsumivel) {
    const consumiveis = Object.values(listaConsumiveis);
    const consDropado = consumiveis[Math.floor(Math.random() * consumiveis.length)]!;
    jogador.inventory.push(consDropado.name);
    consumiveisEncontradosNaRun.push(consDropado.name);
    battleSummary.consumiveisEncontrados.push(consDropado);
  }

  estadoAtual = "RESUMO_BATALHA";
  opcoesAcao = [
    {
      texto: "Continuar",
      acao: () => processarPosResumoBatalha()
    }
  ];
  render();
}


// =================================================================
// EVOLUÇÃO DE HABILIDADE — Cartas Antes → Depois
// =================================================================
let opcoesUpgradeAtuais: Habilidade[] = [];
let upgradeSelecionado = 0;

/** Converte "Dano Arma: x1.2 ➔ x1.5 | Aplica Vulnerável (2t)" em linhas de diferença. */
function linhasDeMelhoria(texto: string): { rot: string; de: string; para: string }[] {
  return texto.split("|").map(p => p.trim()).filter(Boolean).map(parte => {
    const m = parte.match(/^(.+?):\s*(.+?)\s*➔\s*(.+)$/);
    if (m) return { rot: m[1]!, de: m[2]!, para: m[3]! };
    const s = parte.match(/^(.+?)\s*➔\s*(.+)$/);
    if (s) return { rot: "", de: s[1]!, para: s[2]! };
    return { rot: "Novo efeito", de: "", para: parte };
  });
}

function custoDaHabilidadeTexto(s: Habilidade): string {
  if (s.tipo === "PASSIVA") return "Passiva — sempre ativa";
  const custos: string[] = [];
  if (s.custoEnergia) custos.push(`${s.custoEnergia} EP`);
  if (s.custoMana) custos.push(`${s.custoMana} MP`);
  if (s.custoTexto) custos.push(s.custoTexto);
  if (s.custoVida) custos.push(s.custoVidaPct ? `${s.custoVida} HP ou ${Math.round(s.custoVidaPct * 100)}% da Vida máx.` : `${s.custoVida} HP`);
  const cat = categoriaDaHabilidade(s);
  const rotCat = cat === "DANO" ? "Dano" : cat === "CONTROLE" ? "Controle" : "Suporte";
  return `${custos.length ? `Custo: ${custos.join(" · ")}` : "Sem custo"} · ${rotCat}`;
}

function renderEvolucaoHTML(): string {
  if (modoDespertar) return renderDespertarHTML();
  const cartas = opcoesUpgradeAtuais.map((s, i) => {
    const cor = COR_RARIDADE[s.raridade] ?? "#adb5bd";
    const prox = s.nivel + 1;
    const pips = [1, 2, 3].map(n => `<span style="color:${n <= s.nivel ? "#fcc419" : n === prox ? "#a9e34b" : "#444"};">${n <= s.nivel || n === prox ? "●" : "○"}</span>`).join("");
    const desc = s.getUpgradeDescricao ? s.getUpgradeDescricao() : "";
    const linhas = linhasDeMelhoria(desc);
    const diffs = linhas.length
      ? linhas.map(l => `<span class="evo-diff"><span class="evo-diff-rot">${l.rot}</span><span>${l.de ? `<span class="evo-de">${l.de}</span> ` : ""}<span class="evo-para">${l.para}</span></span></span>`).join("")
      : `<span class="evo-diff"><span class="evo-diff-rot">Atributos aprimorados</span><span></span></span>`;
    return `
      <button class="evo-carta ${i === upgradeSelecionado ? "sel" : ""}" id="btn-acao-${i}" style="--rc-cor:${cor};">
        <span class="rc-faixa"></span>
        <span class="evo-corpo">
          <span class="evo-topo"><span class="key-hint">[${i + 1}]</span><span style="color:${cor};">${s.tipo === "PASSIVA" ? "PASSIVA" : "ATIVA"} · ${(ROTULO_RARIDADE[s.raridade] ?? s.raridade).toUpperCase()}</span></span>
          <span class="evo-nome">${s.nome}</span>
          <span class="evo-nivel">Nível <span class="evo-pips">${pips}</span> v${s.nivel} → <span style="color:#fcc419;">v${prox}</span></span>
          <span class="evo-desc">${s.descricao}</span>
          <span class="evo-diffs">${diffs}</span>
          <span class="evo-custo">${custoDaHabilidadeTexto(s)}</span>
        </span>
      </button>`;
  }).join("");
  const sel = opcoesUpgradeAtuais[upgradeSelecionado];
  return `
    <div class="evo-painel">
      <div class="evo-cab">
        <div class="evo-titulo">Evolução!</div>
        <div class="evo-sub">Escolha uma habilidade para subir de nível.</div>
      </div>
      <div class="evo-cartas">${cartas}</div>
      <div class="inv-rodape">
        <span style="color:#888;">[1–${opcoesUpgradeAtuais.length}] escolher · [Enter] confirmar · clique duplo evolui direto</span>
        <button class="action-btn-styled evo-confirmar" id="btn-acao-${opcoesUpgradeAtuais.length}"><span class="key-hint">(Enter)</span> <span id="evo-confirmar-nome">Evoluir ${sel?.nome ?? ""}</span></button>
      </div>
    </div>`;
}

/** Fase 6: carta de Despertar (nível 3 → Desperta), no mesmo layout da Evolução. */
function renderDespertarHTML(): string {
  const cor = "#ff922b";
  const cartas = opcoesUpgradeAtuais.map((s, i) => {
    const corRar = COR_RARIDADE[s.raridade] ?? "#adb5bd";
    const pips = [1, 2, 3].map(() => `<span style="color:#fcc419;">●</span>`).join("") + `<span style="color:${cor};">✦</span>`;
    return `
      <button class="evo-carta desp-carta ${i === upgradeSelecionado ? "sel" : ""}" id="btn-acao-${i}" style="--rc-cor:${cor};">
        <span class="rc-faixa"></span>
        <span class="evo-corpo">
          <span class="evo-topo"><span class="key-hint">[${i + 1}]</span><span style="color:${corRar};">${s.tipo === "PASSIVA" ? "PASSIVA" : "ATIVA"} · ${(ROTULO_RARIDADE[s.raridade] ?? s.raridade).toUpperCase()}</span></span>
          <span class="evo-nome">${s.nome}</span>
          <span class="evo-nivel">Nível <span class="evo-pips">${pips}</span> v3 → <span style="color:${cor};">✦ Desperta</span></span>
          <span class="evo-desc">${s.descricao}</span>
          <span class="evo-diffs"><span class="desp-rot">Efeito novo</span><span class="desp-efeito" style="color:${cor};">${DESPERTAS[s.nome]?.efeito ?? ""}</span></span>
          <span class="evo-custo">${custoDaHabilidadeTexto(s)}</span>
        </span>
      </button>`;
  }).join("");
  const sel = opcoesUpgradeAtuais[upgradeSelecionado];
  return `
    <div class="evo-painel">
      <div class="evo-cab">
        <div class="evo-titulo" style="color:${cor};">✦ Despertar!</div>
        <div class="evo-sub">Andar ${andarAtual + 1}: uma habilidade no nível 3 desperta um efeito novo.</div>
      </div>
      <div class="evo-cartas">${cartas}</div>
      <div class="inv-rodape">
        <span style="color:#888;">[1–${opcoesUpgradeAtuais.length}] escolher · [Enter] confirmar · clique duplo desperta direto</span>
        <button class="action-btn-styled evo-confirmar" id="btn-acao-${opcoesUpgradeAtuais.length}"><span class="key-hint">(Enter)</span> <span id="evo-confirmar-nome">Despertar ${sel?.nome ?? ""}</span></button>
      </div>
    </div>`;
}

function selecionarUpgrade(i: number) {
  upgradeSelecionado = i;
  document.querySelectorAll(".evo-carta").forEach((el, k) => el.classList.toggle("sel", k === i));
  const nome = document.getElementById("evo-confirmar-nome");
  if (nome) nome.textContent = `${modoDespertar ? "Despertar" : "Evoluir"} ${opcoesUpgradeAtuais[i]?.nome ?? ""}`;
}

function confirmarUpgrade() {
  const skill = opcoesUpgradeAtuais[upgradeSelecionado];
  if (!skill) return;
  playSfx("hover");
  if (modoDespertar) {
    skill.desperta = true;
    despertarPendente = Math.max(0, despertarPendente - 1);
    modoDespertar = false;
    jogador.sincronizarPassivas();
    opcoesUpgradeAtuais = [];
    pushCombatLog(`* ✦ ${skill.nome} DESPERTOU: ${DESPERTAS[skill.nome]?.efeito ?? ""}`);
    logMensagem = `<div style="text-align:center;">
      <h2 style="color:#ff922b;">✦ ${skill.nome} Despertou!</h2>
      <p>${DESPERTAS[skill.nome]?.efeito ?? ""}</p>
    </div>`;
    opcoesAcao = [{ texto: "Continuar", acao: () => processarPosResumoBatalha() }];
    render();
    return;
  }
  skill.nivel++;
  jogador.pendingSkillUpgrades--;
  jogador.sincronizarPassivas();
  opcoesUpgradeAtuais = [];

  const upgradeInfo = skill.tipo === "PASSIVA" ? `<p style="color:#8ce99a;">A passiva atualizou seus bônus imediatamente.</p>` : "";
  logMensagem = `<div style="text-align:center;">
    <h2 style="color:#a9e34b;">Evolução Concluída!</h2>
    <p>Você aprimorou a habilidade <strong>${skill.nome}</strong> para a <strong>versão ${skill.nivel}</strong>!</p>
    ${upgradeInfo}
  </div>`;
  opcoesAcao = [{ texto: "Continuar", acao: () => processarPosResumoBatalha() }];
  render();
}

function ligarEvolucao() {
  document.querySelectorAll<HTMLElement>(".evo-carta").forEach((el, i) => {
    el.addEventListener("dblclick", () => { selecionarUpgrade(i); confirmarUpgrade(); });
  });
  const teclaPadrao = window.onkeydown;
  window.onkeydown = (e) => {
    if (e.key === "Enter" && !isTyping) {
      e.preventDefault();
      confirmarUpgrade();
      return;
    }
    teclaPadrao?.call(window, e);
  };
}

/** Fase 6: abre a carta de Despertar (até 3 habilidades no nível 3 com efeito desperto). */
function iniciarDespertar() {
  const elegiveis = jogador.skills.filter(podeDespertar);
  if (elegiveis.length === 0) {
    despertarPendente = Math.max(0, despertarPendente - 1);
    pushCombatLog(`* ✦ A carta de Despertar se apagou: nenhuma habilidade sua está no nível 3.`);
    processarPosResumoBatalha();
    return;
  }
  estadoAtual = "UPGRADE_SKILLS";
  modoDespertar = true;
  opcoesUpgradeAtuais = [...elegiveis].sort(() => 0.5 - Math.random()).slice(0, 3);
  upgradeSelecionado = 0;
  logMensagem = "";
  opcoesAcao = opcoesUpgradeAtuais.map((s, i) => ({ texto: s.nome, acao: () => selecionarUpgrade(i) }));
  opcoesAcao.push({ texto: "Despertar", acao: () => confirmarUpgrade() });
  render();
}

function iniciarUpgradeSkills() {
  estadoAtual = "UPGRADE_SKILLS";
  const habilidadesElegiveis = jogador.skills.filter(s => s.nivel < 3);

  if (habilidadesElegiveis.length === 0) {
    const goldBonus = OURO_SEM_EVOLUCAO_POR_ANDAR * (andarAtual || 1);
    jogador.gold += goldBonus;
    jogador.pendingSkillUpgrades--;
    opcoesUpgradeAtuais = [];
    logMensagem = `Você não tem habilidades elegíveis para evolução.\nNo lugar, você encontrou <span style="color:#fcc419;">${goldBonus}G</span> perdidos no campo de batalha!`;
    opcoesAcao = [
      { texto: "Continuar", acao: () => processarPosResumoBatalha() }
    ];
    render();
    return;
  }

  opcoesUpgradeAtuais = [...habilidadesElegiveis].sort(() => 0.5 - Math.random()).slice(0, 3);
  upgradeSelecionado = 0;
  logMensagem = "";
  opcoesAcao = opcoesUpgradeAtuais.map((s, i) => ({ texto: s.nome, acao: () => selecionarUpgrade(i) }));
  opcoesAcao.push({ texto: "Evoluir", acao: () => confirmarUpgrade() });
  render();
}

// =================================================================
// TELA DE RECOMPENSA — Cartas de Espólio (reveladas uma a uma)
// =================================================================
interface CartaRecompensa {
  tipo: string;            // ARMA / CONSUMÍVEL / ARMADURA / ACESSÓRIO
  nome: string;
  raridade: string;        // chave de COR_RARIDADE
  icone: "arma" | "pocao" | "equip";
  stat: string;
  delta: string;
  deltaCor: string;
  destino: string;
  destinoCor: string;
}
let telaRecompensa: { selos: { txt: string; cor: string }[]; cartas: CartaRecompensa[]; aoContinuar: () => void } | null = null;
let cartasReveladas: boolean[] = [];
let ultimaExclusivaNome = "";
let bauRecompensaNome = "";

const COR_DESTINO_RISCO = "#ff922b";
const COR_DESTINO_SEGURO = "#8ce99a";

function escalasDaArma(a: IWeapons): string {
  const pares: [string, string | undefined][] = [["STR", a.scaling.strength], ["DEX", a.scaling.dexterity], ["INT", a.scaling.intelligence], ["LUCK", a.scaling.luck]];
  const ordem = "SABCDE";
  return pares
    .filter((p): p is [string, string] => !!p[1] && "SABC".includes(p[1]))
    .sort((x, y) => ordem.indexOf(x[1]) - ordem.indexOf(y[1]))
    .map(([k, g]) => `${k} ${g}`)
    .join(", ");
}

function cartaDeArma(a: IWeapons): CartaRecompensa {
  const atual = jogador.equippedWeapon;
  const diff = atual ? a.damage - atual.damage : a.damage;
  const escalas = escalasDaArma(a);
  let stat = `Dano ${a.damage}${escalas ? ` · escala ${escalas}` : ""}`;
  if (a.requisito) {
    stat += ` · ${textoRequisito(a)}`;
    if (!atendeRequisito(a, jogador)) stat += ` (você tem ${jogador[a.requisito.atributo]}: -${Math.round(PENALIDADE_REQUISITO * 100)}% dano)`;
  }
  return {
    tipo: "ARMA", nome: a.name, raridade: a.raridade, icone: "arma", stat,
    delta: atual ? `${diff > 0 ? "+" : ""}${diff} dano vs. ${atual.name} (${atual.damage})` : "",
    deltaCor: diff > 0 ? "#69db7c" : diff < 0 ? "#ff8787" : "#bbb",
    destino: "→ Mochila da run · só fica com você se extrair", destinoCor: COR_DESTINO_RISCO,
  };
}

function cartaDeConsumivel(c: IConsumivel): CartaRecompensa {
  const qtd = jogador.inventory.filter(n => n === c.name).length;
  return {
    tipo: "CONSUMÍVEL", nome: c.name, raridade: "COMUM", icone: "pocao", stat: c.description,
    delta: `No inventário: ${qtd}`, deltaCor: "#bbb",
    destino: "→ Inventário · usável em combate", destinoCor: COR_DESTINO_SEGURO,
  };
}

function cartaDeExclusiva(nome: string): CartaRecompensa | null {
  const arma = listaArmas[nome];
  if (arma) {
    const c = cartaDeArma(arma);
    return { ...c, raridade: "UNICA", tipo: "★ EXCLUSIVA" };
  }
  const armadura = listaArmaduras[nome];
  if (armadura) {
    return {
      tipo: "★ EXCLUSIVA · ARMADURA", nome, raridade: "UNICA", icone: "equip",
      stat: `+${armadura.bonusVida} Vida · +${armadura.bonusDefesa} DEF`, delta: armadura.description, deltaCor: "#bbb",
      destino: "→ Salva no lobby ao extrair", destinoCor: COR_DESTINO_RISCO,
    };
  }
  const acessorio = listaAcessorios[nome];
  if (acessorio) {
    return {
      tipo: "★ EXCLUSIVA · ACESSÓRIO", nome, raridade: "UNICA", icone: "equip",
      stat: acessorio.description, delta: "", deltaCor: "#bbb",
      destino: "→ Salva no lobby ao extrair", destinoCor: COR_DESTINO_RISCO,
    };
  }
  return null;
}

/** Abre a tela de cartas. Sem cartas, segue direto. */
function mostrarTelaRecompensa(selos: { txt: string; cor: string }[], cartas: CartaRecompensa[], aoContinuar: () => void) {
  if (cartas.length === 0) { aoContinuar(); return; }
  estadoAtual = "EVENTO_RECOMPENSA";
  logMensagem = "";
  telaRecompensa = { selos, cartas, aoContinuar };
  cartasReveladas = cartas.map(() => false);
  opcoesAcao = [{ texto: "Revelar tudo", acao: () => revelarOuContinuar() }];
  render();
}

function revelarOuContinuar() {
  if (!telaRecompensa) return;
  if (cartasReveladas.some(r => !r)) {
    cartasReveladas.forEach((_, i) => revelarCarta(i));
    return;
  }
  const seguir = telaRecompensa.aoContinuar;
  telaRecompensa = null;
  seguir();
}

function revelarCarta(i: number) {
  if (!telaRecompensa || cartasReveladas[i]) return;
  cartasReveladas[i] = true;
  const el = document.querySelector<HTMLElement>(`.rc-carta[data-idx="${i}"]`);
  if (el) {
    el.classList.add("aberta");
    el.setAttribute("aria-label", telaRecompensa.cartas[i]!.nome);
  }
  playSfx("hover");
  if (cartasReveladas.every(Boolean)) {
    opcoesAcao[0] = { texto: "Continuar", acao: () => revelarOuContinuar() };
    const btn = document.getElementById("btn-acao-0");
    if (btn) btn.innerHTML = `<span class="key-hint" style="color: #a9e34b; margin-right: 5px;">(1)</span> Continuar`;
    const instr = document.getElementById("rc-instrucao");
    if (instr) instr.textContent = "Armas e equipamentos só ficam com você se extrair. Consumíveis já estão no inventário.";
  }
}

const ICONE_RECOMPENSA: Record<CartaRecompensa["icone"], string> = {
  arma: `<img src="sprites/weapon-icon.png" alt="" style="width:56px;height:56px;image-rendering:pixelated;">`,
  pocao: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/></svg>`,
  equip: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/></svg>`,
};

function renderTelaRecompensaHTML(): string {
  if (!telaRecompensa) return "";
  const t = telaRecompensa;
  const selos = t.selos.map(s => `<span class="rc-selo" style="color:${s.cor};border-color:${s.cor};">${s.txt}</span>`).join("");
  const n = t.cartas.length;
  const cartas = t.cartas.map((c, i) => {
    const cor = COR_RARIDADE[c.raridade as Raridade] ?? "#adb5bd";
    const rot = ROTULO_RARIDADE[c.raridade as Raridade] ?? c.raridade;
    return `
      <button class="rc-carta ${cartasReveladas[i] ? "aberta" : ""}" data-idx="${i}" style="--rc-cor:${cor};" aria-label="${cartasReveladas[i] ? c.nome : `Revelar item ${i + 1}`}">
        <span class="rc-verso">
          <span class="rc-verso-q">?</span>
          <span class="rc-verso-rar">${rot}</span>
          <span class="rc-verso-dica">clique para revelar</span>
        </span>
        <span class="rc-frente">
          <span class="rc-faixa"></span>
          <span class="rc-corpo">
            <span class="rc-topo"><span>${c.tipo}</span><span style="color:${cor};">${rot}</span></span>
            <span class="rc-icone" style="color:${cor};">${ICONE_RECOMPENSA[c.icone]}</span>
            <span class="rc-nome">${c.nome}</span>
            <span class="rc-stat">${c.stat}</span>
            ${c.delta ? `<span class="rc-delta" style="color:${c.deltaCor};">${c.delta}</span>` : ""}
            <span class="rc-destino" style="color:${c.destinoCor};">${c.destino}</span>
          </span>
        </span>
      </button>`;
  }).join("");
  return `
    <div class="rc-tela">
      ${selos ? `<div class="rc-selos">${selos}</div>` : ""}
      <div class="event-title rc-titulo">Espólio da sala</div>
      <div class="rc-instrucao" id="rc-instrucao">${n} ${n === 1 ? "item encontrado" : "itens encontrados"} — clique para revelar, ou aperte (1) para revelar tudo.</div>
      <div class="rc-cartas">${cartas}</div>
    </div>`;
}

function ligarCartasRecompensa() {
  document.querySelectorAll<HTMLButtonElement>(".rc-carta").forEach(el => {
    el.onclick = () => revelarCarta(Number(el.dataset.idx));
  });
}

// =================================================================
// ESCOLHA DE DESTINO — Trilha do Andar + estado do herói
// =================================================================
/** Tipo de cada sala já decidida no andar atual (índice = número da sala, 1..7). */
let historicoAndar: string[] = [];

function marcarSala(tipo: string) {
  historicoAndar[salaAtual + 1] = tipo;
}

const ROTULO_TIPO_SALA: Record<string, string> = {
  COMBATE: "Combate", ELITE: "Elite", FOGUEIRA: "Fogueira", ALTAR: "Altar", BAU: "Tesouro",
  PORTAL: "Portal", MERCADOR: "Mercador", MISTERIO: "Mistério", BOSS: "Boss",
};

function renderTrilhaAndarHTML(): string {
  const nos: string[] = [];
  for (let n = 1; n <= 7; n++) {
    let marca = "?", rotulo = `Sala ${n}`, classe = "futura";
    const tipo = historicoAndar[n];
    if (n < salaAtual || (n === salaAtual && tipo)) {
      rotulo = tipo ? ROTULO_TIPO_SALA[tipo] ?? "Sala" : "Sala";
      marca = n === salaAtual ? "★" : "✓";
      classe = n === salaAtual ? "atual" : "feita";
    } else if (n === salaAtual) {
      marca = "★"; classe = "atual";
    } else if (n === 7) {
      marca = "B"; rotulo = "Boss"; classe = "boss";
    } else if (n === 6) {
      marca = "F"; rotulo = "Fogueira (opção)"; classe = "fogueira";
    }
    if (n === salaAtual) rotulo += " · você";
    nos.push(`
      <div class="tr-no ${classe}">
        <div class="tr-caixa">${marca}</div>
        <div class="tr-rotulo">${rotulo}</div>
      </div>${n < 7 ? `<div class="tr-linha ${n < salaAtual ? "feita" : ""}"></div>` : ""}`);
  }
  return `<div class="tr-trilha">${nos.join("")}</div>`;
}

function renderEscolhaDestinoHTML(): string {
  const proxima = Math.min(7, salaAtual + 1);
  const textoPadrao = logMensagem === "Escolha seu próximo destino:";
  const opcoes = opcoesAcao.map((op, idx) => {
    const portal = op.texto.includes("Portal de Extração");
    return `
      <div class="btn-action-container tr-opcao-wrap">
        <button class="tr-opcao ${portal ? "portal" : ""}" id="btn-acao-${idx}">
          <span class="tr-tecla">(${idx + 1})</span>
          <span class="tr-texto">${op.texto}</span>
        </button>
        ${op.descricao ? `<div class="btn-tooltip">${op.descricao}</div>` : ""}
      </div>`;
  }).join("");

  const barra = (nome: string, atual: number, max: number, cor: string) => {
    const pct = max > 0 ? Math.max(0, Math.min(100, Math.round(atual / max * 100))) : 0;
    return `<div class="tr-barra">
      <div class="tr-barra-topo"><span>${nome}</span><span style="color:${cor};">${Math.floor(atual)}/${max}</span></div>
      <div class="tr-barra-fundo"><div style="width:${pct}%;background:${cor};"></div></div>
    </div>`;
  };

  const avisos: string[] = [];
  const pctVida = jogador.maxLife > 0 ? jogador.life / jogador.maxLife : 1;
  if (pctVida < 0.6) {
    let a = `Vida em ${Math.round(pctVida * 100)}%.`;
    if (salaAtual < 5) a += " A sala 6 sempre oferece uma fogueira.";
    avisos.push(a);
  }
  if (opcoesAcao.some(o => o.texto.includes("Portal de Extração"))) avisos.push("Portal à vista: extrair garante tudo que está na sacola.");
  if (salaAtual === 6) avisos.push("A próxima sala é o Boss. Depois dele, um portal se abre.");
  const avisoClima = avisoClimaEscolhaSala(jogador);
  if (avisoClima) avisos.push(avisoClima);

  const statusAlvoSala = calcularStatusAlvoDeCaca(lerAlvoDeCaca(), lerDrops(), dropsColetadosNaRun);
  let blocoAlvoSalaHTML = "";
  if (statusAlvoSala) {
    const faltas = statusAlvoSala.materiais.filter((m) => m.faltam > 0);
    const detAlvo = faltas.length === 0
      ? `<span style="color:#a9e34b;">Materiais completos! Extraia para forjar.</span>`
      : faltas.map((m) => `${m.nome} (${m.total}/${m.necessario})`).join(" · ");
    blocoAlvoSalaHTML = `<div class="tr-aviso" style="border-color:#fcc419; color:#ffd43b;"><strong>★ Alvo: ${statusAlvoSala.alvo.nome}</strong><br><span style="color:#ccc;">${detAlvo}</span></div>`;
  }

  return `
    <div class="tr-tela">
      ${renderTrilhaAndarHTML()}
      <div class="tr-corpo">
        <div class="tr-opcoes">
          <div class="tr-legenda">${salaAtual === 6 ? "COVIL DO BOSS" : `CAMINHOS PARA A SALA ${proxima}`}</div>
          ${textoPadrao ? "" : `<div class="tr-descricao">${logMensagem}</div>`}
          ${opcoes}
        </div>
        <aside class="tr-estado">
          <div class="tr-legenda">SEU ESTADO</div>
          ${barra("Vida", jogador.life, jogador.maxLife, "#ff6b6b")}
          ${barra("Mana", jogador.mana, jogador.maxMana, "#4dabf7")}
          ${barra("Energia", jogador.energy, jogador.maxEnergy, "#fcc419")}
          <div class="tr-sacola">Sacola: ${dropsColetadosNaRun.length} mat. · ${armasEncontradasNaRun.length} ${armasEncontradasNaRun.length === 1 ? "arma" : "armas"}<br>Ouro: <span style="color:#fcc419;">${jogador.gold}G</span></div>
          <button class="pocket-diary-btn" id="btn-bolso-diario" type="button">[D] Consultar Diário</button>
          ${blocoAlvoSalaHTML}
          ${avisos.map(a => `<div class="tr-aviso">${a}</div>`).join("")}
        </aside>
      </div>
    </div>`;
}

function processarPosResumoBatalha() {
  if (despertarPendente > 0) {
    iniciarDespertar();
    return;
  }
  if (jogador.pendingSkillUpgrades > 0) {
    iniciarUpgradeSkills();
    return;
  }

  const nivelUp = (jogador as any)._pendingLevelUps || 0;
  const hasLoot = battleSummary.armasEncontradas.length > 0 || battleSummary.consumiveisEncontrados.length > 0 || salaAtual === 7 || !!mensagemExclusiva;

  const continuarAcao = () => {
    if (hasLoot) {
      const selos: { txt: string; cor: string }[] = [];
      marcosRecemAlcancados.splice(0).forEach(nome => selos.push({ txt: `🏅 MARCO: ${nome}`, cor: "#ffd43b" }));
      if ((jogador as any)._expedicaoConcluidaMsg) {
        selos.push({ txt: "🏆 EXPEDIÇÃO CONCLUÍDA", cor: "#fcc419" });
        (jogador as any)._expedicaoConcluidaMsg = "";
      } else if (salaAtual === 7) {
        selos.push({ txt: "★ BOSS DERROTADO", cor: "#ff6b6b" });
        if (ecosUltimoChefe > 0) selos.push({ txt: `◈ +${ecosUltimoChefe} Ecos`, cor: "#b197fc" });
      } else if (mensagemRecompensaElite) {
        selos.push({ txt: "★ ELITE DERROTADA", cor: "#fcc419" });
        selos.push({ txt: "+50% XP / Ouro da sala", cor: "#bbbbbb" });
      }
      if (bauRecompensaNome) selos.push({ txt: bauRecompensaNome, cor: "#4dabf7" });

      const cartas: CartaRecompensa[] = [
        ...battleSummary.armasEncontradas.map(cartaDeArma),
        ...battleSummary.consumiveisEncontrados.map(cartaDeConsumivel),
      ];
      if (ultimaExclusivaNome) {
        const ex = cartaDeExclusiva(ultimaExclusivaNome);
        if (ex) {
          cartas.push(ex);
        }
        ultimaExclusivaNome = "";
      }
      mensagemExclusiva = "";
      mostrarTelaRecompensa(selos, cartas, () => fimDaSala());
    } else {
      fimDaSala();
    }
  };

  if (nivelUp > 0) {
    skillsPendenteDeEscolha = nivelUp;
    (jogador as any)._pendingLevelUps = 0;
    (jogador as any)._afterLevelUpAction = continuarAcao;
    irParaTelaLevelUp();
  } else {
    continuarAcao();
  }
}

function fimDaSala() {
  if (salaAtual === 7 && andarAtual >= 10) {
    consolidarExtracaoVitoriosa("VITÓRIA");
    estadoAtual = "ESTATISTICAS_RUN";
    opcoesAcao = [{ texto: "Ver Relatório", acao: () => render() }];
    playMusic("title");
    render();
  } else {
    gerarOpcoesDeSala();
  }
}

let opcoesHabilidadesAtuais: Habilidade[] = [];

// ---------- Lobby (acampamento) ----------
type ItemLobby = { id: string; nome: string; grupo: string; cor: string; estado: GameState; detalhe: string; badge: string };

/** Expedição sugerida no Lobby: a última jogada; depois de uma vitória, a próxima ainda não concluída. */
function proximaExpedicaoLobby(save: SaveData): Expedition {
  const concluidas = save.expedicoesConcluidas ?? [];
  const livres = getExpedicoesDesbloqueadas(concluidas);
  const ultima = livres.find(e => e.id === save.ultimaExpedicao?.id);
  const pendente = livres.find(e => !concluidas.includes(e.id));
  if (ultima && !(save.ultimaExpedicao?.resultado === "VITÓRIA" && pendente)) return ultima;
  return pendente ?? livres[0] ?? expeditions.ancient_dungeon;
}

function itensLobby(save: SaveData): ItemLobby[] {
  const drops: Record<string, number> = save.drops ?? {};
  const pode = (r: Record<string, number>) => Object.entries(r).every(([m, q]) => (drops[m] ?? 0) >= q);
  const prontas =
    Object.values(listaArmas).filter(a => a.receita && !save.armasExtras.includes(a.name) && pode(a.receita)).length +
    Object.values(listaArmaduras).filter(a => a.receita && !save.armadurasExtras.includes(a.name) && pode(a.receita)).length +
    Object.values(listaAcessorios).filter(a => a.receita && !save.acessoriosExtras.includes(a.name) && pode(a.receita)).length;
  const materiais = Object.values(drops).reduce((t, n) => t + n, 0);

  const marcos = marcosDoJogo(save).map(m => ({ ok: m.ok, txt: m.nome }));
  const marcosOk = marcos.filter(m => m.ok).length;
  const proxMarco = marcos.find(m => !m.ok);

  const classesLivres = getClassesDisponiveis(save).length;
  const bloqueadas = getClassesBloqueadas(save);
  const proxClasse = bloqueadas.find(c => !c.secreta);
  const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

  return [
    { id: "loja", nome: "Loja", grupo: "PREPARAR", cor: "#69db7c", estado: "LOJA",
      detalhe: `Você tem ${save.gold.toLocaleString("pt-BR")}G para gastar`, badge: "" },
    { id: "ferreiro", nome: "Ferreiro", grupo: "PREPARAR", cor: "#ff922b", estado: "FERREIRO",
      detalhe: prontas > 0 ? `${plural(prontas, "receita pronta", "receitas prontas")} para forjar` : `Nenhuma receita pronta · ${materiais} materiais guardados`,
      badge: prontas > 0 ? `${prontas} pronta${prontas > 1 ? "s" : ""}` : "" },
    { id: "mochila", nome: "Mochila", grupo: "PREPARAR", cor: "#74c0fc", estado: "MOCHILA",
      detalhe: `${plural(save.armasExtras.length, "arma", "armas")} · ${plural(save.armadurasExtras.length, "armadura", "armaduras")} · ${plural(save.acessoriosExtras.length, "acessório", "acessórios")} · ${plural(save.consumiveisExtras.length, "consumível", "consumíveis")}`, badge: "" },
    { id: "marcos", nome: "Marcos", grupo: "PROGRESSO", cor: "#fcc419", estado: "MARCOS",
      detalhe: proxMarco ? `Próximo: ${proxMarco.txt}` : "Todos os marcos alcançados", badge: `${marcosOk}/${marcos.length}` },
    { id: "altar", nome: "Altar dos Juramentos", grupo: "PROGRESSO", cor: "#b197fc", estado: "ALTAR",
      detalhe: altarDetalhe(save), badge: `◈ ${(save.ecos ?? 0).toLocaleString("pt-BR")}` },
    { id: "classes", nome: "Classes", grupo: "PROGRESSO", cor: "#da77f2", estado: "CLASSES",
      detalhe: `${classesLivres} de ${classesLivres + bloqueadas.length} liberadas${proxClasse ? ` · ${proxClasse.nome}: ${proxClasse.mensagemRequisito ?? `alcance o Andar ${proxClasse.andarDesbloqueio}`}` : ""}`, badge: "" },
    { id: "diario", nome: "Diário do Explorador", grupo: "PROGRESSO", cor: "#a9e34b", estado: "DIARIO",
      detalhe: `${plural((save.monstrosVistos ?? []).length, "criatura", "criaturas")} · ${plural((save.itensVistos ?? []).length, "item", "itens")} registrados`, badge: "" },
    { id: "sobre", nome: "Sobre o Jogo", grupo: "OUTROS", cor: "#adb5bd", estado: "SOBRE",
      detalhe: "Como jogar, controles e créditos", badge: "" },
  ];
}

function renderLobbyHTML(): string {
  const save = lerSave();
  const concluidas = save.expedicoesConcluidas ?? [];
  const total = Object.keys(expeditions).length;
  const exp = proximaExpedicaoLobby(save);
  const recorde = Math.min(exp.andares, concluidas.includes(exp.id) ? exp.andares : (save.andarMaxPorExpedicao?.[exp.id] ?? 0));
  const ultima = save.ultimaExpedicao?.id === exp.id ? save.ultimaExpedicao : undefined;
  const estrelas = Math.min(3, Math.max(1, Math.round(exp.dificuldadeBase)));
  const difLobby = lerDificuldadeEscolhida(exp.id, DIFICULDADE_MAX);
  const situacao = ultima
    ? ultima.resultado === "MORTE" ? `Você morreu no Andar ${ultima.andar} de ${exp.andares}.`
      : ultima.resultado === "VITÓRIA" ? "Você concluiu esta expedição."
      : `Você extraiu no Andar ${ultima.andar} de ${exp.andares}.`
    : concluidas.includes(exp.id) ? "Expedição já concluída." : "Você ainda não entrou aqui.";
  const barra = Array.from({ length: exp.andares }, (_, i) =>
    `<span style="background:${i < recorde ? exp.corTema : "#1a1a1a"};"></span>`).join("");

  const loadout = lerLoadout();
  const pocoes = (save.consumiveisExtras ?? []).length;
  const partesLoadout = [loadout.arma, loadout.armadura, ...loadout.acessorios.filter(a => a !== "Sem Acessório")];
  const outras = getExpedicoesDesbloqueadas(concluidas).filter(e => e.id !== exp.id)
    .map(e => `${e.nome}${concluidas.includes(e.id) ? " (concluída)" : ""}`);
  const nBloq = getExpedicoesBloqueadas(concluidas).length;
  if (nBloq > 0) outras.push(`${nBloq} bloqueada${nBloq > 1 ? "s" : ""}`);
  const materiais = Object.values(save.drops ?? ({} as Record<string, number>)).reduce((t, n) => t + n, 0);

  let tecla = 2;
  const grupos = ["PREPARAR", "PROGRESSO", "OUTROS"].map(g => {
    const itens = itensLobby(save).filter(m => m.grupo === g).map(m => {
      const t = tecla++;
      return `<button class="lb-item" id="lb-${m.id}" data-lb-estado="${m.estado}" style="--cor:${m.cor};">
        <span class="key-hint">[${t}]</span>
        <span class="lb-item-txt"><span class="lb-item-nome">${m.nome}</span><span class="lb-item-det" title="${m.detalhe}">${m.detalhe}</span></span>
        <span class="lb-item-badge" style="color:${m.cor};">${m.badge}</span>
      </button>`;
    }).join("");
    return `<div class="lb-grupo"><div class="lb-rotulo">${g}</div>${itens}</div>`;
  }).join("");

  return `
    <div class="lb-tela">
      <div class="lb-topo">
        <h1 id="game-title" class="lb-titulo">RogueText</h1>
        <div class="lb-status">
          <span>Ouro <b style="color:#ffd43b;">${save.gold.toLocaleString("pt-BR")}G</b></span>
          <span>Andar máx <b>${save.andarMaxAlcancado}</b></span>
          <span>Expedições <b style="color:#69db7c;">${new Set(concluidas).size}/${total}</b></span>
          <span>Materiais <b style="color:#ff922b;">${materiais}</b></span>
        </div>
      </div>
      <div class="lb-corpo">
        <div class="lb-exp" id="lb-exp" style="--cor:${exp.corTema};">
          <span class="lb-rotulo" style="color:#ffd43b;">[1] PRÓXIMA EXPEDIÇÃO</span>
          <span class="lb-exp-nome" style="color:${exp.corTema};">${exp.nome}</span>
          <span class="lb-exp-sit">${situacao} Dificuldade <span style="color:#ffd43b;">${"★".repeat(estrelas)}${"☆".repeat(3 - estrelas)}</span>${difLobby > 0 ? ` · Modo <span style="color:${infoDificuldade(difLobby).cor};">${infoDificuldade(difLobby).nome}</span>` : ""}</span>
          <span class="lb-barra">${barra}</span>
          <span class="lb-exp-rec">Recorde nesta expedição: Andar ${recorde} de ${exp.andares}</span>
          <span class="lb-exp-info">Último loadout: ${partesLoadout.join(" · ")}${pocoes ? ` · ${plural2(pocoes, "consumível guardado", "consumíveis guardados")}` : ""}<br>${outras.length ? `Outras expedições: ${outras.join(" · ")}` : ""}</span>
          <span class="lb-exp-botoes">
            <button class="lb-btn-principal" id="lb-preparar"><span class="key-hint">(Enter)</span> Preparar expedição ›</button>
            <button class="lb-btn" id="lb-ver-todas">Ver todas</button>
          </span>
        </div>
        <div class="lb-menu">${grupos}</div>
      </div>
      <div class="lb-dica">[1] ou [Enter] preparar a expedição · [2–9] abrir</div>
    </div>`;
}

// ---------- Altar dos Juramentos (fase 5) ----------
let altarSel = 0;

function altarDetalhe(save: SaveData): string {
  const niveis = save.juramentos ?? {};
  const feitos = JURAMENTOS.reduce((t, j) => t + Math.min(j.niveis, niveis[j.id] ?? 0), 0);
  const total = JURAMENTOS.reduce((t, j) => t + j.niveis, 0);
  const podeAlgum = JURAMENTOS.some(j => {
    const c = custoJuramento(j, (niveis[j.id] ?? 0) + 1);
    return c !== null && c <= (save.ecos ?? 0);
  });
  if (feitos === 0 && !(save.ecos ?? 0)) return "Ecos caem a cada andar concluído do Desafiador em diante";
  return `${feitos}/${total} juramentos${podeAlgum ? " · dá para jurar mais um" : ""}`;
}

function renderAltarJuramentos(app: HTMLElement) {
  const save = lerSave();
  const ecos = save.ecos ?? 0;
  const niveis = save.juramentos ?? {};
  if (altarSel < 0 || altarSel >= JURAMENTOS.length) altarSel = 0;
  const sel = JURAMENTOS[altarSel]!;

  const colunas = RAMOS_JURAMENTO.map(ramo => {
    const nos = JURAMENTOS.map((j, i) => ({ j, i })).filter(x => x.j.ramo === ramo.id).map(({ j, i }) => {
      const nv = niveis[j.id] ?? 0;
      const custo = custoJuramento(j, nv + 1);
      const pips = Array.from({ length: j.niveis }, (_, k) => `<span style="${k < nv ? `background:${ramo.cor};border-color:${ramo.cor};` : ""}"></span>`).join("");
      const estado = custo === null ? `<span style="color:${ramo.cor};">Completo</span>`
        : `<span style="color:${ecos >= custo ? "#69db7c" : "#888"};">◈ ${custo}</span>`;
      return `
        <button class="alt-no${i === altarSel ? " sel" : ""}${custo === null ? " cheio" : ""}" data-altar-idx="${i}" style="--cor:${ramo.cor};">
          <span class="alt-no-nome">${j.nome}</span>
          <span class="alt-pips">${pips}</span>
          <span class="alt-no-efeito">${nv > 0 ? j.efeito(nv) : "—"}</span>
          <span class="alt-no-custo">${estado}</span>
        </button>`;
    }).join("");
    return `<div class="alt-ramo"><span class="tl-rotulo" style="color:${ramo.cor};">${ramo.nome}</span>${nos}</div>`;
  }).join("");

  const nvSel = niveis[sel.id] ?? 0;
  const custoSel = custoJuramento(sel, nvSel + 1);
  const ramoSel = RAMOS_JURAMENTO.find(r => r.id === sel.ramo)!;
  const podeJurar = custoSel !== null && ecos >= custoSel;
  const agora = nvSel > 0 ? sel.efeito(nvSel) : "Nada ainda";
  const depois = custoSel !== null ? sel.efeito(nvSel + 1) : "";

  app.innerHTML = `
    <div class="tl-tela">
      <div class="tl-cab">
        <h2 class="tl-titulo">Altar dos Juramentos</h2>
        <span class="tl-dica"><span style="color:#b197fc;">◈ ${ecos.toLocaleString("pt-BR")} Ecos</span> · [←↑↓→] escolher · [F] jurar · [Esc] voltar</span>
      </div>
      <div class="alt-grade">${colunas}</div>
      <div class="alt-detalhe" style="border-color:${ramoSel.cor};">
        <div class="alt-detalhe-txt">
          <span class="tl-rotulo" style="color:${ramoSel.cor};">${ramoSel.nome} · nível ${nvSel}/${sel.niveis}</span>
          <span class="fer-nome" style="color:${ramoSel.cor};">${sel.nome}</span>
          <span>Agora: <b>${agora}</b>${depois ? ` <span style="color:#888;">→</span> <b style="color:#69db7c;">${depois}</b>` : ""}</span>
        </div>
        <button class="tl-btn primario" id="btn-jurar" ${podeJurar ? "" : "disabled"}>${custoSel === null ? "Completo" : `[F] Jurar · ◈ ${custoSel}`}</button>
      </div>
      <span class="alt-nota">Ecos caem a cada andar concluído do Desafiador em diante (mais na dificuldade alta e no chefe final) e ficam guardados mesmo se você morrer. Os juramentos valem para todas as runs e têm teto.</span>
      <div style="text-align:center;"><button class="btn-lobby tl-voltar" id="btn-voltar-altar">Voltar ao Lobby</button></div>
    </div>`;

  const selecionar = (i: number) => {
    if (i < 0 || i >= JURAMENTOS.length || i === altarSel) return;
    altarSel = i; playSfx("hover"); render();
  };
  const jurar = () => {
    const j = JURAMENTOS[altarSel]!;
    const nv = lerJuramentos()[j.id] ?? 0;
    const custo = custoJuramento(j, nv + 1);
    if (custo === null || !comprarJuramento(j.id, nv + 1, custo)) return;
    playSfx("hit");
    render();
  };
  const moverColuna = (dir: number) => {
    const ramos = RAMOS_JURAMENTO.map(r => r.id);
    const ri = ramos.indexOf(sel.ramo);
    const alvoRamo = ramos[(ri + dir + ramos.length) % ramos.length]!;
    const linha = JURAMENTOS.filter(j => j.ramo === sel.ramo).indexOf(sel);
    const nosAlvo = JURAMENTOS.filter(j => j.ramo === alvoRamo);
    selecionar(JURAMENTOS.indexOf(nosAlvo[Math.min(linha, nosAlvo.length - 1)]!));
  };
  const moverLinha = (dir: number) => {
    const nos = JURAMENTOS.filter(j => j.ramo === sel.ramo);
    const linha = nos.indexOf(sel) + dir;
    if (linha >= 0 && linha < nos.length) selecionar(JURAMENTOS.indexOf(nos[linha]!));
  };
  document.querySelectorAll<HTMLElement>("[data-altar-idx]").forEach(el => {
    el.onclick = () => { const i = Number(el.dataset.altarIdx); if (i === altarSel) jurar(); else selecionar(i); };
  });
  const bJ = document.getElementById("btn-jurar"); if (bJ && !bJ.hasAttribute("disabled")) bJ.onclick = jurar;
  document.getElementById("btn-voltar-altar")!.onclick = () => { estadoAtual = "LOBBY"; render(); };
  window.onkeydown = (e) => {
    if (estadoAtual !== "ALTAR") return;
    const k = e.key.toLowerCase();
    if (k === "arrowright" || k === "d") { e.preventDefault(); moverColuna(1); return; }
    if (k === "arrowleft" || k === "a") { e.preventDefault(); moverColuna(-1); return; }
    if (k === "arrowdown" || k === "s") { e.preventDefault(); moverLinha(1); return; }
    if (k === "arrowup" || k === "w") { e.preventDefault(); moverLinha(-1); return; }
    if (k === "f" || k === "enter") { e.preventDefault(); jurar(); return; }
    if (k === "escape") { estadoAtual = "LOBBY"; render(); }
  };
}

function plural2(n: number, s: string, p: string): string {
  return `${n} ${n === 1 ? s : p}`;
}

function prepararExpedicaoLobby() {
  definirExpedicao(proximaExpedicaoLobby(lerSave()));
  iniciarNovaRun();
}

function ligarLobby() {
  const abrir = (estado: GameState) => {
    if (estado === "DIARIO") abrirDiario("LOBBY");
    else { estadoAtual = estado; render(); }
  };
  const botoes = Array.from(document.querySelectorAll<HTMLElement>("[data-lb-estado]"));
  botoes.forEach(b => {
    b.onclick = () => abrir(b.dataset.lbEstado as GameState);
    b.onmouseenter = () => playSfx("hover");
  });
  const prep = document.getElementById("lb-preparar");
  if (prep) { prep.onclick = () => prepararExpedicaoLobby(); prep.onmouseenter = () => playSfx("hover"); }
  const todas = document.getElementById("lb-ver-todas");
  if (todas) { todas.onclick = () => abrir("EXPEDICOES"); todas.onmouseenter = () => playSfx("hover"); }
  window.onkeydown = (e) => {
    if (isTyping || estadoAtual !== "LOBBY") return;
    if (e.key === "Enter" || e.key === "1") { e.preventDefault(); prepararExpedicaoLobby(); return; }
    const n = parseInt(e.key);
    const alvo = botoes[n - 2];
    if (n >= 2 && alvo) alvo.click();
  };
}

// ---------- Tela de Level Up (ficha do personagem) ----------
let lvlSkillSel = -1;
/** Pontos distribuídos por atributo (mesma ordem de ATRIBUTOS_LEVEL_UP), aplicados juntos no Confirmar. */
let lvlAtrAloc: number[] = [0, 0, 0, 0, 0];
const totalAlocado = () => lvlAtrAloc.reduce((t, n) => t + n, 0);

type ChaveAtributo = "strength" | "dexterity" | "intelligence" | "luck" | "defense";
const ATRIBUTOS_LEVEL_UP: { chave: ChaveAtributo; sigla: string; nome: string; cor: string; tecla: string; efeito: string }[] = [
  { chave: "strength", sigla: "STR", nome: "Força", cor: "#ff8787", tecla: "Q", efeito: "Dano de armas STR · +EP por nível" },
  { chave: "dexterity", sigla: "DEX", nome: "Destreza", cor: "#69db7c", tecla: "W", efeito: "CRIT +1,5% · esquiva mais fácil" },
  { chave: "intelligence", sigla: "INT", nome: "Inteligência", cor: "#4dabf7", tecla: "E", efeito: "Dano mágico · +Mana por nível" },
  { chave: "luck", sigla: "LUCK", nome: "Sorte", cor: "#fcc419", tecla: "R", efeito: "CRIT +0,75% · +1% de drop" },
  { chave: "defense", sigla: "DEF", nome: "Defesa", cor: "#ced4da", tecla: "T", efeito: "Menos dano · +2 Vida por nível" },
];

function fmtPct(v: number): string {
  return `${(v * 100).toFixed(1).replace(".", ",")}%`;
}

function medirFichaLevelUp() {
  const prox = jogador.level + 1;
  return {
    dano: danoRealDaArma(jogador.equippedWeapon),
    crit: jogador.taxaCritica,
    drop: Math.min(85, 50 + jogador.luck),
    ep: Math.floor(10 + prox * 2 * (jogador.strength / 5)),
    mana: Math.floor(10 + prox * 2 * (jogador.intelligence / 5)),
    vida: 25 + prox * 3 + Math.floor(Math.max(0, jogador.defense) * 2),
  };
}

/** O que a distribuição atual muda de verdade no personagem (simula e desfaz). */
function previaAlocacao(): { crit: number; texto: string } {
  const antes = medirFichaLevelUp();
  ATRIBUTOS_LEVEL_UP.forEach((a, i) => { jogador[a.chave] += lvlAtrAloc[i] ?? 0; });
  const depois = medirFichaLevelUp();
  ATRIBUTOS_LEVEL_UP.forEach((a, i) => { jogador[a.chave] -= lvlAtrAloc[i] ?? 0; });
  const aloc = (chave: ChaveAtributo) => lvlAtrAloc[ATRIBUTOS_LEVEL_UP.findIndex(a => a.chave === chave)] ?? 0;
  const partes: string[] = [];
  if (depois.dano !== antes.dano) partes.push(`Dano ${antes.dano} → ${depois.dano}`);
  if (depois.crit !== antes.crit) partes.push(`CRIT ${fmtPct(antes.crit)} → ${fmtPct(depois.crit)}`);
  if (aloc("strength")) partes.push(`EP no próximo nível +${antes.ep} → +${depois.ep}`);
  if (aloc("intelligence")) partes.push(`Mana no próximo nível +${antes.mana} → +${depois.mana}`);
  if (depois.drop !== antes.drop) partes.push(`Drop ${antes.drop}% → ${depois.drop}%`);
  if (aloc("defense")) partes.push(`Vida no próximo nível +${antes.vida} → +${depois.vida}`);
  return { crit: depois.crit, texto: partes.join(" · ") };
}

function renderLevelUpHTML(): string {
  const g = jogador.ganhosNivel;
  const temSkill = skillsPendenteDeEscolha > 0 && opcoesHabilidadesAtuais.length > 0;
  const temPonto = jogador.pontosDeAtributo > 0;
  const pontos = jogador.pontosDeAtributo;
  const alocado = totalAlocado();
  const restam = pontos - alocado;
  const previaSel = temPonto && alocado > 0 ? previaAlocacao() : undefined;

  const recurso = (nome: string, cor: string, atual: number, ganho: number, maxBarra: number, pct = false) => {
    const antes = atual - ganho;
    const fmt = (v: number) => (pct ? fmtPct(v) : String(Math.round(v)));
    const total = Math.max(atual, antes, 0.0001);
    const lBase = Math.max(0, Math.min(100, (Math.min(antes, atual) / maxBarra) * 100));
    const lGanho = Math.max(0, Math.min(100 - lBase, ((total - Math.min(antes, atual)) / maxBarra) * 100));
    const mudou = ganho !== 0;
    return `<div class="lvl-rec">
      <span style="color:${cor};">${nome}</span>
      <span class="lvl-barra"><span style="width:${lBase}%;background:${cor};opacity:0.45;"></span><span style="width:${lGanho}%;background:${cor};"></span></span>
      <span class="lvl-rec-val">${mudou ? `<span style="color:#888;">${fmt(antes)}</span> <span style="color:#69db7c;">→ ${fmt(atual)}</span>` : fmt(atual)}</span>
    </div>`;
  };
  const critDepois = previaSel ? previaSel.crit : jogador.taxaCritica;
  const recursos = [
    recurso("Vida máx", "#ff6b6b", jogador.maxLife, g.vida, jogador.maxLife),
    recurso("EP máx", "#fcc419", jogador.maxEnergy, g.energia, jogador.maxEnergy),
    recurso("Mana máx", "#4dabf7", jogador.maxMana, g.mana, Math.max(jogador.maxMana, 1)),
    recurso("CRIT", "#da77f2", critDepois, critDepois - jogador.taxaCritica, 0.75, true),
  ].join("");

  const atributos = ATRIBUTOS_LEVEL_UP.map((a, i) => {
    const n = temPonto ? (lvlAtrAloc[i] ?? 0) : 0;
    const v = jogador[a.chave];
    return `<div class="lvl-atr ${n > 0 ? "sel" : ""}">
      <span class="lvl-atr-txt"><span class="lvl-atr-sig" style="color:${a.cor};">${a.sigla} <small>${a.nome}</small></span><span class="lvl-atr-ef">${a.efeito}</span></span>
      <span class="lvl-atr-val">${n > 0 ? `<span style="color:#888;">${v}</span> <span style="color:#69db7c;">→ ${v + n}</span>` : v}</span>
      ${temPonto && n > 0 ? `<button class="lvl-atr-btn menos" data-lvl-atr-menos="${i}" title="Tirar 1 ponto [Shift+${a.tecla}]">−</button>` : `<span></span>`}
      ${temPonto ? `<button class="lvl-atr-btn" data-lvl-atr="${i}" title="${a.nome} +1 [${a.tecla}]" ${restam <= 0 ? "disabled" : ""}>+<small>${a.tecla}</small></button>` : `<span></span>`}
    </div>`;
  }).join("");

  const skills = temSkill
    ? opcoesHabilidadesAtuais.map((op, i) => {
        const cor = COR_RARIDADE[op.raridade] ?? "#adb5bd";
        const sel = i === lvlSkillSel;
        return `<button class="lvl-skill ${sel ? "sel" : ""}" data-lvl-skill="${i}">
          <span class="lvl-skill-topo"><span><span class="key-hint">[${i + 1}]</span> <span class="lvl-skill-nome">${op.nome}</span></span><span style="color:${cor};font-size:0.75rem;">${op.tipo === "PASSIVA" ? "PASSIVA" : "ATIVA"} · ${(ROTULO_RARIDADE[op.raridade] ?? op.raridade).toUpperCase()}</span></span>
          <span class="lvl-skill-desc">${op.descricao}</span>
          <span class="lvl-skill-custo">${custoDaHabilidadeTexto(op)}</span>
        </button>`;
      }).join("")
    : `<div class="lvl-vazio">Nenhuma habilidade nova neste nível.</div>`;

  const faltam: string[] = [];
  if (temSkill && lvlSkillSel < 0) faltam.push("habilidade");
  if (temPonto && restam > 0) faltam.push(`distribuir ${restam} ponto${restam > 1 ? "s" : ""} de atributo`);
  const skillSel = temSkill ? opcoesHabilidadesAtuais[lvlSkillSel] : undefined;
  let resumo = "";
  if (faltam.length) resumo = `Falta ${faltam.map(f => (f === "habilidade" ? "escolher a habilidade" : f)).join(" e ")}.${previaSel?.texto ? `<br><span style="color:#888;">Até agora: ${previaSel.texto}</span>` : ""}`;
  else {
    const partes: string[] = [];
    if (skillSel) partes.push(`aprender <b>${skillSel.nome}</b>`);
    if (alocado > 0) {
      const ganhos = ATRIBUTOS_LEVEL_UP.map((a, i) => (lvlAtrAloc[i] ? `+${lvlAtrAloc[i]} ${a.nome}` : "")).filter(Boolean).join(", ");
      partes.push(`ganhar <b>${ganhos}</b>${previaSel?.texto ? ` (${previaSel.texto})` : ""}`);
    }
    resumo = partes.length ? `Você vai ${partes.join(" e ")}.` : "Tudo escolhido.";
  }

  const pend: string[] = [];
  if (skillsPendenteDeEscolha > 0) pend.push(`<span style="color:#4dabf7;">${skillsPendenteDeEscolha} habilidade${skillsPendenteDeEscolha > 1 ? "s" : ""}</span>`);
  if (jogador.pontosDeAtributo > 0) pend.push(`<span style="color:#fcc419;">${jogador.pontosDeAtributo} ponto${jogador.pontosDeAtributo > 1 ? "s" : ""} de atributo</span>`);

  return `
    <div class="lvl-painel" id="lvl-painel">
      <div class="lvl-cab">
        <img src="sprites/Rogue-Text-LevelUp-Icon.gif" class="lvl-icone" alt="">
        <div style="flex:1;">
          <div class="lvl-titulo">${cartaInicialDesbravador ? "Carta do Desbravador" : `Nível ${jogador.level}!`}</div>
          <div class="lvl-sub">${cartaInicialDesbravador ? `${jogador.classe || "Herói"} · marco Desbravador: escolha 1 habilidade para começar a run` : `${jogador.classe || "Herói"}${g.niveis > 1 ? ` · subiu ${g.niveis} níveis` : ""} · veja como cada escolha muda sua ficha`}</div>
        </div>
        <div class="lvl-pend">Pendentes: ${pend.join(" · ") || "nenhum"}</div>
      </div>
      <div class="lvl-colunas">
        <div class="lvl-ficha">
          <div class="lvl-rotulo">FICHA</div>
          ${recursos}
          <div class="lvl-rotulo" style="color:#fcc419;border-top:1px solid #222;padding-top:10px;margin-top:4px;">ATRIBUTOS${temPonto ? ` · DISTRIBUA ${pontos} <span class="lvl-restam ${restam > 0 ? "" : "ok"}">${restam > 0 ? `restam ${restam}` : "✓ todos distribuídos"}</span>` : ""}</div>
          ${atributos}
        </div>
        <div class="lvl-skills">
          <div class="lvl-rotulo" style="color:#4dabf7;display:flex;justify-content:space-between;align-items:center;gap:8px;">NOVA HABILIDADE${temSkill ? " · ESCOLHA 1" : ""}${temSkill && rerrolagensCartasRestantes > 0 ? `<button class="tl-btn" id="lvl-rerrolar" title="Marco Enciclopédia Viva" style="font-size:0.75rem;padding:4px 10px;">[X] Rerrolar cartas (${rerrolagensCartasRestantes})</button>` : ""}</div>
          ${skills}
          <div class="lvl-resumo ${faltam.length ? "falta" : ""}" id="lvl-resumo">${resumo}</div>
        </div>
      </div>
      <div class="inv-rodape">
        <span style="color:#888;">${temSkill ? "[1–3] habilidade · " : ""}${temSkill && rerrolagensCartasRestantes > 0 ? "[X] rerrolar · " : ""}${temPonto ? "[Q W E R T] +1 · [Shift] −1 · " : ""}[Enter] confirmar</span>
        <button class="action-btn-styled lvl-confirmar ${faltam.length ? "off" : ""}" id="lvl-confirmar"><span class="key-hint">(Enter)</span> Confirmar nível ${jogador.level}</button>
      </div>
    </div>`;
}

function atualizarPainelLevelUp() {
  const el = document.getElementById("lvl-painel");
  if (!el) { render(); return; }
  el.outerHTML = renderLevelUpHTML();
  ligarCliquesLevelUp();
}

function selecionarSkillLevelUp(i: number) {
  if (i < 0 || i >= opcoesHabilidadesAtuais.length || skillsPendenteDeEscolha <= 0) return;
  lvlSkillSel = i;
  playSfx("hover");
  atualizarPainelLevelUp();
}

function alocarAtributoLevelUp(i: number, delta: 1 | -1) {
  if (i < 0 || i >= ATRIBUTOS_LEVEL_UP.length || jogador.pontosDeAtributo <= 0) return;
  const atual = lvlAtrAloc[i] ?? 0;
  if (delta > 0 && totalAlocado() >= jogador.pontosDeAtributo) return;
  if (delta < 0 && atual <= 0) return;
  lvlAtrAloc[i] = atual + delta;
  playSfx("hover");
  atualizarPainelLevelUp();
}

function ligarCliquesLevelUp() {
  document.querySelectorAll<HTMLElement>("[data-lvl-skill]").forEach(el => {
    el.onclick = () => selecionarSkillLevelUp(Number(el.dataset.lvlSkill));
  });
  document.querySelectorAll<HTMLElement>("[data-lvl-atr]").forEach(el => {
    el.onclick = () => alocarAtributoLevelUp(Number(el.dataset.lvlAtr), 1);
    el.oncontextmenu = (e) => { e.preventDefault(); alocarAtributoLevelUp(Number(el.dataset.lvlAtr), -1); };
  });
  document.querySelectorAll<HTMLElement>("[data-lvl-atr-menos]").forEach(el => {
    el.onclick = () => alocarAtributoLevelUp(Number(el.dataset.lvlAtrMenos), -1);
  });
  const btn = document.getElementById("lvl-confirmar");
  if (btn) btn.onclick = () => confirmarLevelUp();
  const rerrolar = document.getElementById("lvl-rerrolar");
  if (rerrolar) rerrolar.onclick = () => rerrolarCartasLevelUp();
}

/** Marco Enciclopédia Viva: troca as 3 cartas de habilidade (1 vez por run). */
function rerrolarCartasLevelUp() {
  if (rerrolagensCartasRestantes <= 0 || skillsPendenteDeEscolha <= 0 || opcoesHabilidadesAtuais.length === 0) return;
  const antigas = new Set(opcoesHabilidadesAtuais.map(h => h.nome));
  let novas = sortearTresHabilidades(jogador.level, jogador.skills, jogador.classe, jogador.luck, chanceMiticaAtual());
  // Tenta algumas vezes trazer cartas diferentes das que estavam na mesa
  for (let t = 0; t < 6 && novas.every(h => antigas.has(h.nome)); t++) {
    novas = sortearTresHabilidades(jogador.level, jogador.skills, jogador.classe, jogador.luck, chanceMiticaAtual());
  }
  if (novas.length === 0) return;
  opcoesHabilidadesAtuais = novas;
  rerrolagensCartasRestantes--;
  lvlSkillSel = -1;
  playSfx("hover");
  pushCombatLog("* 📖 Enciclopédia Viva: cartas de habilidade rerroladas.");
  atualizarPainelLevelUp();
}

function ligarTeclasLevelUp() {
  ligarCliquesLevelUp();
  const teclaPadrao = window.onkeydown;
  window.onkeydown = (e) => {
    if (isTyping || !document.getElementById("lvl-painel")) { teclaPadrao?.call(window, e); return; }
    if (e.key === "Enter") { e.preventDefault(); confirmarLevelUp(); return; }
    const num = parseInt(e.key);
    if (num >= 1 && num <= 3) { selecionarSkillLevelUp(num - 1); return; }
    if (e.key.toLowerCase() === "x") { rerrolarCartasLevelUp(); return; }
    const idxAtr = ATRIBUTOS_LEVEL_UP.findIndex(a => a.tecla === e.key.toUpperCase());
    if (idxAtr >= 0) alocarAtributoLevelUp(idxAtr, e.shiftKey ? -1 : 1);
  };
}

function confirmarLevelUp() {
  const temSkill = skillsPendenteDeEscolha > 0 && opcoesHabilidadesAtuais.length > 0;
  const temPonto = jogador.pontosDeAtributo > 0;
  const skill = temSkill ? opcoesHabilidadesAtuais[lvlSkillSel] : undefined;
  const faltaPonto = temPonto && totalAlocado() < jogador.pontosDeAtributo;
  if ((temSkill && !skill) || faltaPonto) {
    const resumo = document.getElementById("lvl-resumo");
    if (resumo) { resumo.classList.remove("pisca"); void resumo.offsetWidth; resumo.classList.add("pisca"); }
    return;
  }
  playSfx("hover");
  if (skill) {
    jogador.skills.push(skill);
    if (skill instanceof SangueFrio) setRupturaAtual(0);
    jogador.sincronizarPassivas();
    skillsPendenteDeEscolha--;
    opcoesHabilidadesAtuais = [];
  }
  if (temPonto) {
    ATRIBUTOS_LEVEL_UP.forEach((a, i) => {
      const n = lvlAtrAloc[i] ?? 0;
      jogador[a.chave] += n;
      jogador.pontosDeAtributo -= n;
    });
  }
  lvlSkillSel = -1;
  lvlAtrAloc = [0, 0, 0, 0, 0];
  verificarFimLevelUp();
}

function irParaTelaLevelUp() {
  estadoAtual = "LEVEL_UP_SCREEN";
  if (skillsPendenteDeEscolha > 0 && opcoesHabilidadesAtuais.length === 0) {
    opcoesHabilidadesAtuais = sortearTresHabilidades(jogador.level, jogador.skills, jogador.classe, jogador.luck, chanceMiticaAtual());
    if (opcoesHabilidadesAtuais.length === 0) skillsPendenteDeEscolha = 0;
  }
  if (lvlSkillSel >= opcoesHabilidadesAtuais.length) lvlSkillSel = -1;
  if (totalAlocado() > jogador.pontosDeAtributo) lvlAtrAloc = [0, 0, 0, 0, 0];
  opcoesAcao = [];
  render();
}

function verificarFimLevelUp() {
  if (skillsPendenteDeEscolha <= 0 && jogador.pontosDeAtributo <= 0) {
    jogador.ganhosNivel = { niveis: 0, vida: 0, energia: 0, mana: 0 };
    lvlSkillSel = -1;
    lvlAtrAloc = [0, 0, 0, 0, 0];
    if ((jogador as any)._afterLevelUpAction) {
      const action = (jogador as any)._afterLevelUpAction;
      (jogador as any)._afterLevelUpAction = undefined;
      action();
    } else {
      if (andarAtual >= 10 && salaAtual === 7) {
        consolidarExtracaoVitoriosa("VITÓRIA");
        estadoAtual = "ESTATISTICAS_RUN";
        opcoesAcao = [{ texto: "Ver Relatório", acao: () => render() }];
        playMusic("title");
        render();
      } else {
        gerarOpcoesDeSala();
      }
    }
  } else {
    irParaTelaLevelUp();
  }
}




function initSettings() {
  const settingsBtn = document.getElementById("settings-btn");
  const settingsModal = document.getElementById("settings-modal");
  const closeSettings = document.getElementById("close-settings");

  const musicVolInput = document.getElementById("music-vol") as HTMLInputElement;
  const sfxVolInput = document.getElementById("sfx-vol") as HTMLInputElement;

  if (settingsBtn && settingsModal && closeSettings && musicVolInput && sfxVolInput) {
    settingsBtn.onclick = () => {
      musicVolInput.value = musicVolume.toString();
      sfxVolInput.value = sfxVolume.toString();
      settingsModal.style.display = "flex";
    };

    closeSettings.onclick = () => {
      settingsModal.style.display = "none";
    };

    musicVolInput.oninput = (e) => {
      setMusicVolume(parseFloat((e.target as HTMLInputElement).value));
    };

    sfxVolInput.oninput = (e) => {
      setSfxVolume(parseFloat((e.target as HTMLInputElement).value));
    };
  }
}

async function preloadAssets() {
  const assetsToLoad = [
    "/sprites/Rogue-Text-LevelUp-Icon.gif",
    "/sprites/boss-sprite.png",
    "/ost/xDeviruchi - Decisive Battle.wav",
    "/ost/xDeviruchi - Mysterious Dungeon.wav",
    "/ost/xDeviruchi - Title Theme .wav",
    "/ost/sounds/133008__cosmicd__annulet-of-absorption.wav",
    "/ost/sounds/Menu Selection Click.wav",
    "/ost/sounds/heartbeat_slow_0.wav",
    "/ost/sounds/hit01.wav",
    "/ost/sounds/sd_0.wav",
    ...Object.values(sfxFiles).flat().filter(a => !/sd_0|hit01|Menu Selection/.test(a)),
  ];

  const preloader = document.getElementById("preloader");
  const barFill = document.getElementById("progress-bar-fill");
  const textEl = document.getElementById("preloader-text");

  let loadedCount = 0;

  if (!preloader || !barFill || !textEl) {
    // Falhou em encontrar elementos, inicia logo
    render();
    return;
  }

  const updateProgress = () => {
    loadedCount++;
    const percentage = Math.floor((loadedCount / assetsToLoad.length) * 100);
    barFill.style.width = `${percentage}%`;
    textEl.textContent = `Carregando Recursos... ${percentage}%`;
  };

  const loadAsset = (url: string) => {
    return fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`Failed to load ${url}`);
        return res.blob();
      })
      .then(() => updateProgress())
      .catch(err => {
        console.warn("Preload error:", err);
        updateProgress(); // Continua mesmo se der erro num asset
      });
  };

  // Carrega tudo
  await Promise.all(assetsToLoad.map(loadAsset));

  // Esconde o preloader com uma leve pausa para mostrar o 100%
  setTimeout(() => {
    preloader.classList.add("hidden");
    // Espera a animação de opacidade terminar e remove da tela
    setTimeout(() => {
      preloader.style.display = "none";
      render();
    }, 500);
  }, 200);
}

// Inicia
initSettings();
initMusic();
preloadAssets();
