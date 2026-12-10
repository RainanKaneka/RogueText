import { EncantoDoBardo, DominioDaMorte, VelocidadeSuperior, type Habilidade } from "./actions.js";
import { listaArmas } from "./artefacts.js";
import type { mainCharacter } from "./mainCharacter.js";
import { temFlag, type SaveData } from "./saveData.js";

export interface IClasse {
  nome: string;
  descricao: string;
  andarDesbloqueio: number;
  condicaoDesbloqueio?: (save: SaveData) => boolean;
  mensagemRequisito?: string;
  /** Resumo curto do estilo de jogo (tela de seleção). */
  papel?: string;
  tags?: string[];
  /** 1 a 3 estrelas na tela de seleção. */
  dificuldade?: number;
  /** Enquanto bloqueada, esconde nome e atributos ("???"). */
  secreta?: boolean;
  atributos: {
    strength: number;
    dexterity: number;
    intelligence: number;
    luck: number;
    defense: number;
  };
  armaInicial: string;
  criarPassivas: () => Habilidade[];
}

export const listaClasses: IClasse[] = [
  {
    nome: "Guerreiro",
    papel: "Tanque corpo a corpo",
    tags: ["Corpo a corpo", "Resistente"],
    dificuldade: 1,
    descricao: "Um combatente resistente e poderoso. Especialista em combate corpo a corpo com alta Força e Defesa.",
    andarDesbloqueio: 0,
    atributos: { strength: 3, dexterity: 2, intelligence: 0, luck: 0, defense: 4 },
    armaInicial: "Espada Longa",
    criarPassivas: () => [],
  },
  {
    nome: "Mago",
    papel: "Dano mágico",
    tags: ["Magia", "Frágil"],
    dificuldade: 2,
    descricao: "Um erudito das artes arcanas. Usa a Inteligência para potencializar magias devastadoras.",
    andarDesbloqueio: 0,
    atributos: { strength: 0, dexterity: 1, intelligence: 3, luck: 2, defense: 0 },
    armaInicial: "Cajado de Madeira",
    criarPassivas: () => [],
  },
  {
    nome: "Ladino",
    papel: "Críticos e esquiva",
    tags: ["Crítico", "Ágil"],
    dificuldade: 2,
    descricao: "Um assassino ágil e sorrateiro. Alta Destreza e Sorte garantem críticos frequentes.",
    andarDesbloqueio: 0,
    atributos: { strength: 1, dexterity: 3, intelligence: 1, luck: 3, defense: 0 },
    armaInicial: "Adaga",
    criarPassivas: () => [],
  },
  {
    nome: "Bardo",
    papel: "Sorte e controle",
    tags: ["Sorte", "Controle"],
    dificuldade: 2,
    descricao: "Um bardo versátil. Alta Sorte potencializa críticos, curas e faz inimigos se traírem.",
    andarDesbloqueio: 3,
    atributos: { strength: 1, dexterity: 2, intelligence: 2, luck: 5, defense: 1 },
    armaInicial: "Trompete do Bardo",
    criarPassivas: () => [new EncantoDoBardo()],
  },
  {
    nome: "Necromante",
    papel: "Invocador",
    tags: ["Magia", "Invocação"],
    dificuldade: 3,
    descricao: "Mestre das artes da morte. Domina mortos-vivos e ergue inimigos abatidos como espectros aliados.",
    andarDesbloqueio: 5,
    condicaoDesbloqueio: (save) => save.andarMaxAlcancado >= 5 && !!save.flags?.includes("necromante_unlock"),
    mensagemRequisito: "Alcançar Andar 5 e derrotar o Boss do Andar 4 com >=50% de vida.",
    atributos: { strength: 0, dexterity: 3, intelligence: 5, luck: 4, defense: 0 },
    armaInicial: "Tomo Antigo",
    criarPassivas: () => [new DominioDaMorte()],
  },
  {
    nome: "Keth",
    papel: "Lenda veloz",
    tags: ["Crítico", "Ação extra"],
    dificuldade: 3,
    secreta: true,
    descricao: "Um lendário ladino que já contribuiu para a sobrevivência do mundo uma vez.",
    andarDesbloqueio: 999,
    condicaoDesbloqueio: (save) => !!save.flags?.includes("EXP_1_HARD_DEX_20"),
    mensagemRequisito: "Completar a Masmorra Antiga no modo Difícil (ou superior) com pelo menos 20 de Destreza.",
    atributos: { strength: 0, dexterity: 5, intelligence: 1, luck: 3, defense: 1 },
    armaInicial: "Adaga",
    criarPassivas: () => [new VelocidadeSuperior()],
  },
];

export function getClassesDisponiveis(save: SaveData): IClasse[] {
  return listaClasses.filter((c) => {
    if (c.condicaoDesbloqueio) return c.condicaoDesbloqueio(save);
    return c.andarDesbloqueio <= save.andarMaxAlcancado;
  });
}

export function getClassesBloqueadas(save: SaveData): IClasse[] {
  return listaClasses.filter((c) => {
    if (c.condicaoDesbloqueio) return !c.condicaoDesbloqueio(save);
    return c.andarDesbloqueio > save.andarMaxAlcancado;
  });
}

export function aplicarClasse(jogador: mainCharacter, classe: IClasse): void {
  jogador.classe = classe.nome;
  jogador.strength += classe.atributos.strength;
  jogador.dexterity += classe.atributos.dexterity;
  jogador.intelligence += classe.atributos.intelligence;
  jogador.luck += classe.atributos.luck;
  jogador.defense += classe.atributos.defense;

  if (temFlag("marco_10_parrys")) {
    jogador.dexterity += 3;
  }

  const arma = listaArmas[classe.armaInicial];
  if (arma) {
    // Se o jogador manteve a Espada Quebrada padrão no loadout, equipa automaticamente a arma inicial da classe!
    // Caso ele tenha escolhido outra arma específica no loadout, mantém a do loadout e deixa a da classe na bolsa da run.
    if (!jogador.weaponInventory.find((w) => w.name === arma.name)) {
      jogador.weaponInventory.push(arma);
    }
    if (jogador.equippedWeapon.name === "Espada Quebrada") {
      jogador.equippedWeapon = arma;
    }
  }

  for (const passiva of classe.criarPassivas()) {
    jogador.skills.push(passiva);
  }
  jogador.sincronizarPassivas();
}
