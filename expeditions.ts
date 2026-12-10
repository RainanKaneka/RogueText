// expeditions.ts — Sistema de Expedições Temáticas
import { allRoomDescriptions } from "./roomDescriptions.js";

// =====================================================================
// INTERFACES
// =====================================================================

export type ExpeditionId = "ancient_dungeon" | "frost_mountain" | "flame_kingdom" | "shadow_realm";

export interface RoomDescription {
  id: string;
  texto: string;
  tipo: "combate" | "elite" | "tesouro" | "evento" | "fogueira" | "altar" | "boss";
  inimigosRelacionados: string[]; // nomes de inimigos que podem spawnar nessa descrição
  dificuldade?: number; // multiplicador de dificuldade da sala (0.8 a 1.5), default 1.0
  andarMin?: number;
  andarMax?: number;
}

export interface Expedition {
  id: ExpeditionId;
  nome: string;
  descricao: string;
  introducao: string; // texto narrativo exibido ao iniciar a expedição
  tema: string;
  icone: string;
  corTema: string; // cor CSS para estilização
  dificuldadeBase: number; // nível de dificuldade/recompensa (estrelas, XP e Ouro por sala)
  /**
   * Multiplicador aplicado ao ATK/HP dos inimigos. Os monstros de Gelo/Fogo/Trevas já possuem
   * atributos base 3-4x maiores que os da Masmorra Antiga, então este fator é propositalmente suave
   * (evita a "dupla penalidade" base alta × dificuldadeBase).
   */
  escalaInimigos: number;
  andares: number;
  monstrosPorAndar: { [key: number]: string[] };
  bossesPorAndar: { [key: number]: string[] };
  descricoesSalas: RoomDescription[];
  recompensasExclusivas: string[]; // nomes de itens exclusivos
  desbloqueada: boolean; // se começa desbloqueada ou não
  condicaoDesbloqueio?: string; // ID da expedição que precisa ser completada
}

// =====================================================================
// CATÁLOGO DE EXPEDIÇÕES
// =====================================================================

export const expeditions: Record<ExpeditionId, Expedition> = {

  // ─── EXPEDIÇÃO 1: MASMORRA ANTIGA (Inicial / Tutorial) ──────────────
  ancient_dungeon: {
    id: "ancient_dungeon",
    nome: "Masmorra Antiga",
    descricao: "Uma masmorra esquecida pelo tempo, repleta de criaturas que se abrigam em suas ruínas. O local perfeito para aventureiros iniciantes provarem seu valor.",
    introducao: "As portas de pedra rangem ao se abrirem, revelando um corredor engolido pela escuridão. O ar é denso, carregado com o cheiro de mofo e séculos de abandono. Tochas há muito apagadas ladeiam paredes rachadas, cobertas de musgo e teias. Sussurros indecifráveis ecoam das profundezas — são os ecos dos que vieram antes de você, ou algo que ainda vive nas sombras? A Masmorra Antiga guarda segredos e perigos esquecidos pelo tempo. Poucos ousam descer. Menos ainda retornam.",
    tema: "ruínas",
    icone: "",
    corTema: "#a0a0a0",
    dificuldadeBase: 1,
    escalaInimigos: 1.0,
    andares: 10,
    monstrosPorAndar: {
      1: ["Rato Gigante", "Morcego Raivoso", "Goblin"],
      2: ["Goblin Escoteiro", "Pequeno Troll", "Aranha das Ruínas"],
      3: ["Esqueleto", "Zumbi", "Aranha Gigante"],
      4: ["Armadura Viva", "Esqueleto Arqueiro", "Gosma Ácida"],
      5: ["Gárgula", "Lobo das Cavernas", "Mímico"],
      6: ["Esqueleto Guerreiro", "Golem de Pedra Menor", "Bandido"],
      7: ["Cavaleiro Caído", "Minotauro", "Armadura Pesada"],
      8: ["Golem de Pedra", "Troll Ancião", "Cavaleiro Corrompido"],
      9: ["Titã Menor", "Dragão das Ruínas Menor", "Elemental de Pedra"],
      10: ["Guarda Real Corrompido", "Behemoth", "Golem de Ferro"],
    },
    bossesPorAndar: {
      1: ["Rei dos Goblins"],
      2: ["Troll Chefe"],
      3: ["Rainha Aranha"],
      4: ["Campeão Caído"],
      5: ["Golem Guardião"],
      6: ["Rei Perdido"],
      7: ["Minotauro Furioso"],
      8: ["Titã de Pedra"],
      9: ["Dragão das Ruínas"],
      10: ["Senhor da Masmorra"],
    },
    descricoesSalas: allRoomDescriptions.ancient_dungeon,
    recompensasExclusivas: ["Espada das Ruínas", "Escudo de Pedra Antiga", "Amuleto do Explorador"],
    desbloqueada: true,
  },

  // ─── EXPEDIÇÃO 2: MONTANHA DE GELO ──────────────────────────────────
  frost_mountain: {
    id: "frost_mountain",
    nome: "Montanha de Gelo",
    descricao: "Picos congelados onde o ar corta como lâminas. Criaturas de gelo ancestrais habitam cavernas cristalinas e protegem segredos milenares.",
    introducao: "O vento corta como navalha enquanto você escala o caminho congelado em direção ao cume. Cada respiração queima os pulmões, e a neve não para de cair. Lá em cima, entre picos de gelo que perfuram as nuvens, cavernas cristalinas guardam criaturas ancestrais que dormem há milênios. Dizem que os próprios Gigantes de Gelo moldaram estas montanhas como um santuário — e que algo muito antigo ainda vigia do topo. A trilha à frente desaparece sob a nevasca. Não há como voltar.",
    tema: "gelo",
    icone: "",
    corTema: "#4fc3f7",
    dificuldadeBase: 2.0,
    escalaInimigos: 1.15,
    andares: 10,
    monstrosPorAndar: {
      1: ["Lobo Ártico", "Morcego de Gelo", "Goblin do Gelo"],
      2: ["Esqueleto de Gelo", "Elemental de Gelo Menor", "Lobo Ártico"],
      3: ["Troll Congelado", "Aranha de Gelo", "Elemental de Gelo Menor"],
      4: ["Golem de Gelo", "Troll Congelado", "Espectro do Frio"],
      5: ["Yeti", "Golem de Gelo", "Serpente de Gelo"],
      6: ["Cavaleiro do Inverno", "Yeti", "Espectro do Frio"],
      7: ["Wyrm de Gelo", "Cavaleiro do Inverno", "Elemental de Gelo"],
      8: ["Gigante de Gelo", "Wyrm de Gelo", "Elemental de Gelo"],
      9: ["Lich do Gelo", "Gigante de Gelo", "Valquíria Congelada"],
      10: ["Titã do Gelo", "Lich do Gelo", "Valquíria Congelada"],
    },
    bossesPorAndar: {
      1: ["Alfa dos Lobos Árticos"],
      2: ["Troll Ancião Congelado"],
      3: ["Rainha das Aranhas de Gelo"],
      4: ["Golem Cristalino"],
      5: ["Yeti Patriarca"],
      6: ["Cavaleiro do Inverno Eterno"],
      7: ["Hidra de Gelo"],
      8: ["Gigante de Gelo Ancestral"],
      9: ["Lich do Permafrost"],
      10: ["Dragão de Gelo"],
    },
    descricoesSalas: allRoomDescriptions.frost_mountain,
    recompensasExclusivas: ["Lâmina de Gelo Eterno", "Arco do Inverno", "Amuleto do Frio"],
    desbloqueada: false,
    condicaoDesbloqueio: "ancient_dungeon",
  },

  // ─── EXPEDIÇÃO 3: REINO DAS CHAMAS ──────────────────────────────────
  flame_kingdom: {
    id: "flame_kingdom",
    nome: "Reino das Chamas",
    descricao: "Terras vulcânicas onde rios de lava cortam a paisagem. Criaturas de fogo dominam este domínio abrasador e derretem tudo que se atreve a entrar.",
    introducao: "O chão estala sob seus pés enquanto o calor distorce o horizonte em ondas tremulantes. Rios de lava cortam a paisagem como veias incandescentes, iluminando cavernas de obsidiana com um brilho vermelho e sinistro. O ar cheira a enxofre e cinzas. Criaturas feitas de puro fogo espreitam entre as rochas negras, e o vulcão no centro deste reino pulsa como um coração vivo. Os antigos diziam que um ser de chamas eternas governa estas terras — e que nenhuma lâmina comum pode feri-lo. O calor aumenta a cada passo.",
    tema: "fogo",
    icone: "",
    corTema: "#ff6b35",
    dificuldadeBase: 2.5,
    escalaInimigos: 1.25,
    andares: 10,
    monstrosPorAndar: {
      1: ["Salamandra Menor", "Morcego de Fogo", "Goblin do Fogo"],
      2: ["Elemental de Fogo Menor", "Salamandra Menor", "Lagarto de Lava"],
      3: ["Cavaleiro Flamejante", "Fênix Menor", "Elemental de Fogo Menor"],
      4: ["Cão Infernal", "Cavaleiro Flamejante", "Golem de Magma"],
      5: ["Demônio de Fogo", "Golem de Magma", "Serpente de Lava"],
      6: ["Efreet", "Demônio de Fogo", "Fênix"],
      7: ["Titã do Vulcão", "Efreet", "Quimera Flamejante"],
      8: ["Dragão de Fogo Menor", "Titã do Vulcão", "Fênix"],
      9: ["Senhor das Cinzas", "Dragão de Fogo Menor", "Efreet Ancião"],
      10: ["Arauto do Inferno", "Senhor das Cinzas", "Efreet Ancião"],
    },
    bossesPorAndar: {
      1: ["Matriarca Salamandra"],
      2: ["Golem de Magma Ancestral"],
      3: ["Cavaleiro das Cinzas"],
      4: ["Cerbero Flamejante"],
      5: ["Serpente de Lava Anciã"],
      6: ["Fênix Ancestral"],
      7: ["Efreet Sultão"],
      8: ["Titã Vulcânico"],
      9: ["Senhor do Inferno"],
      10: ["Dragão de Fogo"],
    },
    descricoesSalas: allRoomDescriptions.flame_kingdom,
    recompensasExclusivas: ["Espada Incandescente", "Cajado do Vulcão", "Anel de Cinzas"],
    desbloqueada: false,
    condicaoDesbloqueio: "ancient_dungeon",
  },

  // ─── EXPEDIÇÃO 4: REINO DAS TREVAS ──────────────────────────────────
  shadow_realm: {
    id: "shadow_realm",
    nome: "Reino das Trevas",
    descricao: "Um domínio onde a luz não alcança. Criaturas da escuridão eterna se alimentam do medo e das almas dos vivos. Poucos retornam para contar a história.",
    introducao: "A luz se extingue como se tivesse sido devorada. A escuridão aqui não é apenas a ausência de luz — ela tem textura, peso, e vontade própria. Sussurros invadem sua mente antes mesmo de dar o primeiro passo. Sombras se movem sem corpo que as projete, e olhos vermelhos piscam no vazio antes de desaparecerem. O Reino das Trevas se alimenta do medo, e cada batida do seu coração ecoa como um convite ao que habita nas profundezas. Os que entraram antes de você não deixaram rastros. Nem ossos. Nem memórias.",
    tema: "trevas",
    icone: "",
    corTema: "#9c27b0",
    dificuldadeBase: 3.0,
    escalaInimigos: 1.35,
    andares: 10,
    monstrosPorAndar: {
      1: ["Sombra Rastejante", "Morcego Sombrio", "Goblin das Trevas"],
      2: ["Lobo Sombrio", "Sombra Rastejante", "Espectro Menor"],
      3: ["Vampiro Menor", "Esqueleto das Trevas", "Espectro Menor"],
      4: ["Assassino Sombrio", "Vampiro Menor", "Wraith"],
      5: ["Necromante", "Wraith", "Pesadelo Vivo"],
      6: ["Vampiro Nobre", "Cavaleiro da Escuridão", "Pesadelo Vivo"],
      7: ["Aranha Sombria", "Vampiro Nobre", "Demônio das Sombras"],
      8: ["Lich das Trevas", "Demônio das Sombras", "Ceifador"],
      9: ["Arquidemônio", "Lich das Trevas", "Ceifador"],
      10: ["Devorador de Almas", "Arquidemônio", "Avatar das Trevas"],
    },
    bossesPorAndar: {
      1: ["Alfa das Sombras"],
      2: ["Conde Vampiro Menor"],
      3: ["Necromante do Véu"],
      4: ["Assassino Lorde"],
      5: ["Rainha Banshee"],
      6: ["Vampiro Ancestral"],
      7: ["Aracne Sombria"],
      8: ["Lich Supremo"],
      9: ["Arquidemônio Selado"],
      10: ["Senhor das Trevas"],
    },
    descricoesSalas: allRoomDescriptions.shadow_realm,
    recompensasExclusivas: ["Foice do Ceifeiro", "Cajado do Abismo", "Véu das Sombras"],
    desbloqueada: false,
    condicaoDesbloqueio: "ancient_dungeon",
  },
};

// =====================================================================
// FUNÇÕES UTILITÁRIAS
// =====================================================================

/**
 * Retorna as expedições desbloqueadas com base no save do jogador.
 */
export function getExpedicoesDesbloqueadas(expedicoesConcluidas: string[]): Expedition[] {
  return Object.values(expeditions).filter(exp => {
    if (exp.desbloqueada) return true;
    if (exp.condicaoDesbloqueio && expedicoesConcluidas.includes(exp.condicaoDesbloqueio)) return true;
    return false;
  });
}

/**
 * Retorna as expedições bloqueadas.
 */
export function getExpedicoesBloqueadas(expedicoesConcluidas: string[]): Expedition[] {
  return Object.values(expeditions).filter(exp => {
    if (exp.desbloqueada) return false;
    if (exp.condicaoDesbloqueio && expedicoesConcluidas.includes(exp.condicaoDesbloqueio)) return false;
    return true;
  });
}

/**
 * Retorna uma expedição pelo ID.
 */
export function getExpedition(id: ExpeditionId): Expedition {
  return expeditions[id];
}

export function chaveGrupoMonstros(desc: RoomDescription): string {
  return [...desc.inimigosRelacionados].sort().join("|");
}

/**
 * Sorteia descrições de salas do pool da expedição, evitando repetições na run
 * e garantindo que duas portas na mesma encruzilhada nunca ofereçam a mesma sala/grupo.
 */
export function sortearDescricaoSala(
  expedition: Expedition,
  tipo: RoomDescription["tipo"],
  descricoesUsadas: Set<string>,
  andarAtual?: number,
  excluirIdsNestaEscolha?: Set<string>,
  excluirGruposMonstros?: Set<string>,
): RoomDescription | null {
  const compativelComAndar = (d: RoomDescription) => {
    if (andarAtual === undefined) return true;
    if (d.andarMin !== undefined && andarAtual < d.andarMin) return false;
    if (d.andarMax !== undefined && andarAtual > d.andarMax) return false;
    return true;
  };
  const naoExcluidaNaPorta = (d: RoomDescription) => !excluirIdsNestaEscolha || !excluirIdsNestaEscolha.has(d.id);
  const grupoDistinto = (d: RoomDescription) =>
    !excluirGruposMonstros ||
    excluirGruposMonstros.size === 0 ||
    d.inimigosRelacionados.length === 0 ||
    !excluirGruposMonstros.has(chaveGrupoMonstros(d));

  // Prioridade 1: inédita na run, compatível com o andar, ID distinto e grupo de monstros distinto
  const ideais = expedition.descricoesSalas.filter(
    (d) => d.tipo === tipo && compativelComAndar(d) && !descricoesUsadas.has(d.id) && naoExcluidaNaPorta(d) && grupoDistinto(d),
  );
  if (ideais.length > 0) {
    return ideais[Math.floor(Math.random() * ideais.length)]!;
  }

  // Prioridade 2: compatível com o andar, ID distinto e grupo de monstros distinto (mesmo já vista na run)
  const distintasDoAndar = expedition.descricoesSalas.filter(
    (d) => d.tipo === tipo && compativelComAndar(d) && naoExcluidaNaPorta(d) && grupoDistinto(d),
  );
  if (distintasDoAndar.length > 0) {
    return distintasDoAndar[Math.floor(Math.random() * distintasDoAndar.length)]!;
  }

  // Fallback 1: qualquer do andar ainda não presente nesta mesma encruzilhada
  const todasDoAndar = expedition.descricoesSalas.filter(
    (d) => d.tipo === tipo && compativelComAndar(d) && naoExcluidaNaPorta(d),
  );
  if (todasDoAndar.length > 0) {
    return todasDoAndar[Math.floor(Math.random() * todasDoAndar.length)]!;
  }

  // Fallback 2: qualquer descrição daquele tipo na expedição
  const todas = expedition.descricoesSalas.filter((d) => d.tipo === tipo);
  if (todas.length === 0) return null;
  return todas[Math.floor(Math.random() * todas.length)]!;
}
