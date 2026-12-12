// defenseMinigames.ts — Defesa Ativa 3.0: os 3 minigames defensivos retrô
//
//   [ÁREA ❖]              → Micro-Arena de Esquiva (WASD / Setas): desvie de ▼ ● ┼ com o avatar ♦
//   [MALDIÇÃO ⌘]/[AGARRÃO ⌘] → Quebra de Selo: digite a sequência W A S D Q E antes do tempo acabar
//   [RAJADA ◎]            → Mira Reflexa: clique em cada [ ◎ ] quando o anel fechar no dourado
//
// Todos rodam dentro do mesmo overlay da barra de Parry (#parry-overlay), são anunciados 1 turno antes
// pela tag de intenção e limpam todos os listeners/timers/rAF ao terminar.

import { playSfx } from "./music.js";
import type { PadraoArenaEsquiva } from "./bossMechanics.js";
import {
  abrirOverlayDefesa, atrasoDeEntrada, cabecalhoDefesa, tremerOverlay, COR_RESULTADO, multJanelaDourada, rupturaAtual, multVelocidadeDefesa,
  type ResultadoParry,
} from "./parry.js";

export type TipoMinigame = "ESQUIVA" | "SELO" | "MIRA";

export interface MinigameConfig {
  rotulo?: string;
  /** Destreza do jogador (Esquiva: avatar mais ágil). */
  destreza: number;
  /** Inteligência do jogador (Selo: INT >= 18 ganha +0.4s). */
  inteligencia: number;
  /** Buff Velocidade ativo (Esquiva: avatar mais ágil). */
  velocidade: boolean;
  /** Intensidade: 0 = comum, 1 = Elite, 2 = Chefe. Aumenta projéteis / runas / miras. */
  nivel: 0 | 1 | 2;
  /** Texto do selo: "MALDIÇÃO" ou "AGARRÃO". */
  variante?: string;
  pesado?: boolean;
  /** Multiplicador climático sobre a agilidade do avatar na Micro-Arena (ex.: Geada Nv.3 = 0.95). */
  multVelocidadeAvatar?: number;
  /** Padrão temático da Micro-Arena nos Soberanos (RUINA, AVALANCHE, VULCAO, VAZIO). */
  padraoArena?: PadraoArenaEsquiva;
  /** Quantidade exata de miras/runas (ataques assinatura de Soberanos). */
  qtdAlvosFixo?: number;
  /** Multiplicador de velocidade da Mira Reflexa (ex.: Fagulhas Teleguiadas = 1.2). */
  velMiraMult?: number;
}

export interface ResultadoMinigame {
  /** Resultado geral (estatísticas e efeitos). */
  resultado: ResultadoParry;
  /** Resultado de cada parte do ataque (cada mira, ou 1 parte nos demais). O dano é a média das partes. */
  partes: ResultadoParry[];
  /** Resumo curto para o log (ex.: "1 colisão", "4/5 runas", "3/4 miras"). */
  detalhe: string;
}

/** Ampliação visual das caixas (mesmo valor do transform em .mg-arena no style.css). */
const ESCALA_MG = 1.6;

const NOME_MINIGAME: Record<TipoMinigame, string> = {
  ESQUIVA: "ESQUIVA ❖",
  SELO: "QUEBRA DE SELO ⌘",
  MIRA: "MIRA REFLEXA ◎",
};

/** Controle de ciclo de vida: tudo que for registrado aqui é desfeito em `limpar()`. */
class Ciclo {
  private timers: number[] = [];
  private frames: number[] = [];
  private desfazer: (() => void)[] = [];
  encerrado = false;

  timeout(fn: () => void, ms: number) {
    this.timers.push(window.setTimeout(() => { if (!this.encerrado) fn(); }, ms));
  }
  frame(fn: FrameRequestCallback) {
    const id = requestAnimationFrame((t) => { if (!this.encerrado) fn(t); });
    this.frames.push(id);
    if (this.frames.length > 8) this.frames.splice(0, this.frames.length - 8);
  }
  ouvir<K extends keyof WindowEventMap>(tipo: K, fn: (e: WindowEventMap[K]) => void) {
    window.addEventListener(tipo, fn, true);
    this.desfazer.push(() => window.removeEventListener(tipo, fn, true));
  }
  ouvirEl(el: Element, tipo: string, fn: (e: Event) => void) {
    el.addEventListener(tipo, fn);
    this.desfazer.push(() => el.removeEventListener(tipo, fn));
  }
  limpar() {
    this.encerrado = true;
    this.timers.forEach(t => clearTimeout(t));
    this.frames.forEach(f => cancelAnimationFrame(f));
    this.desfazer.forEach(fn => fn());
    this.timers = []; this.frames = []; this.desfazer = [];
  }
}

function geral(partes: ResultadoParry[]): ResultadoParry {
  if (partes.every(p => p === "PERFEITO")) return "PERFEITO";
  if (partes.every(p => p === "FALHA")) return "FALHA";
  return "PARCIAL";
}

function rotuloResultado(r: ResultadoParry): string {
  return r === "PERFEITO" ? "DEFESA PERFEITA!" : r === "PARCIAL" ? "DEFESA PARCIAL!" : "FALHOU!";
}

/**
 * Executa o minigame defensivo de um atacante. O overlay não é removido ao fim:
 * quem controla a fila chama `fecharOverlayDefesa()`.
 */
export function iniciarMinigameDefesa(tipo: TipoMinigame, config: MinigameConfig, onFim: (r: ResultadoMinigame) => void): void {
  const { overlay, novo } = abrirOverlayDefesa();
  if (novo) playSfx("parry");
  const ciclo = new Ciclo();

  // Bloqueia atalhos globais (números, Espaço, WASD) enquanto o minigame estiver aberto.
  // stopPropagation (e não stopImmediatePropagation) na captura do window: o evento não chega ao
  // documento nem ao window.onkeydown do Controller, mas os controles do próprio minigame
  // (também registrados na captura do window) continuam recebendo a tecla.
  const TECLAS_BLOQUEADAS = new Set(["Space", "Enter", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "Escape"]);
  ciclo.ouvir("keydown", (e) => {
    if (TECLAS_BLOQUEADAS.has(e.code) || /^Digit\d$/.test(e.code)) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  if (!novo) {
    overlay.innerHTML = `<div id="parry-container">${cabecalhoDefesa(config.rotulo)}<div id="parry-label" class="defesa-proximo">${NOME_MINIGAME[tipo]}</div></div>`;
  }

  const finalizar = (r: ResultadoMinigame) => {
    if (r.resultado === "PERFEITO") playSfx("parryPerfeito");
    else if (r.resultado === "PARCIAL") playSfx("parryParcial");
    const label = overlay.querySelector<HTMLElement>("#parry-label");
    if (label) {
      label.textContent = `${rotuloResultado(r.resultado)} ${r.detalhe}`;
      label.style.color = COR_RESULTADO[r.resultado];
    }
    // Para tudo imediatamente (input e animação) e entrega o resultado após o flash
    const entregar = () => { ciclo.limpar(); onFim(r); };
    ciclo.limpar();
    window.setTimeout(entregar, 450);
  };

  ciclo.timeout(() => {
    if (tipo === "ESQUIVA") jogarEsquiva(overlay, ciclo, config, finalizar);
    else if (tipo === "SELO") jogarSelo(overlay, ciclo, config, finalizar);
    else jogarMira(overlay, ciclo, config, finalizar);
    if (config.pesado) tremerOverlay(overlay);
  }, atrasoDeEntrada(novo));
}

// =================================================================
// 1. MICRO-ARENA DE ESQUIVA — [ÁREA ❖]
// =================================================================

const ARENA_L = 220;
const ARENA_A = 150;
const RAIO_AVATAR = 4;
const RAIO_COLISAO = 8;

interface Projetil { x: number; y: number; vx: number; vy: number; el: HTMLElement; }

function jogarEsquiva(overlay: HTMLElement, ciclo: Ciclo, cfg: MinigameConfig, fim: (r: ResultadoMinigame) => void) {
  const duracao = 3500 + Math.random() * 500;
  const padrao: PadraoArenaEsquiva = cfg.padraoArena ?? "PADRAO";
  const intervaloSpawn = (cfg.nivel === 2 ? 185 : cfg.nivel === 1 ? 230 : 280) / multVelocidadeDefesa;
  // Agilidade: base 95 px/s, DEX dá até +30, Velocidade +20%, ajustado pelo clima (Geada Nv.3 = -5%)
  const velAvatar = (95 + Math.min(30, cfg.destreza * 1.5)) * (cfg.velocidade ? 1.2 : 1) * (cfg.multVelocidadeAvatar ?? 1);
  const dicaVento = padrao === "AVALANCHE" ? ` · <span style="color:#4fc3f7;">vento glacial lateral!</span>` : "";

  overlay.innerHTML = `
    <div id="parry-container">
      ${cabecalhoDefesa(cfg.rotulo)}
      <div id="parry-label" class="mg-instrucao">ESQUIVA ❖ — mova com <kbd>WASD</kbd> / <kbd>Setas</kbd>${dicaVento}</div>
      <div class="mg-moldura" style="width:${(ARENA_L + 4) * ESCALA_MG}px; height:${(ARENA_A + 4) * ESCALA_MG}px;">
        <div class="mg-arena" id="mg-arena" style="width:${ARENA_L}px; height:${ARENA_A}px;">
          <span class="mg-avatar" id="mg-avatar">♦</span>
        </div>
      </div>
      <div class="mg-tempo"><div id="mg-tempo-barra"></div></div>
      <div id="parry-legend"><span class="perfeito">0 colisões = PERFEITO</span> <span class="parcial">1 = PARCIAL</span> <span style="color:#ff6b6b;">2+ = FALHA</span></div>
    </div>`;

  const arena = overlay.querySelector<HTMLElement>("#mg-arena")!;
  const avatar = overlay.querySelector<HTMLElement>("#mg-avatar")!;
  const barraTempo = overlay.querySelector<HTMLElement>("#mg-tempo-barra")!;

  const teclas = new Set<string>();
  const MAPA: Record<string, string> = { KeyW: "c", ArrowUp: "c", KeyS: "b", ArrowDown: "b", KeyA: "e", ArrowLeft: "e", KeyD: "d", ArrowRight: "d" };
  ciclo.ouvir("keydown", (e) => { const d = MAPA[e.code]; if (d) { teclas.add(d); e.preventDefault(); } });
  ciclo.ouvir("keyup", (e) => { const d = MAPA[e.code]; if (d) teclas.delete(d); });
  ciclo.ouvir("blur", () => teclas.clear());

  let ax = ARENA_L / 2, ay = ARENA_A - 18;
  let colisoes = 0;
  let invulAte = 0;
  let inicio = 0, ultimo = 0, proximoSpawn = 300;
  const projeteis: Projetil[] = [];

  function spawn() {
    const r = Math.random();
    const el = document.createElement("span");
    el.className = "mg-proj";
    let p: Projetil;
    if (padrao === "RUINA") {
      // Blocos pesados desabando da abóbada + estilhaços diagonais
      if (r < 0.65) {
        el.textContent = "■";
        el.style.color = "#ced4da";
        p = { x: 10 + Math.random() * (ARENA_L - 20), y: -8, vx: 0, vy: 95 + Math.random() * 50, el };
      } else {
        el.textContent = "▼";
        p = { x: 10 + Math.random() * (ARENA_L - 20), y: -8, vx: (Math.random() - 0.5) * 45, vy: 80 + Math.random() * 40, el };
      }
    } else if (padrao === "AVALANCHE") {
      // Estalactites de gelo inclinadas pelo vento
      el.textContent = r < 0.8 ? "▼" : "❄";
      el.style.color = "#74c0fc";
      p = { x: 6 + Math.random() * (ARENA_L - 12), y: -8, vx: 18 + Math.random() * 20, vy: 90 + Math.random() * 45, el };
    } else if (padrao === "VULCAO") {
      // Brasas caindo do topo + colunas/gêiseres de lava subindo do chão!
      if (r < 0.5) {
        el.textContent = "▲";
        el.style.color = "#ff6b35";
        p = { x: 10 + Math.random() * (ARENA_L - 20), y: ARENA_A + 8, vx: 0, vy: -(85 + Math.random() * 45), el };
      } else {
        el.textContent = "●";
        el.style.color = "#ffa94d";
        p = { x: 8 + Math.random() * (ARENA_L - 16), y: -8, vx: (Math.random() - 0.5) * 40, vy: 75 + Math.random() * 35, el };
      }
    } else if (padrao === "VAZIO") {
      // Lâminas sombrias cruzando horizontal e verticalmente
      el.style.color = "#da77f2";
      if (r < 0.55) {
        el.textContent = "┼";
        const daEsquerda = Math.random() < 0.5;
        p = { x: daEsquerda ? -8 : ARENA_L + 8, y: 12 + Math.random() * (ARENA_A - 24), vx: (daEsquerda ? 1 : -1) * (100 + Math.random() * 45), vy: 0, el };
      } else {
        el.textContent = "│";
        p = { x: 12 + Math.random() * (ARENA_L - 24), y: -8, vx: 0, vy: 95 + Math.random() * 45, el };
      }
    } else if (r < 0.45) {
      el.textContent = "▼";
      p = { x: 8 + Math.random() * (ARENA_L - 16), y: -8, vx: 0, vy: 85 + Math.random() * 45, el };
    } else if (r < 0.75) {
      el.textContent = "●";
      const x = Math.random() * ARENA_L;
      p = { x, y: -8, vx: (x < ARENA_L / 2 ? 1 : -1) * (25 + Math.random() * 35), vy: 70 + Math.random() * 30, el };
    } else {
      el.textContent = "┼";
      const daEsquerda = Math.random() < 0.5;
      p = { x: daEsquerda ? -8 : ARENA_L + 8, y: 16 + Math.random() * (ARENA_A - 32), vx: (daEsquerda ? 1 : -1) * (95 + Math.random() * 40), vy: 0, el };
    }
    arena.appendChild(el);
    projeteis.push(p);
  }

  function desenhar(el: HTMLElement, x: number, y: number) {
    el.style.transform = `translate(${x - 5}px, ${y - 7}px)`;
  }

  function quadro(t: number) {
    if (!inicio) { inicio = t; ultimo = t; }
    const dt = Math.min(50, t - ultimo) / 1000;
    ultimo = t;
    const decorrido = t - inicio;

    // Movimento do avatar
    let dx = 0, dy = 0;
    if (teclas.has("e")) dx -= 1;
    if (teclas.has("d")) dx += 1;
    if (teclas.has("c")) dy -= 1;
    if (teclas.has("b")) dy += 1;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    // Avalanche do Dragão de Gelo: vento lateral empurra suavemente o avatar
    const ventoX = padrao === "AVALANCHE" ? Math.sin(decorrido / 550) * 26 : 0;
    ax = Math.max(RAIO_AVATAR + 2, Math.min(ARENA_L - RAIO_AVATAR - 2, ax + (dx * velAvatar + ventoX) * dt));
    ay = Math.max(RAIO_AVATAR + 2, Math.min(ARENA_A - RAIO_AVATAR - 2, ay + dy * velAvatar * dt));
    desenhar(avatar, ax, ay);

    // Projéteis
    if (decorrido >= proximoSpawn && decorrido < duracao - 400) {
      spawn();
      proximoSpawn = decorrido + intervaloSpawn * (0.7 + Math.random() * 0.6);
    }
    for (let i = projeteis.length - 1; i >= 0; i--) {
      const p = projeteis[i]!;
      p.x += p.vx * dt * multVelocidadeDefesa; p.y += p.vy * dt * multVelocidadeDefesa;
      if (p.y > ARENA_A + 12 || p.y < -14 || p.x < -14 || p.x > ARENA_L + 14) {
        p.el.remove(); projeteis.splice(i, 1); continue;
      }
      desenhar(p.el, p.x, p.y);
      if (t >= invulAte && Math.hypot(p.x - ax, p.y - ay) < RAIO_COLISAO) {
        colisoes++;
        invulAte = t + 650;
        p.el.remove(); projeteis.splice(i, 1);
        avatar.classList.add("atingido");
        ciclo.timeout(() => avatar.classList.remove("atingido"), 650);
        playSfx("hover");
      }
    }

    barraTempo.style.width = `${Math.max(0, 100 - (decorrido / duracao) * 100)}%`;

    if (decorrido >= duracao) {
      const resultado: ResultadoParry = colisoes === 0 ? "PERFEITO" : colisoes === 1 ? "PARCIAL" : "FALHA";
      fim({ resultado, partes: [resultado], detalhe: `(${colisoes} ${colisoes === 1 ? "colisão" : "colisões"})` });
      return;
    }
    ciclo.frame(quadro);
  }

  desenhar(avatar, ax, ay);
  // Meio segundo para o jogador ver a arena antes da chuva começar
  ciclo.timeout(() => ciclo.frame(quadro), 500);
}

// =================================================================
// 2. QUEBRA DE SELO — [MALDIÇÃO ⌘] / [AGARRÃO ⌘]
// =================================================================

const RUNAS = ["W", "A", "S", "D", "Q", "E"] as const;

function jogarSelo(overlay: HTMLElement, ciclo: Ciclo, cfg: MinigameConfig, fim: (r: ResultadoMinigame) => void) {
  const qtd = cfg.qtdAlvosFixo ?? (cfg.nivel === 2 ? 6 : cfg.nivel === 1 ? 5 : 4);
  const tempoBase = 2400 + Math.random() * 800;
  const tempo = (tempoBase + (cfg.inteligencia >= 18 ? 400 : 0)) / multVelocidadeDefesa;
  const sequencia: string[] = [];
  for (let i = 0; i < qtd; i++) {
    let r: string;
    do { r = RUNAS[Math.floor(Math.random() * RUNAS.length)]!; } while (r === sequencia[i - 1]);
    sequencia.push(r);
  }
  const variante = cfg.variante ?? "MALDIÇÃO";

  overlay.innerHTML = `
    <div id="parry-container">
      ${cabecalhoDefesa(cfg.rotulo)}
      <div id="parry-label" class="mg-instrucao">QUEBRE O SELO ⌘ — digite a sequência</div>
      <div class="mg-selo" id="mg-selo">${sequencia.map((r, i) => `<span class="mg-runa ${i === 0 ? "atual" : ""}" data-i="${i}">${r}</span>`).join("")}</div>
      <div class="mg-tempo"><div id="mg-tempo-barra"></div></div>
      <div class="mg-teclado" id="mg-teclado">${RUNAS.map(r => `<button class="mg-tecla" data-r="${r}">${r}</button>`).join("")}</div>
      <div id="parry-legend"><span class="perfeito">completo = ${variante} quebrada</span> <span class="parcial">50%+ = PARCIAL</span> <span style="color:#ff6b6b;">2 erros / tempo = FALHA</span>${cfg.inteligencia >= 18 ? ` <span style="color:#74c0fc;">INT +0.4s</span>` : ""}</div>
    </div>`;

  const runasEl = [...overlay.querySelectorAll<HTMLElement>(".mg-runa")];
  const barraTempo = overlay.querySelector<HTMLElement>("#mg-tempo-barra")!;
  const label = overlay.querySelector<HTMLElement>("#parry-label")!;
  let idx = 0, erros = 0, inicio = 0;
  let acabou = false;

  function encerrar(resultado: ResultadoParry) {
    if (acabou) return;
    acabou = true;
    fim({ resultado, partes: [resultado], detalhe: `(${idx}/${qtd} runas)` });
  }

  function entrada(letra: string) {
    if (acabou) return;
    const esperado = sequencia[idx];
    const el = runasEl[idx];
    if (letra === esperado) {
      el?.classList.remove("atual", "erro");
      el?.classList.add("ok");
      idx++;
      runasEl[idx]?.classList.add("atual");
      if (idx >= qtd) encerrar("PERFEITO");
    } else {
      erros++;
      el?.classList.add("erro");
      ciclo.timeout(() => el?.classList.remove("erro"), 180);
      label.textContent = `ERRO ${erros}/2 — o selo resiste!`;
      label.style.color = "#ff6b6b";
      if (erros >= 2) encerrar("FALHA");
    }
  }

  ciclo.ouvir("keydown", (e) => {
    if (e.repeat) return;
    const m = /^Key([WASDQE])$/.exec(e.code);
    if (m) entrada(m[1]!);
  });
  const teclado = overlay.querySelector("#mg-teclado")!;
  ciclo.ouvirEl(teclado, "pointerdown", (e) => {
    const alvo = (e.target as HTMLElement).closest<HTMLElement>(".mg-tecla");
    if (alvo?.dataset.r) { e.preventDefault(); entrada(alvo.dataset.r); }
  });

  function quadro(t: number) {
    if (acabou) return;
    if (!inicio) inicio = t;
    const decorrido = t - inicio;
    barraTempo.style.width = `${Math.max(0, 100 - (decorrido / tempo) * 100)}%`;
    if (decorrido >= tempo) {
      encerrar(idx / qtd >= 0.5 ? "PARCIAL" : "FALHA");
      return;
    }
    ciclo.frame(quadro);
  }
  ciclo.frame(quadro);
}

// =================================================================
// 3. MIRA REFLEXA — [RAJADA ◎]
// =================================================================

const MIRA_L = 280;
const MIRA_A = 170;
const ANEL_MAX = 70;
const ANEL_MIN = 24; // o anel fecha no tamanho do alvo
const RAIO_CLIQUE = 22; // raio clicável (coordenadas lógicas; ~35px na tela)
const MARGEM_MIRA = 30;
const DIST_MIN_MIRAS = 56; // miras vivas não nascem coladas umas nas outras
const JANELA_DOURADA = 0.62; // fração da vida da mira a partir da qual o anel está no dourado
/** Início da janela dourada, ampliada para trás pelo marco Intocável. */
const inicioJanelaDourada = () => Math.max(0.3, 1 - (1 - JANELA_DOURADA) * multJanelaDourada);
const TOLERANCIA_TARDIA = 0.30;
const AVISO_MOUSE_MS = 1400; // aviso "use o mouse" antes da primeira mira

interface Mira { x: number; y: number; nasce: number; vida: number; el: HTMLElement; anel: HTMLElement; resultado: ResultadoParry | null; }

function jogarMira(overlay: HTMLElement, ciclo: Ciclo, cfg: MinigameConfig, fim: (r: ResultadoMinigame) => void) {
  const qtd = cfg.qtdAlvosFixo ?? (cfg.nivel === 2 ? 5 + Math.floor(Math.random() * 2) : cfg.nivel === 1 ? 4 : 3);
  const multVel = (cfg.velMiraMult ?? 1) * multVelocidadeDefesa;
  const total = (3400 + Math.random() * 800) / multVel;
  const intervalo = total / qtd;
  const vida = Math.min(1900, Math.max(1250, intervalo * 1.9)) / Math.sqrt(multVel);

  overlay.innerHTML = `
    <div id="parry-container">
      ${cabecalhoDefesa(cfg.rotulo)}
      <div id="parry-label" class="mg-instrucao">🖱 MIRA REFLEXA — clique com o MOUSE no anel dourado</div>
      <div class="mg-moldura" style="width:${(MIRA_L + 4) * ESCALA_MG}px; height:${(MIRA_A + 4) * ESCALA_MG}px;">
        <div class="mg-arena mg-mira-area" id="mg-mira" style="width:${MIRA_L}px; height:${MIRA_A}px;"><div class="mg-mira-aviso" id="mg-mira-aviso">🖱<br>PEGUE O MOUSE!</div></div>
      </div>
      <div class="mg-pips" id="mg-pips">${Array.from({ length: qtd }, () => `<span>□</span>`).join(" ")}</div>
      <div id="parry-legend"><span class="perfeito">anel dourado = ${Math.round(rupturaAtual * 100)}%</span> <span class="parcial">cedo/tarde = 50%</span> <span style="color:#ff6b6b;">expirou = 100%</span></div>
    </div>`;

  const area = overlay.querySelector<HTMLElement>("#mg-mira")!;
  const pipsEl = overlay.querySelector<HTMLElement>("#mg-pips")!;
  const miras: Mira[] = [];
  let criadas = 0, inicio = 0;

  function atualizarPips() {
    pipsEl.innerHTML = Array.from({ length: qtd }, (_, i) => {
      const r = miras[i]?.resultado;
      return `<span style="color:${r ? COR_RESULTADO[r] : "#555"};">${r ? "■" : "□"}</span>`;
    }).join(" ");
  }

  function resolver(m: Mira, r: ResultadoParry) {
    if (m.resultado) return;
    m.resultado = r;
    m.el.classList.add(r === "PERFEITO" ? "ok" : r === "PARCIAL" ? "meio" : "erro");
    m.anel.style.display = "none";
    ciclo.timeout(() => m.el.remove(), 260);
    atualizarPips();
    if (miras.length === qtd && miras.every(x => x.resultado)) {
      const partes = miras.map(x => x.resultado!);
      const acertos = partes.filter(p => p === "PERFEITO").length;
      fim({ resultado: geral(partes), partes, detalhe: `(${acertos}/${qtd} no anel)` });
    }
  }

  function criar(t: number) {
    const el = document.createElement("div");
    el.className = "mg-alvo";
    el.innerHTML = `<span class="mg-anel"></span><span class="mg-mira-corpo">◎</span>`;
    // Sorteia uma posição longe das miras ainda vivas
    let x = 0, y = 0;
    for (let tentativa = 0; tentativa < 12; tentativa++) {
      x = MARGEM_MIRA + Math.random() * (MIRA_L - 2 * MARGEM_MIRA);
      y = MARGEM_MIRA + Math.random() * (MIRA_A - 2 * MARGEM_MIRA);
      if (miras.every(o => o.resultado || Math.hypot(o.x - x, o.y - y) >= DIST_MIN_MIRAS)) break;
    }
    const m: Mira = {
      x, y,
      nasce: t, vida, el, anel: el.querySelector<HTMLElement>(".mg-anel")!, resultado: null,
    };
    el.style.left = `${m.x}px`;
    el.style.top = `${m.y}px`;
    area.appendChild(el);
    miras.push(m);
    criadas++;
  }

  ciclo.ouvirEl(area, "pointerdown", (e) => {
    e.preventDefault();
    const pe = e as PointerEvent;
    // A área é ampliada 1.6x via transform e tem borda de 2px (coordenadas lógicas 260x160)
    const rect = area.getBoundingClientRect();
    const px = (pe.clientX - rect.left) / ESCALA_MG - 2;
    const py = (pe.clientY - rect.top) / ESCALA_MG - 2;
    // Mira viva mais próxima do clique
    const agora = performance.now();
    const alvo = miras
      .filter(m => !m.resultado)
      .map(m => ({ m, d: Math.hypot(m.x - px, m.y - py) }))
      .filter(x => x.d <= RAIO_CLIQUE)
      .sort((a, b) => a.d - b.d)[0]?.m;
    if (!alvo) return;
    const fase = (agora - alvo.nasce) / alvo.vida;
    resolver(alvo, fase >= inicioJanelaDourada() && fase <= 1 ? "PERFEITO" : "PARCIAL");
  });

  const aviso = overlay.querySelector<HTMLElement>("#mg-mira-aviso");
  function quadro(t: number) {
    if (!inicio) inicio = t;
    // Primeiros instantes: só o aviso para o jogador levar a mão ao mouse
    if (t - inicio < AVISO_MOUSE_MS) { ciclo.frame(quadro); return; }
    if (aviso) aviso.remove();
    const decorrido = t - inicio - AVISO_MOUSE_MS;
    while (criadas < qtd && decorrido >= criadas * intervalo) criar(t);
    for (const m of miras) {
      if (m.resultado) continue;
      const fase = (t - m.nasce) / m.vida;
      if (fase > 1 + TOLERANCIA_TARDIA) { resolver(m, "FALHA"); continue; }
      const tam = ANEL_MAX - (ANEL_MAX - ANEL_MIN) * Math.min(1, fase);
      m.anel.style.width = m.anel.style.height = `${tam}px`;
      m.anel.classList.toggle("dourado", fase >= inicioJanelaDourada() && fase <= 1);
    }
    if (ciclo.encerrado) return;
    ciclo.frame(quadro);
  }
  ciclo.frame(quadro);
}
