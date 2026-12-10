// climate.ts — Fase 4.2: Climas Exclusivos das 3 Expedições Avançadas
//
//   • Masmorra Antiga (ancient_dungeon)  → 100% Neutra (Andares 1–10)
//   • Montanha de Gelo (frost_mountain)  → [GEADA Nv.0..3]: -6% janela de Parry por nível (-5% vel. avatar e regen EP no Nv.3)
//   • Reino das Chamas (flame_kingdom)   → [CALOR ABRASADOR]: Queimando +50% (ambos os lados) e Curas em combate -20%
//   • Reino das Trevas (shadow_realm)    → [BREU ABISSAL]: Intenções [??? BREU] no 1ºT / pós-Sombra e 3ª porta em penumbra

import type { mainCharacter } from "./mainCharacter.js";
import type { enemy } from "./enemies.js";
import type { ExpeditionId } from "./expeditions.js";
import { pushCombatLog } from "./combatLog.js";

export type NivelGeada = 0 | 1 | 2 | 3;

interface EstadoClima {
  expedicaoId: ExpeditionId;
  geada: NivelGeada;
  salasSemCalor: number;
  inimigosNoBreu: WeakSet<enemy>;
}

let estadoClima: EstadoClima = {
  expedicaoId: "ancient_dungeon",
  geada: 0,
  salasSemCalor: 0,
  inimigosNoBreu: new WeakSet<enemy>(),
};

/** Inicializa/reseta o estado climático ao começar uma expedição. */
export function iniciarClimaExpedicao(expedicaoId: ExpeditionId): void {
  estadoClima = {
    expedicaoId,
    geada: 0,
    salasSemCalor: 0,
    inimigosNoBreu: new WeakSet<enemy>(),
  };
}

export function getExpedicaoClimaAtual(): ExpeditionId {
  return estadoClima.expedicaoId;
}

export function getNivelGeada(): NivelGeada {
  return estadoClima.expedicaoId === "frost_mountain" ? estadoClima.geada : 0;
}

export function getSalasSemCalor(): number {
  return estadoClima.expedicaoId === "frost_mountain" ? estadoClima.salasSemCalor : 0;
}

// =====================================================================
// 1. MONTANHA DE GELO — [GEADA Nv.0..3]
// =====================================================================

export function temImunidadeParryFrio(jogador: mainCharacter): boolean {
  return jogador.equippedAccessories.some((a) => a.name === "Amuleto do Frio");
}

export function temMantoDeYeti(jogador: mainCharacter): boolean {
  return jogador.equippedArmor?.name === "Manto de Pele de Yeti";
}

export function tetoGeada(jogador: mainCharacter): 1 | 3 {
  return temMantoDeYeti(jogador) ? 1 : 3;
}

/** Ajuste na janela de Parry causado pela Geada (0, -6, -12 ou -18). */
export function penalidadeJanelaParryClima(jogador: mainCharacter): number {
  if (estadoClima.expedicaoId !== "frost_mountain") return 0;
  if (temImunidadeParryFrio(jogador)) return 0;
  const nivelEfetivo = Math.min(estadoClima.geada, tetoGeada(jogador));
  return -(nivelEfetivo * 6);
}

/** No Nv.3 de Geada (sem Amuleto do Frio), a agilidade na Micro-Arena cai 5%. */
export function multiplicadorVelocidadeAvatarClima(jogador: mainCharacter): number {
  if (estadoClima.expedicaoId !== "frost_mountain") return 1.0;
  if (temImunidadeParryFrio(jogador)) return 1.0;
  const nivelEfetivo = Math.min(estadoClima.geada, tetoGeada(jogador));
  return nivelEfetivo >= 3 ? 0.95 : 1.0;
}

/** No Nv.3 de Geada, o fôlego de Energia recuperado ao fim da sala cai 5%. */
export function multiplicadorRegenEnergiaSalaClima(jogador: mainCharacter): number {
  if (estadoClima.expedicaoId !== "frost_mountain") return 1.0;
  const nivelEfetivo = Math.min(estadoClima.geada, tetoGeada(jogador));
  return nivelEfetivo >= 3 ? 0.95 : 1.0;
}

/** Sobe o nível de Geada respeitando o teto (Manto de Pele de Yeti limita a Nv.1). */
export function elevarGeada(qtd: number, jogador: mainCharacter, motivo: string, logNoCombate: boolean = true): boolean {
  if (estadoClima.expedicaoId !== "frost_mountain" || qtd <= 0) return false;
  const teto = tetoGeada(jogador);
  const anterior = estadoClima.geada;
  const novo = Math.min(teto, anterior + qtd) as NivelGeada;
  estadoClima.geada = novo;

  if (novo > anterior) {
    if (logNoCombate) {
      const notaAmuleto = temImunidadeParryFrio(jogador) ? " (Amuleto do Frio protege seu Parry)" : ` (Janela de Parry -${novo * 6}%)`;
      pushCombatLog(`! ❄️ [GEADA Nv.${novo}/${teto}] O frio aumenta por ${motivo}${notaAmuleto}.`);
    }
    return true;
  }
  if (anterior >= teto && teto === 1 && logNoCombate) {
    pushCombatLog(`* 🧥 [Manto de Pele de Yeti] Sua pelagem conteve o avanço da Geada em Nv.1!`);
  }
  return false;
}

/** Reduz o nível de Geada ao usar habilidades/armas/itens de Fogo. */
export function aquecerGeada(qtd: number, motivo: string): boolean {
  if (estadoClima.expedicaoId !== "frost_mountain" || qtd <= 0 || estadoClima.geada <= 0) return false;
  const anterior = estadoClima.geada;
  const novo = Math.max(0, anterior - qtd) as NivelGeada;
  estadoClima.geada = novo;
  estadoClima.salasSemCalor = 0;
  pushCombatLog(`* 🔥 [Calor: ${motivo}] Geada reduzida de Nv.${anterior} para Nv.${novo}!`);
  return true;
}

/** Fogueiras zeram completamente a Geada acumulada. */
export function zerarGeadaFogueira(): boolean {
  if (estadoClima.expedicaoId !== "frost_mountain") return false;
  const tinhaGeada = estadoClima.geada > 0;
  estadoClima.geada = 0;
  estadoClima.salasSemCalor = 0;
  return tinhaGeada;
}

/**
 * Chamado ao entrar em uma sala da expedição.
 * Na Montanha de Gelo, a cada 2 salas sem fonte de calor a Geada sobe +1.
 */
export function registrarAvancoSalaClima(jogador: mainCharacter, ehFogueira: boolean): string | null {
  if (estadoClima.expedicaoId !== "frost_mountain") return null;

  const teto = tetoGeada(jogador);
  if (estadoClima.geada > teto) {
    estadoClima.geada = teto;
  }

  if (ehFogueira) {
    const limpou = zerarGeadaFogueira();
    return limpou ? "O calor da fogueira dissipou toda a Geada do seu corpo (Geada ➔ Nv.0)." : null;
  }

  estadoClima.salasSemCalor += 1;
  if (estadoClima.salasSemCalor >= 2) {
    estadoClima.salasSemCalor = 0;
    const subiu = elevarGeada(1, jogador, "avançar pelas geleiras sem calor", false);
    if (subiu) {
      return `❄️ A hipotermia avança: [GEADA Nv.${estadoClima.geada}/${teto}].`;
    }
  }
  return null;
}

// =====================================================================
// 2. REINO DAS CHAMAS — [CALOR ABRASADOR]
// =====================================================================

export function temArmaduraDeMagma(jogador: mainCharacter): boolean {
  return jogador.equippedArmor?.name === "Armadura de Magma";
}

/** Verifica se o jogador isolou o calor extremo no combate atual (Gelo ou Armadura de Magma). */
export function calorIsoladoEmCombate(jogador: mainCharacter): boolean {
  if (temArmaduraDeMagma(jogador)) return true;
  if (jogador.activeBuffs.some((b) => b.name === "Nevasca")) return true;
  const arma = jogador.equippedWeapon?.name ?? "";
  return arma === "Lâmina de Gelo Eterno" || arma === "Arco do Inverno";
}

/** Queimaduras em inimigos causam +50% de dano no Reino das Chamas. */
export function multiplicadorQueimaduraInimigoClima(): number {
  return estadoClima.expedicaoId === "flame_kingdom" ? 1.5 : 1.0;
}

/** Queimaduras no jogador causam +50% no Reino das Chamas (-30% se vestir Armadura de Magma). */
export function multiplicadorQueimaduraJogadorClima(jogador: mainCharacter): number {
  const multClima = estadoClima.expedicaoId === "flame_kingdom" ? 1.5 : 1.0;
  const multArmadura = temArmaduraDeMagma(jogador) ? 0.7 : 1.0;
  return multClima * multArmadura;
}

/** Curas diretas em combate sofrem -20% de evaporação no Reino das Chamas (100% fora de combate ou com calor isolado). */
export function multiplicadorCuraClima(jogador: mainCharacter, emCombate: boolean): number {
  if (!emCombate) return 1.0;
  if (estadoClima.expedicaoId !== "flame_kingdom") return 1.0;
  if (calorIsoladoEmCombate(jogador)) return 1.0;
  return 0.8;
}

// =====================================================================
// 3. REINO DAS TREVAS — [BREU ABISSAL]
// =====================================================================

/** INT >= 20 ou Véu das Sombras enxergam através do Breu em combate permanentemente. */
export function visaoNoBreuAtiva(jogador: mainCharacter): boolean {
  return jogador.intelligence >= 20 || jogador.equippedArmor?.name === "Véu das Sombras";
}

/** INT >= 18, SOR >= 18 ou Véu das Sombras revelam portas encobertas pela penumbra. */
export function visaoPortasPenumbraAtiva(jogador: mainCharacter): boolean {
  return jogador.intelligence >= 18 || jogador.luck >= 18 || jogador.equippedArmor?.name === "Véu das Sombras";
}

/** Envolve todos os inimigos recém-encontrados no Breu do 1º turno. */
export function prepararBreuCombate(inimigos: enemy[]): void {
  estadoClima.inimigosNoBreu = new WeakSet<enemy>();
  if (estadoClima.expedicaoId !== "shadow_realm") return;
  for (const ini of inimigos) {
    estadoClima.inimigosNoBreu.add(ini);
  }
}

/** Retorna se a intenção deste inimigo deve ser renderizada como [??? BREU]. */
export function intencaoOcultaNoBreu(ini: enemy, jogador: mainCharacter): boolean {
  if (estadoClima.expedicaoId !== "shadow_realm") return false;
  if (visaoNoBreuAtiva(jogador)) return false;
  return estadoClima.inimigosNoBreu.has(ini);
}

/** Dissipa imediatamente o Breu sobre um inimigo (Crítico, Queimando ou Parry Perfeito). */
export function iluminarInimigoNoBreu(ini: enemy, motivo: string, silencioso: boolean = false): boolean {
  if (estadoClima.expedicaoId !== "shadow_realm") return false;
  if (!estadoClima.inimigosNoBreu.has(ini)) return false;
  estadoClima.inimigosNoBreu.delete(ini);
  if (!silencioso && ini.life > 0) {
    pushCombatLog(`* 💡 [${motivo}] O Breu sobre ${ini.name} foi dissipado — intenção revelada!`);
  }
  return true;
}

/** Verifica se o golpe executado pelo inimigo é uma habilidade de Sombra que o re-envolve no Breu. */
export function golpeEhDeSombra(rotuloOuTipo: string): boolean {
  return /(TERROR|MALDIÇÃO|SOMBRA|ECLIPSE|BREU)/i.test(rotuloOuTipo);
}

/**
 * Ao encerrar o turno inimigo:
 * - Limpa o Breu inicial do 1º turno;
 * - Re-envolve no Breu inimigos que executaram habilidades de Sombra sem levar Parry Perfeito.
 */
export function atualizarBreuFimTurnoInimigo(inimigos: enemy[], reenvolverNoBreu: Set<enemy>): void {
  if (estadoClima.expedicaoId !== "shadow_realm") return;
  const novoSet = new WeakSet<enemy>();
  for (const ini of inimigos) {
    if (ini.life > 0 && reenvolverNoBreu.has(ini)) {
      novoSet.add(ini);
      pushCombatLog(`* 🌑 ${ini.name} mergulhou novamente no [??? BREU]!`);
    }
  }
  estadoClima.inimigosNoBreu = novoSet;
}

/** Ofusca parcialmente a pista de uma 3ª porta em encruzilhadas do Reino das Trevas. */
export function aplicarPenumbraNaPorta(textoOriginal: string): string {
  const limpo = textoOriginal.trim();
  // Evita ofuscar portais explícitos
  if (limpo.includes("Portal de Extração")) return textoOriginal;

  const pontoIdx = limpo.indexOf(".");
  if (pontoIdx > 18 && pontoIdx < limpo.length - 10) {
    return `${limpo.slice(0, pontoIdx + 1)} [Penumbra espessa encobre o restante além do limiar...]`;
  }
  const corte = Math.max(24, Math.floor(limpo.length * 0.48));
  const espaco = limpo.indexOf(" ", corte);
  const fim = espaco !== -1 ? espaco : corte;
  return `${limpo.slice(0, fim)}... [Penumbra espessa encobre o restante além do limiar]`;
}

// =====================================================================
// 4. HUD RETRÔ & DESCRIÇÕES REAIS DO DIÁRIO
// =====================================================================

/** Renderiza a linha única minimalista [CLIMA: ...] para as 3 expedições avançadas (vazio na Masmorra Antiga). */
export function renderBadgeClimaHTML(jogador: mainCharacter, emCombate: boolean): string {
  switch (estadoClima.expedicaoId) {
    case "ancient_dungeon":
      return "";

    case "frost_mountain": {
      const teto = tetoGeada(jogador);
      const nivel = Math.min(estadoClima.geada, teto);
      const imune = temImunidadeParryFrio(jogador);
      const pen = imune ? "Parry Protegido" : `Parry -${nivel * 6}%`;
      const extraNv3 = nivel >= 3 ? (imune ? " · Regen Sala -5% EP" : " · Esquiva/Regen -5%") : "";
      const dica = "Hipotermia: sobe +1 a cada 2 salas sem calor ou ao sofrer [CONGELAR] sem Parry Perfeito. Fogueiras zeram; Bola de Fogo, Fogo Líquido e Espada Incandescente reduzem -1.";
      return `<div class="climate-hud-badge frost" title="${dica}">[CLIMA: GEADA Nv.${nivel}/${teto} | ${pen}${extraNv3}]</div>`;
    }

    case "flame_kingdom": {
      const isolado = emCombate && calorIsoladoEmCombate(jogador);
      const statusCura = isolado ? "Calor Isolado: Cura 100%" : "Cura Combate -20%";
      const dica = "Calor Abrasador: Queimando causa +50% de dano em inimigos e em você. Curas em combate perdem 20% (anulado por Nevasca, Armadura de Magma, Lâmina de Gelo Eterno ou Arco do Inverno). Fogueiras curam 100%.";
      return `<div class="climate-hud-badge flame" title="${dica}">[CLIMA: CALOR ABRASADOR | Queima +50% | ${statusCura}]</div>`;
    }

    case "shadow_realm": {
      const visao = visaoNoBreuAtiva(jogador);
      const statusBreu = visao ? "Visão Abissal: Breu Dissipado" : "Intenções Ocultas 1ºT";
      const dica = "Breu Abissal: inimigos ocultam intenções [??? BREU] no 1º turno e após golpes de Sombra. Dissipado por Crítico, Queimando, Parry Perfeito, INT ≥ 20 ou Véu das Sombras.";
      return `<div class="climate-hud-badge shadow" title="${dica}">[CLIMA: BREU ABISSAL | ${statusBreu}]</div>`;
    }
  }
}

/** Aviso contextual exibido na coluna lateral durante ESCOLHA_SALA. */
export function avisoClimaEscolhaSala(jogador: mainCharacter): string | null {
  if (estadoClima.expedicaoId === "frost_mountain") {
    const teto = tetoGeada(jogador);
    const nivel = Math.min(estadoClima.geada, teto);
    if (nivel >= 2) {
      return `Geada Nv.${nivel}/${teto}: Fogueiras zeram o frio; habilidades/itens de Fogo reduzem -1 nível.`;
    }
    if (estadoClima.salasSemCalor === 1 && nivel < teto) {
      return "Frio acumulando: a próxima sala sem calor elevará a Geada em +1.";
    }
  }
  if (estadoClima.expedicaoId === "shadow_realm" && !visaoPortasPenumbraAtiva(jogador)) {
    return "Breu Abissal: encruzilhadas de 3 caminhos podem ter 1 pista parcialmente encoberta (INT ou SOR ≥ 18 revelam).";
  }
  return null;
}

/** Texto oficial da regra ambiental real exibida no Diário do Explorador. */
export function descricaoMecanicaClimaDiario(expedicaoId: ExpeditionId): string {
  switch (expedicaoId) {
    case "ancient_dungeon":
      return "Terreno Neutro: sem penalidades climáticas externas do Andar 1 ao 10.";
    case "frost_mountain":
      return "Geada Progressiva (Nv.0–3): sobe a cada 2 salas sem calor ou golpe [CONGELAR] (-6% janela de Parry por nível). Fogueiras zeram; Fogo reduz -1; Amuleto do Frio e Manto de Pele de Yeti protegem.";
    case "flame_kingdom":
      return "Calor Abrasador: Queimando causa +50% de dano para ambos os lados e curas em combate evaporam em -20% (isolado por Nevasca, Armadura de Magma ou armas glaciais).";
    case "shadow_realm":
      return "Breu Abissal: oculta intenções inimigas [??? BREU] no 1º turno e após golpes de Sombra, além de cobrir portas em penumbra. Ilumine com Crítico, Fogo, Parry Perfeito, INT/SOR altas ou Véu das Sombras.";
  }
}
