// parry.ts — Defesa Ativa 3.0: barra de Parry por atacante (fila encadeada)
//
// A barra possui duas zonas:
//   • Centro dourado estreito  → PARRY PERFEITO (0 dano, sem condições)
//   • Laterais verdes          → BLOQUEIO PARCIAL (50% do dano; Defesa/Armadura importam)
//   • Fora das zonas / sem tecla → FALHA (dano integral)
//
// Fase 4.1:
//   • Um único overlay (#parry-overlay) é reaproveitado por toda a fila de atacantes do turno:
//     o aviso "!" aparece só no primeiro golpe; os seguintes entram após ~250ms na mesma tela.
//   • ParryConfig: rótulo do atacante, velocidade (PESADO 1.25x), batidas (Parry Duplo/Triplo)
//     e modos de barra (NORMAL, GLACIAL, ERUPCAO, ECLIPSE).

import { playSfx } from "./music.js";

export type ResultadoParry = "PERFEITO" | "PARCIAL" | "FALHA";
export type ModoParry = "NORMAL" | "GLACIAL" | "ERUPCAO" | "ECLIPSE";

export interface ParryConfig {
  /** Quem está atacando e qual golpe — ex.: "[1/2] Orc — GOLPE PESADO (28)". */
  rotulo?: string;
  /** 1.0 = normal; 1.25 = [PESADO]. Multiplica a velocidade do cursor. */
  multiplicadorVelocidade?: number;
  /** 1 = padrão; 2 = Parry Duplo; 3 = Parry Triplo. O dano é dividido igualmente entre as batidas. */
  batidas?: number;
  /** Variação visual/mecânica da barra (ver Seção 2.2 do design da Fase 4). */
  modo?: ModoParry;
  /** Treme a tela ao abrir a barra (golpes pesados). */
  pesado?: boolean;
}

export let parryStreak = 0; // Quantos parrys PERFEITOS consecutivos o jogador acertou

// Bônus de janela externo (ex: buff Velocidade = positivo, condição Lentidão = negativo)
export let parryWindowBonus = 0;
export function setParryWindowBonus(v: number) { parryWindowBonus = v; }
/** Multiplicador da janela dourada (PERFEITO) da defesa ativa — marco Intocável. */
export let multJanelaDourada = 1;
export function setMultJanelaDourada(v: number) { multJanelaDourada = v; }
/** Fração do dano que passa no PERFEITO (Ruptura das dificuldades). Só para as legendas. */
/** Ritmo global da defesa (Arcano+: 1.2 = minigames 20% mais rápidos). */
export let multVelocidadeDefesa = 1;
export function setMultVelocidadeDefesa(v: number) { multVelocidadeDefesa = v; }

export let rupturaAtual = 0;
export function setRupturaAtual(v: number) { rupturaAtual = v; }

/** Fração do dano que atravessa um Bloqueio Parcial. */
export const FRACAO_DANO_PARCIAL = 0.5;

const BASE_SPEED = 2;           // % da barra por quadro de 60fps (base)
const SPEED_INCREMENT = 0.05;   // velocidade extra por streak

const PERFEITO_BASE = 7;        // largura inicial do centro dourado (%)
const PERFEITO_DECREMENTO = 0.5;// quanto o centro encolhe por streak
const PERFEITO_MIN = 2;         // largura mínima do centro (%)

const LATERAL_BASE = 9;         // largura de CADA lateral verde (%)
const LATERAL_DECREMENTO = 0.3; // quanto cada lateral encolhe por streak
const LATERAL_MIN = 3;          // largura mínima de cada lateral (%)

/** Tempo do aviso "!" no primeiro golpe da fila e da transição entre atacantes. */
const AVISO_INICIAL_MS = 1000;
export const TRANSICAO_ENTRE_ATAQUES_MS = 250;

/** Distância (%) em que a janela se ilumina no modo ECLIPSE. */
const DISTANCIA_ECLIPSE = 30;

interface PerfilModo { cor: string; velocidade: number; multLateral: number; nome: string; }
export const PERFIL_MODO: Record<ModoParry, PerfilModo> = {
  NORMAL: { cor: "#888888", velocidade: 1.0, multLateral: 1.0, nome: "" },
  GLACIAL: { cor: "#4fc3f7", velocidade: 1.25, multLateral: 0.5, nome: "GLACIAL" },
  ERUPCAO: { cor: "#ff6b35", velocidade: 1.3, multLateral: 1.0, nome: "ERUPÇÃO" },
  ECLIPSE: { cor: "#9c27b0", velocidade: 1.0, multLateral: 1.0, nome: "ECLIPSE" },
};

export const COR_RESULTADO: Record<ResultadoParry, string> = {
  PERFEITO: "#ffd43b",
  PARCIAL: "#51cf66",
  FALHA: "#ff6b6b",
};

// =================================================================
// OVERLAY COMPARTILHADO (barra de parry + minigames)
// =================================================================

/**
 * Garante o overlay de defesa. Retorna `novo = true` quando acabou de ser criado
 * (o chamador deve exibir o aviso "!" antes do primeiro golpe).
 */
export function abrirOverlayDefesa(): { overlay: HTMLElement; novo: boolean } {
  const existente = document.getElementById("parry-overlay");
  if (existente) return { overlay: existente, novo: false };
  const overlay = document.createElement("div");
  overlay.id = "parry-overlay";
  overlay.innerHTML = `<div id="parry-container" class="defesa-aviso">!</div>`;
  document.body.appendChild(overlay);
  return { overlay, novo: true };
}

/** Remove o overlay de defesa ao fim da fila de atacantes. */
export function fecharOverlayDefesa(): void {
  document.getElementById("parry-overlay")?.remove();
}

/** Atraso antes de iniciar um golpe: aviso longo no primeiro, transição curta nos seguintes. */
export function atrasoDeEntrada(novo: boolean): number {
  return novo ? AVISO_INICIAL_MS : TRANSICAO_ENTRE_ATAQUES_MS;
}

/** Cabeçalho comum: quem ataca e com qual golpe. */
export function cabecalhoDefesa(rotulo: string | undefined, cor = "#ffffff"): string {
  return rotulo ? `<div class="defesa-cab" style="color:${cor};">${rotulo}</div>` : "";
}

/** Treme o painel de defesa (golpes pesados). */
export function tremerOverlay(overlay: HTMLElement): void {
  overlay.classList.remove("shake-screen");
  void overlay.offsetWidth;
  overlay.classList.add("shake-screen");
}

/**
 * Tremida própria do dano recebido: um tranco vertical que amortece (o painel "afunda" com o golpe)
 * e uma vinheta vermelha nas bordas da tela. As outras tremidas (crítico, golpe pesado) são um
 * chacoalho em todas as direções, sem cor, então as duas não se confundem.
 * `forte` (golpe de 20%+ da vida) aumenta a amplitude e a duração.
 */
export function tremerDanoRecebido(forte = false): void {
  const alvo = document.getElementById("parry-container") ?? document.getElementById("app");
  if (alvo) {
    alvo.classList.remove("tremor-dano", "tremor-dano-forte");
    void alvo.offsetWidth;
    alvo.classList.add(forte ? "tremor-dano-forte" : "tremor-dano");
  }
  const vinheta = document.createElement("div");
  vinheta.className = forte ? "vinheta-dano forte" : "vinheta-dano";
  vinheta.addEventListener("animationend", () => vinheta.remove());
  setTimeout(() => vinheta.remove(), 1000); // garantia caso a aba esteja em segundo plano
  document.body.appendChild(vinheta);
}

// =================================================================
// BARRA DE PARRY
// =================================================================

/**
 * Abre a barra de Parry para UM atacante. Ao terminar, chama `onResult` com o resultado de cada batida
 * (1 elemento no parry simples, 2 no Duplo, 3 no Triplo). O overlay NÃO é removido:
 * quem controla a fila chama `fecharOverlayDefesa()` ao final.
 */
export function showParryBar(onResult: (resultados: ResultadoParry[]) => void, config: ParryConfig = {}): void {
  const modo: ModoParry = config.modo ?? "NORMAL";
  const perfil = PERFIL_MODO[modo];
  const batidas = Math.max(1, Math.min(3, Math.floor(config.batidas ?? 1)));
  const multVel = config.multiplicadorVelocidade ?? 1;
  const invertido = modo === "ECLIPSE";

  const { overlay, novo } = abrirOverlayDefesa();
  if (novo) playSfx("parry");
  if (!novo) {
    // Transição curta: já mostra quem é o próximo atacante
    overlay.innerHTML = `<div id="parry-container">${cabecalhoDefesa(config.rotulo)}<div id="parry-label" class="defesa-proximo">&nbsp;</div></div>`;
  }

  const timers: number[] = [];
  let animFrameId = 0;
  let encerrado = false;
  const agendar = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };

  function limpar() {
    encerrado = true;
    cancelAnimationFrame(animFrameId);
    timers.forEach(t => clearTimeout(t));
    timers.length = 0;
    window.removeEventListener("keydown", onKeyDown, true);
    overlay.querySelector("#parry-bar")?.removeEventListener("pointerdown", onPointer);
  }

  // Estado da batida atual
  const resultados: ResultadoParry[] = [];
  let position = invertido ? 100 : 0;
  let ultimoTempo = 0;
  let aguardando = true; // true entre batidas / antes de começar
  let inicioZona = 0, inicioPerfeito = 0, fimPerfeito = 0, fimZona = 0;
  let speed = 0;

  function sortearZona() {
    speed = (BASE_SPEED + parryStreak * SPEED_INCREMENT) * multVel * perfil.velocidade * multVelocidadeDefesa;
    const larguraPerfeito = Math.max(PERFEITO_MIN, PERFEITO_BASE - parryStreak * PERFEITO_DECREMENTO + parryWindowBonus * 0.25) * multJanelaDourada;
    const larguraLateral = Math.max(LATERAL_MIN * perfil.multLateral, (LATERAL_BASE - parryStreak * LATERAL_DECREMENTO + parryWindowBonus * 0.4) * perfil.multLateral);
    const larguraTotal = larguraPerfeito + larguraLateral * 2;
    // Sempre deixa espaço antes da zona no sentido em que o cursor anda
    const minPos = invertido ? 8 : 25;
    const maxPos = Math.max(minPos, (invertido ? 75 : 92) - larguraTotal);
    inicioZona = minPos + Math.random() * (maxPos - minPos);
    inicioPerfeito = inicioZona + larguraLateral;
    fimPerfeito = inicioPerfeito + larguraPerfeito;
    fimZona = inicioZona + larguraTotal;
  }

  function pipsHTML(): string {
    if (batidas <= 1) return "";
    const pips = Array.from({ length: batidas }, (_, i) => {
      const r = resultados[i];
      const cor = r ? COR_RESULTADO[r] : i === resultados.length ? "#ffffff" : "#444";
      return `<span style="color:${cor};">${r ? "■" : "□"}</span>`;
    }).join(" ");
    return `<div id="parry-batidas">${batidas === 2 ? "PARRY DUPLO" : "PARRY TRIPLO"} · golpe ${Math.min(resultados.length + 1, batidas)}/${batidas} <span class="pips">${pips}</span></div>`;
  }

  function montarBarra() {
    const nomeModo = perfil.nome ? `<span class="parry-modo" style="color:${perfil.cor};">[${perfil.nome}]</span> ` : "";
    const ocultarJanela = invertido ? "opacity:0;" : "";
    overlay.innerHTML = `
      <div id="parry-container" class="modo-${modo.toLowerCase()}">
        ${cabecalhoDefesa(config.rotulo)}
        <div id="parry-label">${nomeModo}PARRY! Pressione <kbd>Espaço</kbd></div>
        ${pipsHTML()}
        <div id="parry-bar" style="border-color:${perfil.cor};">
          <div id="parry-window" style="left:${inicioZona}%; width:${fimZona - inicioZona}%; ${ocultarJanela}"></div>
          <div id="parry-perfect" style="left:${inicioPerfeito}%; width:${fimPerfeito - inicioPerfeito}%; ${ocultarJanela}"></div>
          <div id="parry-cursor" style="left:${position}%;"></div>
        </div>
        <div id="parry-legend"><span class="perfeito">[■] PERFEITO ${Math.round(rupturaAtual * 100)}%</span> <span class="parcial">[■] BLOQUEIO 50%</span></div>
        <div id="parry-streak">Streak: ${parryStreak}</div>
      </div>`;
    overlay.querySelector("#parry-bar")?.addEventListener("pointerdown", onPointer);
  }

  function rotuloResultado(r: ResultadoParry): string {
    return r === "PERFEITO" ? "PARRY PERFEITO!" : r === "PARCIAL" ? "BLOQUEIO PARCIAL!" : "FALHOU!";
  }

  function registrar(r: ResultadoParry) {
    if (aguardando || encerrado) return;
    aguardando = true;
    cancelAnimationFrame(animFrameId);
    resultados.push(r);

    if (r === "PERFEITO") { parryStreak++; playSfx("parryPerfeito"); }
    else if (r === "PARCIAL") playSfx("parryParcial");
    else if (r === "FALHA") parryStreak = 0; // PARCIAL mantém o streak

    const cursor = overlay.querySelector<HTMLElement>("#parry-cursor");
    if (cursor) cursor.style.backgroundColor = COR_RESULTADO[r];
    const label = overlay.querySelector<HTMLElement>("#parry-label");
    if (label) { label.textContent = rotuloResultado(r); label.style.color = COR_RESULTADO[r]; }
    const pips = overlay.querySelector("#parry-batidas");
    if (pips) pips.outerHTML = pipsHTML();

    if (resultados.length < batidas) {
      // Próxima batida do combo na mesma barra
      agendar(iniciarBatida, TRANSICAO_ENTRE_ATAQUES_MS + 150);
      return;
    }

    // Fim do atacante: resumo rápido do combo
    if (batidas > 1 && label) {
      const todosPerfeitos = resultados.every(x => x === "PERFEITO");
      label.textContent = todosPerfeitos ? "COMBO QUEBRADO! POSTURA ROMPIDA!" : `${resultados.filter(x => x !== "FALHA").length}/${batidas} DEFENDIDOS`;
      label.style.color = todosPerfeitos ? COR_RESULTADO.PERFEITO : "#ffffff";
    }
    agendar(() => { limpar(); onResult([...resultados]); }, 450);
  }

  function avaliar(): ResultadoParry {
    if (position >= inicioPerfeito && position <= fimPerfeito) return "PERFEITO";
    if (position >= inicioZona && position <= fimZona) return "PARCIAL";
    return "FALHA";
  }

  function atualizarEclipse() {
    const dist = position > fimZona ? position - fimZona : position < inicioZona ? inicioZona - position : 0;
    const visivel = dist <= DISTANCIA_ECLIPSE;
    const opac = visivel ? "1" : "0";
    const w = overlay.querySelector<HTMLElement>("#parry-window");
    const p = overlay.querySelector<HTMLElement>("#parry-perfect");
    if (w && w.style.opacity !== opac) w.style.opacity = visivel ? "0.85" : "0";
    if (p && p.style.opacity !== opac) p.style.opacity = opac;
  }

  function animate(t: number) {
    if (encerrado || aguardando) return;
    const dt = ultimoTempo ? Math.min(50, t - ultimoTempo) : 16.67;
    ultimoTempo = t;
    position += (invertido ? -1 : 1) * speed * (dt / 16.67);
    const cursor = overlay.querySelector<HTMLElement>("#parry-cursor");
    if (cursor) cursor.style.left = `${Math.max(0, Math.min(100, position))}%`;
    if (invertido) atualizarEclipse();

    if (invertido ? position <= 0 : position >= 100) {
      registrar("FALHA"); // passou do fim sem apertar
      return;
    }
    animFrameId = requestAnimationFrame(animate);
  }

  function iniciarBatida() {
    if (encerrado) return;
    position = invertido ? 100 : 0;
    ultimoTempo = 0;
    sortearZona();
    montarBarra();
    if (config.pesado) tremerOverlay(overlay);
    aguardando = false;
    animFrameId = requestAnimationFrame(animate);
  }

  function onKeyDown(e: KeyboardEvent) {
    // Captura: impede que Espaço/Enter cheguem aos atalhos globais do Controller
    if (e.code === "Space" || e.key === " " || e.key === "Enter") {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) registrar(avaliar());
    }
  }

  function onPointer(e: Event) {
    e.preventDefault();
    registrar(avaliar());
  }

  window.addEventListener("keydown", onKeyDown, true);
  agendar(iniciarBatida, atrasoDeEntrada(novo));
}

export function resetParryStreak() {
  parryStreak = 0;
}
