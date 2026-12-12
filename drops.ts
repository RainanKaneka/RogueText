// drops.ts — Sistema de Drops de Criaturas

export interface DropItem {
  nome: string;
  descricao: string;
  tier: number;
  /** Essência única de chefe final: sempre cai do chefe e é reservada para forjar Recompensas Exclusivas. */
  essencia?: boolean;
  /** Fragmento de Grau (1–4): só serve para Elevar Grau no Ferreiro. */
  fragmentoGrau?: number;
  /** Runa (fase 5): vai num encaixe de item de Grau II/IV. */
  runa?: boolean;
  /** Pó Estelar (fase 5): paga o Refino +6 a +10. */
  poEstelar?: boolean;
}

// Todos os itens de drop do jogo
export const dropsDB: Record<string, DropItem> = {
  // Tier 1 — Goblin
  "Orelha Pontuda": { nome: "Orelha Pontuda", descricao: "Uma orelha de goblin, pontuda e levemente fedorenta.", tier: 1 },
  "Couro Rasgado": { nome: "Couro Rasgado", descricao: "Pedaço de couro fino rasgado, útil como material básico.", tier: 1 },
  // Tier 1 — Pequeno Troll
  "Dente Quebrado": { nome: "Dente Quebrado", descricao: "Dente duro de troll, parcialmente trincado.", tier: 1 },
  "Sangue Regenerativo Menor": { nome: "Sangue Regenerativo Menor", descricao: "Sangue espesso com propriedades regenerativas fracas.", tier: 1 },
  // Tier 1 — Cão de Caça
  "Presa Canina": { nome: "Presa Canina", descricao: "Presa afiada de um cão de caça.", tier: 1 },
  "Tendão Fino": { nome: "Tendão Fino", descricao: "Tendão resistente e elástico.", tier: 1 },
  // Tier 1 — Morcego Raivoso
  "Asa de Quiróptero": { nome: "Asa de Quiróptero", descricao: "Asa membranosa de morcego, leve e flexível.", tier: 1 },
  "Glândula de Raiva": { nome: "Glândula de Raiva", descricao: "Pequena glândula que segrega toxinas de raiva.", tier: 1 },

  // Tier 2 — Homúnculo
  "Resíduo de Alquimia": { nome: "Resíduo de Alquimia", descricao: "Sobras de experimentos alquímicos instáveis.", tier: 2 },
  "Núcleo Biológico Instável": { nome: "Núcleo Biológico Instável", descricao: "Núcleo pulsante de energia alquímica.", tier: 2 },
  // Tier 2 — Esqueleto
  "Fragmento de Osso Denso": { nome: "Fragmento de Osso Denso", descricao: "Osso extremamente denso, resistente e pesado.", tier: 2 },
  "Pó Cadavérico": { nome: "Pó Cadavérico", descricao: "Pó fino de ossos velhos com leve essência mágica.", tier: 2 },
  // Tier 2 — Zumbi
  "Tecido Necrótico": { nome: "Tecido Necrótico", descricao: "Tecido corrompido pela morte, mas ainda com estrutura.", tier: 2 },
  "Dente Podre": { nome: "Dente Podre", descricao: "Dente degradado impregnado com veneno putrefato.", tier: 2 },
  // Tier 2 — Múmia
  "Faixas Rituais Secas": { nome: "Faixas Rituais Secas", descricao: "Bandagens impregnadas de óleos de embalsamamento sagrado.", tier: 2 },
  "Poeira de Embalsamamento": { nome: "Poeira de Embalsamamento", descricao: "Pó de ervas e resinas usadas em rituais funerários.", tier: 2 },

  // Tier 3 — Diabrete
  "Cauda Farpada": { nome: "Cauda Farpada", descricao: "Cauda ágil com farpa venenosa na ponta.", tier: 3 },
  "Essência Sulfurosa": { nome: "Essência Sulfurosa", descricao: "Líquido amarelado com odor forte de enxofre.", tier: 3 },
  // Tier 3 — Gárgula
  "Lasca de Granito Rúnico": { nome: "Lasca de Granito Rúnico", descricao: "Pedaço de pedra com inscrições rúnicas.", tier: 3 },
  "Cascalho Endurecido": { nome: "Cascalho Endurecido", descricao: "Fragmento de rocha magicamente endurecida.", tier: 3 },
  // Tier 3 — Armadura Viva
  "Placa de Ferro Assombrada": { nome: "Placa de Ferro Assombrada", descricao: "Metal imbuído de uma consciência espectral.", tier: 3 },
  "Rebite Encantado": { nome: "Rebite Encantado", descricao: "Prego de ferro com encantamento de resistência.", tier: 3 },

  // Tier 4 — Lobo Sombrio
  "Pelo Umbrático": { nome: "Pelo Umbrático", descricao: "Pelo que absorve luz ao redor.", tier: 4 },
  "Garra das Sombras": { nome: "Garra das Sombras", descricao: "Garra afiada com propriedades das trevas.", tier: 4 },
  // Tier 4 — Sacerdote Caído
  "Fragmento de Rosário Profano": { nome: "Fragmento de Rosário Profano", descricao: "Conta de rosário corrompida por rituais sombrios.", tier: 4 },
  "Cinzas Sacrílegas": { nome: "Cinzas Sacrílegas", descricao: "Cinzas de escrituras sagradas queimadas em ritual profano.", tier: 4 },
  // Tier 4 — Quimera
  "Pelo Misto Impregnado": { nome: "Pelo Misto Impregnado", descricao: "Pelagem híbrida carregada de energia mágica instável.", tier: 4 },
  "Ferrão de Serpente": { nome: "Ferrão de Serpente", descricao: "Ferrão venenoso da parte serpentina da quimera.", tier: 4 },

  // Tier 5 — Medusa
  "Escama de Serpente Venenosa": { nome: "Escama de Serpente Venenosa", descricao: "Escama impregnada de peçonha paralisante.", tier: 5 },
  "Olho Petrificante": { nome: "Olho Petrificante", descricao: "Olho de medusa ainda irradiando energia petrificante.", tier: 5 },
  // Tier 5 — Verme da Areia
  "Carapaça Quirina": { nome: "Carapaça Quirina", descricao: "Parte da carapaça dura do verme, resistente a calor.", tier: 5 },
  "Líquido Digestivo Corrosivo": { nome: "Líquido Digestivo Corrosivo", descricao: "Ácido do sistema digestivo do verme, extremamente corrosivo.", tier: 5 },
  // Tier 5 — Sereia
  "Escama Iridiscente": { nome: "Escama Iridiscente", descricao: "Escama que muda de cor com reflexo mágico.", tier: 5 },
  "Corda Vocal Ressonante": { nome: "Corda Vocal Ressonante", descricao: "Tecido vocal da sereia com propriedades sônicas.", tier: 5 },

  // Tier 6 — Vampiro
  "Presa de Sangue Nobre": { nome: "Presa de Sangue Nobre", descricao: "Presa de vampiro ancestral, imbuída de magia hemática.", tier: 6 },
  "Pedaço de Capa Sombria": { nome: "Pedaço de Capa Sombria", descricao: "Tecido da capa vampírica que absorve luz.", tier: 6 },
  // Tier 6 — Necromante
  "Tinta Necromântica Seca": { nome: "Tinta Necromântica Seca", descricao: "Tinta usada em rituais de necromancia.", tier: 6 },
  "Dedo Mumificado Encantado": { nome: "Dedo Mumificado Encantado", descricao: "Dedo com runa de invocação entalhada.", tier: 6 },
  // Tier 6 — Aranha Gigante
  "Seda Pegajosa Reforçada": { nome: "Seda Pegajosa Reforçada", descricao: "Fio de teia extremamente resistente e pegajoso.", tier: 6 },
  "Glândula de Neurotoxina": { nome: "Glândula de Neurotoxina", descricao: "Glândula cheia de veneno que paralisa o sistema nervoso.", tier: 6 },

  // Tier 7 — Troll da Montanha
  "Couro Pedregoso": { nome: "Couro Pedregoso", descricao: "Pele dura como rocha, quase impenetrável.", tier: 7 },
  "Sangue Regenerativo Puro": { nome: "Sangue Regenerativo Puro", descricao: "Sangue com propriedades regenerativas altamente concentradas.", tier: 7 },
  // Tier 7 — Wendigo
  "Chifre Congelado": { nome: "Chifre Congelado", descricao: "Chifre permanentemente recoberto de gelo eterno.", tier: 7 },
  "Garra Fétida": { nome: "Garra Fétida", descricao: "Garra longa impregnada de carne em decomposição.", tier: 7 },
  // Tier 7 — Minotauro
  "Ponta de Chifre Bruto": { nome: "Ponta de Chifre Bruto", descricao: "Fragmento maciço de chifre de minotauro.", tier: 7 },
  "Tendão Muscular Robusto": { nome: "Tendão Muscular Robusto", descricao: "Tendão grosso com força extraordinária.", tier: 7 },

  // Tier 8 — Golem de Pedra
  "Núcleo Sísmico": { nome: "Núcleo Sísmico", descricao: "Coração de pedra pulsante que controla o golem.", tier: 8 },
  "Pedaço de Rocha Viva": { nome: "Pedaço de Rocha Viva", descricao: "Rocha que ainda pulsa com energia telúrica.", tier: 8 },
  // Tier 8 — Ghoul
  "Garra Paralisante": { nome: "Garra Paralisante", descricao: "Garra que injeta toxina paralisante ao arranhar.", tier: 8 },
  "Carne Pútrida Concentrada": { nome: "Carne Pútrida Concentrada", descricao: "Tecido concentrado com propriedades necróticas.", tier: 8 },
  // Tier 8 — Lich
  "Fragmento de Filactéria": { nome: "Fragmento de Filactéria", descricao: "Estilhaço do recipiente da alma do Lich.", tier: 8 },
  "Ectoplasma Puro": { nome: "Ectoplasma Puro", descricao: "Substância espectral de alta pureza.", tier: 8 },

  // Tier 9 — Titã
  "Fragmento de Músculo Pétreo": { nome: "Fragmento de Músculo Pétreo", descricao: "Tecido muscular endurecido como pedra.", tier: 9 },
  "Sangue de Colosso": { nome: "Sangue de Colosso", descricao: "Sangue viscoso de ser de proporções colossais.", tier: 9 },
  // Tier 9 — Banshee
  "Véu Espectral": { nome: "Véu Espectral", descricao: "Pano translúcido entre o mundo dos vivos e dos mortos.", tier: 9 },
  "Fragmento de Lamento": { nome: "Fragmento de Lamento", descricao: "Cristalização de um lamento eterno.", tier: 9 },
  // Tier 9 — Demônio Menor
  "Chifre Farpado Infernal": { nome: "Chifre Farpado Infernal", descricao: "Chifre com farpa que queima ao toque.", tier: 9 },
  "Brasa Abissal": { nome: "Brasa Abissal", descricao: "Fragmento de fogo que nunca se apaga.", tier: 9 },

  // Tier 10 — Abominação
  "Amálgama de Carne Costurada": { nome: "Amálgama de Carne Costurada", descricao: "Massa horripilante de diferentes carnes unidas.", tier: 10 },
  "Osso Retorcido": { nome: "Osso Retorcido", descricao: "Osso deformado por mutações mágicas.", tier: 10 },
  // Tier 10 — ArquLich
  "Pó de Alma Condensada": { nome: "Pó de Alma Condensada", descricao: "Essência de almas aprisionadas e condensadas.", tier: 10 },
  "Runa de Morte Selada": { nome: "Runa de Morte Selada", descricao: "Runa que contém poder sobre a morte selado dentro.", tier: 10 },
  // Tier 10 — Súcubo
  "Asa Membranosa Carmesim": { nome: "Asa Membranosa Carmesim", descricao: "Asa sedosa na cor do sangue, levíssima.", tier: 10 },
  "Feromônio Concentrado": { nome: "Feromônio Concentrado", descricao: "Substância que irradia atração sobrenatural.", tier: 10 },

  // Bosses
  "Escama Dracônica Ancestral": { nome: "Escama Dracônica Ancestral", descricao: "Escama de dragão, quase indestrutível e imbuda de magia.", tier: 10 },
  "Dente de Dragão Primordial": { nome: "Dente de Dragão Primordial", descricao: "Dente enorme de dragão, forjado por eras de fogo.", tier: 10 },
  "Sangue Corrosivo Mutável": { nome: "Sangue Corrosivo Mutável", descricao: "Sangue da Hidra que se altera e corrói qualquer material.", tier: 10 },
  "Couro de Hidra": { nome: "Couro de Hidra", descricao: "Couro multi-camadas que regenera pequenos danos.", tier: 10 },
  "Escama de Magma": { nome: "Escama de Magma", descricao: "Escama da Serpente de Fogo, incandescente ao toque.", tier: 10 },
  "Órgão Ígneo": { nome: "Órgão Ígneo", descricao: "Órgão interno que produz e armazena fogo.", tier: 10 },
  "Véu do Vazio": { nome: "Véu do Vazio", descricao: "Tecido que existe entre dimensões, escuro como o nada.", tier: 10 },
  "Núcleo de Trevas": { nome: "Núcleo de Trevas", descricao: "Coração pulsante de trevas puras.", tier: 10 },
  "Placa Quitinosa Ancestral": { nome: "Placa Quitinosa Ancestral", descricao: "Armadura natural da Centopeia Anciã, milenária.", tier: 10 },
  "Mandíbula Venenosa": { nome: "Mandíbula Venenosa", descricao: "Mandíbula que injeta veneno incapacitante.", tier: 10 },

  // ── Materiais da Montanha de Gelo ──────────────────────────────────
  "Pelo Ártico": { nome: "Pelo Ártico", descricao: "Pelagem espessa e branca que retém o calor do corpo.", tier: 3 },
  "Cristal de Gelo Bruto": { nome: "Cristal de Gelo Bruto", descricao: "Cristal que nunca derrete, nem mesmo perto do fogo.", tier: 3 },
  "Núcleo Glacial": { nome: "Núcleo Glacial", descricao: "Esfera de gelo pulsante que mantém vivos os elementais do frio.", tier: 6 },
  "Lágrima de Permafrost": { nome: "Lágrima de Permafrost", descricao: "Gota de gelo milenar, mais dura que o aço.", tier: 8 },

  // ── Materiais do Reino das Chamas ──────────────────────────────────
  "Escama Calcinada": { nome: "Escama Calcinada", descricao: "Escama enegrecida pelo calor, leve e resistente ao fogo.", tier: 3 },
  "Brasa Viva": { nome: "Brasa Viva", descricao: "Carvão que pulsa como um coração e nunca esfria.", tier: 3 },
  "Núcleo de Magma": { nome: "Núcleo de Magma", descricao: "Rocha derretida contida por uma casca de obsidiana.", tier: 6 },
  "Pena de Fênix": { nome: "Pena de Fênix", descricao: "Pena que arde sem se consumir, símbolo de renascimento.", tier: 8 },

  // ── Materiais do Reino das Trevas ──────────────────────────────────
  "Fragmento de Sombra": { nome: "Fragmento de Sombra", descricao: "Lasca de escuridão sólida, fria ao toque.", tier: 3 },
  "Ectoplasma Turvo": { nome: "Ectoplasma Turvo", descricao: "Resíduo espectral pegajoso, ainda impuro.", tier: 3 },
  "Sangue Vampírico": { nome: "Sangue Vampírico", descricao: "Sangue escuro que se move sozinho dentro do frasco.", tier: 6 },
  "Cristal de Alma": { nome: "Cristal de Alma", descricao: "Gema que aprisiona o eco de uma alma devorada.", tier: 8 },

  // ── Essências de Chefes Finais (forjam as Recompensas Exclusivas) ───
  // Fragmentos de Grau — caem de chefes e elites nas dificuldades (Desafiador = I … Calamidade = IV)
  "Fragmento de Grau I": { nome: "Fragmento de Grau I", descricao: "Lasca de metal que lembra a forja de um Desafiador. Eleva um item ao Grau I.", tier: 10, fragmentoGrau: 1 },
  "Fragmento de Grau II": { nome: "Fragmento de Grau II", descricao: "Estilhaço frio, nascido no Pesadelo. Eleva um item ao Grau II.", tier: 10, fragmentoGrau: 2 },
  "Fragmento de Grau III": { nome: "Fragmento de Grau III", descricao: "Cristal que dobra a luz como o Arcano dobra a realidade. Eleva um item ao Grau III.", tier: 10, fragmentoGrau: 3 },
  "Fragmento de Grau IV": { nome: "Fragmento de Grau IV", descricao: "Brasa que não esfria, tirada da Calamidade. Eleva um item ao Grau IV.", tier: 10, fragmentoGrau: 4 },
  "Pó Estelar": { nome: "Pó Estelar", descricao: "Poeira que brilha mesmo no escuro, juntada no Arcano e na Calamidade. Paga o Refino +6 a +10.", tier: 10, poEstelar: true },
  "Runa da Fúria": { nome: "Runa da Fúria", descricao: "Runa de encaixe: +12% de dano.", tier: 10, runa: true },
  "Runa da Égide": { nome: "Runa da Égide", descricao: "Runa de encaixe: o PERFEITO cura 3% da vida máxima.", tier: 10, runa: true },
  "Runa do Eco": { nome: "Runa do Eco", descricao: "Runa de encaixe: 15% de chance de repetir a habilidade.", tier: 10, runa: true },
  "Runa da Sangria": { nome: "Runa da Sangria", descricao: "Runa de encaixe: críticos aplicam Sangrando.", tier: 10, runa: true },
  "Runa do Bastião": { nome: "Runa do Bastião", descricao: "Runa de encaixe: +10% de vida máxima.", tier: 10, runa: true },
  "Runa da Clareza": { nome: "Runa da Clareza", descricao: "Runa de encaixe: −1 turno nas condições recebidas.", tier: 10, runa: true },
  "Selo do Senhor da Masmorra": { nome: "Selo do Senhor da Masmorra", descricao: "Selo real que comandava todas as criaturas das ruínas.", tier: 10, essencia: true },
  "Coração do Dragão de Gelo": { nome: "Coração do Dragão de Gelo", descricao: "Coração congelado que ainda bate, lento como uma geleira.", tier: 10, essencia: true },
  "Coração do Dragão de Fogo": { nome: "Coração do Dragão de Fogo", descricao: "Coração incandescente que derrete a pedra onde repousa.", tier: 10, essencia: true },
  "Coroa do Senhor das Trevas": { nome: "Coroa do Senhor das Trevas", descricao: "Coroa de vazio puro; quem a toca ouve sussurros.", tier: 10, essencia: true },
};

/** Material genérico usado como fallback para criaturas sem tabela própria. */
const FALLBACK_GENERICO: [string, string] = ["Couro Rasgado", "Fragmento de Osso Denso"];
const FALLBACK_GELO: [string, string] = ["Cristal de Gelo Bruto", "Pelo Ártico"];
const FALLBACK_FOGO: [string, string] = ["Brasa Viva", "Escama Calcinada"];
const FALLBACK_TREVAS: [string, string] = ["Fragmento de Sombra", "Ectoplasma Turvo"];

// Tabela de drops por criatura (inimigo → [drop1, drop2])
export const tabelaDrops: Record<string, [string, string]> = {
  // Tier 1
  "Goblin": ["Orelha Pontuda", "Couro Rasgado"],
  "Pequeno Troll": ["Dente Quebrado", "Sangue Regenerativo Menor"],
  "Cão de Caça": ["Presa Canina", "Tendão Fino"],
  "Morcego Raivoso": ["Asa de Quiróptero", "Glândula de Raiva"],
  // Tier 2
  "Homúnculo": ["Resíduo de Alquimia", "Núcleo Biológico Instável"],
  "Esqueleto": ["Fragmento de Osso Denso", "Pó Cadavérico"],
  "Zumbi": ["Tecido Necrótico", "Dente Podre"],
  "Múmia": ["Faixas Rituais Secas", "Poeira de Embalsamamento"],
  // Tier 3
  "Diabrete": ["Cauda Farpada", "Essência Sulfurosa"],
  "Gárgula": ["Lasca de Granito Rúnico", "Cascalho Endurecido"],
  "Armadura Viva": ["Placa de Ferro Assombrada", "Rebite Encantado"],
  // Tier 4
  "Lobo Sombrio": ["Pelo Umbrático", "Garra das Sombras"],
  "Sacerdote Caído": ["Fragmento de Rosário Profano", "Cinzas Sacrílegas"],
  "Quimera": ["Pelo Misto Impregnado", "Ferrão de Serpente"],
  // Tier 5
  "Medusa": ["Escama de Serpente Venenosa", "Olho Petrificante"],
  "Verme da Areia": ["Carapaça Quirina", "Líquido Digestivo Corrosivo"],
  "Sereia": ["Escama Iridiscente", "Corda Vocal Ressonante"],
  // Tier 6
  "Vampiro": ["Presa de Sangue Nobre", "Pedaço de Capa Sombria"],
  "Necromante": ["Tinta Necromântica Seca", "Dedo Mumificado Encantado"],
  "Aranha Gigante": ["Seda Pegajosa Reforçada", "Glândula de Neurotoxina"],
  // Tier 7
  "Troll da Montanha": ["Couro Pedregoso", "Sangue Regenerativo Puro"],
  "Wendigo": ["Chifre Congelado", "Garra Fétida"],
  "Minotauro": ["Ponta de Chifre Bruto", "Tendão Muscular Robusto"],
  // Tier 8
  "Golem de Pedra": ["Núcleo Sísmico", "Pedaço de Rocha Viva"],
  "Ghoul": ["Garra Paralisante", "Carne Pútrida Concentrada"],
  "Lich": ["Fragmento de Filactéria", "Ectoplasma Puro"],
  // Tier 9
  "Titã": ["Fragmento de Músculo Pétreo", "Sangue de Colosso"],
  "Banshee": ["Véu Espectral", "Fragmento de Lamento"],
  "Demônio Menor": ["Chifre Farpado Infernal", "Brasa Abissal"],
  // Tier 10
  "Abominação": ["Amálgama de Carne Costurada", "Osso Retorcido"],
  "ArquLich": ["Pó de Alma Condensada", "Runa de Morte Selada"],
  "Súcubo": ["Asa Membranosa Carmesim", "Feromônio Concentrado"],
  // Bosses
  "Dragão": ["Escama Dracônica Ancestral", "Dente de Dragão Primordial"],
  "Hidra": ["Sangue Corrosivo Mutável", "Couro de Hidra"],
  "Serpente de Fogo": ["Escama de Magma", "Órgão Ígneo"],
  "Servo das Sombras": ["Véu do Vazio", "Núcleo de Trevas"],
  "Centopeia Anciã": ["Placa Quitinosa Ancestral", "Mandíbula Venenosa"],

  // ═══ MASMORRA ANTIGA (criaturas novas) ═══════════════════════════════
  "Rato Gigante": ["Couro Rasgado", "Dente Quebrado"],
  "Goblin Escoteiro": ["Orelha Pontuda", "Tendão Fino"],
  "Aranha das Ruínas": ["Tendão Fino", "Glândula de Raiva"],
  "Esqueleto Arqueiro": ["Fragmento de Osso Denso", "Tendão Fino"],
  "Gosma Ácida": ["Resíduo de Alquimia", "Núcleo Biológico Instável"],
  "Lobo das Cavernas": ["Garra das Sombras", "Pelo Umbrático"],
  "Mímico": ["Pelo Misto Impregnado", "Ferrão de Serpente"],
  "Esqueleto Guerreiro": ["Fragmento de Osso Denso", "Rebite Encantado"],
  "Golem de Pedra Menor": ["Cascalho Endurecido", "Lasca de Granito Rúnico"],
  "Bandido": ["Essência Sulfurosa", "Couro Rasgado"],
  "Cavaleiro Caído": ["Fragmento de Rosário Profano", "Placa de Ferro Assombrada"],
  "Armadura Pesada": ["Placa de Ferro Assombrada", "Rebite Encantado"],
  "Troll Ancião": ["Couro Pedregoso", "Sangue Regenerativo Puro"],
  "Cavaleiro Corrompido": ["Cinzas Sacrílegas", "Pedaço de Capa Sombria"],
  "Titã Menor": ["Fragmento de Músculo Pétreo", "Cascalho Endurecido"],
  "Dragão das Ruínas Menor": ["Cauda Farpada", "Essência Sulfurosa"],
  "Elemental de Pedra": ["Pedaço de Rocha Viva", "Núcleo Sísmico"],
  "Guarda Real Corrompido": ["Placa de Ferro Assombrada", "Cinzas Sacrílegas"],
  "Guarda Real Esqueleto": ["Fragmento de Osso Denso", "Placa de Ferro Assombrada"],
  "Behemoth": ["Carapaça Quirina", "Líquido Digestivo Corrosivo"],
  "Golem de Ferro": ["Núcleo Sísmico", "Rebite Encantado"],
  // Chefes da Masmorra Antiga
  "Rei dos Goblins": ["Couro Rasgado", "Sangue Regenerativo Menor"],
  "Troll Chefe": ["Sangue Regenerativo Menor", "Dente Quebrado"],
  "Rainha Aranha": ["Seda Pegajosa Reforçada", "Glândula de Neurotoxina"],
  "Campeão Caído": ["Placa de Ferro Assombrada", "Fragmento de Rosário Profano"],
  "Golem Guardião": ["Lasca de Granito Rúnico", "Cascalho Endurecido"],
  "Rei Perdido": ["Faixas Rituais Secas", "Poeira de Embalsamamento"],
  "Minotauro Furioso": ["Ponta de Chifre Bruto", "Tendão Muscular Robusto"],
  "Titã de Pedra": ["Fragmento de Músculo Pétreo", "Núcleo Sísmico"],
  "Dragão das Ruínas": ["Escama Dracônica Ancestral", "Dente de Dragão Primordial"],
  "Senhor da Masmorra": ["Selo do Senhor da Masmorra", "Runa de Morte Selada"],

  // ═══ MONTANHA DE GELO ════════════════════════════════════════════════
  "Lobo Ártico": ["Pelo Ártico", "Presa Canina"],
  "Morcego de Gelo": ["Asa de Quiróptero", "Cristal de Gelo Bruto"],
  "Goblin do Gelo": ["Orelha Pontuda", "Pelo Ártico"],
  "Esqueleto de Gelo": ["Fragmento de Osso Denso", "Cristal de Gelo Bruto"],
  "Elemental de Gelo Menor": ["Cristal de Gelo Bruto", "Núcleo Glacial"],
  "Troll Congelado": ["Chifre Congelado", "Sangue Regenerativo Puro"],
  "Aranha de Gelo": ["Seda Pegajosa Reforçada", "Cristal de Gelo Bruto"],
  "Golem de Gelo": ["Núcleo Glacial", "Cascalho Endurecido"],
  "Espectro do Frio": ["Véu Espectral", "Cristal de Gelo Bruto"],
  "Yeti": ["Pelo Ártico", "Chifre Congelado"],
  "Serpente de Gelo": ["Escama de Serpente Venenosa", "Núcleo Glacial"],
  "Cavaleiro do Inverno": ["Placa de Ferro Assombrada", "Núcleo Glacial"],
  "Wyrm de Gelo": ["Núcleo Glacial", "Lágrima de Permafrost"],
  "Elemental de Gelo": ["Núcleo Glacial", "Lágrima de Permafrost"],
  "Gigante de Gelo": ["Fragmento de Músculo Pétreo", "Lágrima de Permafrost"],
  "Lich do Gelo": ["Fragmento de Filactéria", "Lágrima de Permafrost"],
  "Valquíria Congelada": ["Véu Espectral", "Lágrima de Permafrost"],
  "Titã do Gelo": ["Sangue de Colosso", "Lágrima de Permafrost"],
  // Chefes da Montanha de Gelo
  "Alfa dos Lobos Árticos": ["Pelo Ártico", "Presa Canina"],
  "Troll Ancião Congelado": ["Chifre Congelado", "Sangue Regenerativo Puro"],
  "Rainha das Aranhas de Gelo": ["Glândula de Neurotoxina", "Núcleo Glacial"],
  "Golem Cristalino": ["Núcleo Glacial", "Núcleo Sísmico"],
  "Yeti Patriarca": ["Chifre Congelado", "Pelo Ártico"],
  "Cavaleiro do Inverno Eterno": ["Núcleo Glacial", "Placa de Ferro Assombrada"],
  "Hidra de Gelo": ["Couro de Hidra", "Lágrima de Permafrost"],
  "Gigante de Gelo Ancestral": ["Sangue de Colosso", "Lágrima de Permafrost"],
  "Lich do Permafrost": ["Fragmento de Filactéria", "Lágrima de Permafrost"],
  "Dragão de Gelo": ["Coração do Dragão de Gelo", "Escama Dracônica Ancestral"],

  // ═══ REINO DAS CHAMAS ════════════════════════════════════════════════
  "Salamandra Menor": ["Escama Calcinada", "Brasa Viva"],
  "Morcego de Fogo": ["Asa de Quiróptero", "Brasa Viva"],
  "Goblin do Fogo": ["Orelha Pontuda", "Essência Sulfurosa"],
  "Elemental de Fogo Menor": ["Brasa Viva", "Núcleo de Magma"],
  "Lagarto de Lava": ["Escama Calcinada", "Essência Sulfurosa"],
  "Cavaleiro Flamejante": ["Placa de Ferro Assombrada", "Brasa Viva"],
  "Fênix Menor": ["Pena de Fênix", "Brasa Viva"],
  "Cão Infernal": ["Presa Canina", "Essência Sulfurosa"],
  "Golem de Magma": ["Núcleo de Magma", "Cascalho Endurecido"],
  "Demônio de Fogo": ["Chifre Farpado Infernal", "Cauda Farpada"],
  "Serpente de Lava": ["Escama de Serpente Venenosa", "Núcleo de Magma"],
  "Efreet": ["Brasa Abissal", "Núcleo de Magma"],
  "Fênix": ["Pena de Fênix", "Brasa Abissal"],
  "Titã do Vulcão": ["Sangue de Colosso", "Núcleo de Magma"],
  "Quimera Flamejante": ["Pelo Misto Impregnado", "Ferrão de Serpente"],
  "Dragão de Fogo Menor": ["Escama de Magma", "Brasa Abissal"],
  "Senhor das Cinzas": ["Brasa Abissal", "Cinzas Sacrílegas"],
  "Efreet Ancião": ["Órgão Ígneo", "Brasa Abissal"],
  "Arauto do Inferno": ["Chifre Farpado Infernal", "Órgão Ígneo"],
  // Chefes do Reino das Chamas
  "Matriarca Salamandra": ["Escama Calcinada", "Brasa Viva"],
  "Golem de Magma Ancestral": ["Núcleo de Magma", "Núcleo Sísmico"],
  "Cavaleiro das Cinzas": ["Cinzas Sacrílegas", "Placa de Ferro Assombrada"],
  "Cerbero Flamejante": ["Chifre Farpado Infernal", "Essência Sulfurosa"],
  "Serpente de Lava Anciã": ["Escama de Magma", "Núcleo de Magma"],
  "Fênix Ancestral": ["Pena de Fênix", "Órgão Ígneo"],
  "Efreet Sultão": ["Órgão Ígneo", "Brasa Abissal"],
  "Titã Vulcânico": ["Sangue de Colosso", "Escama de Magma"],
  "Senhor do Inferno": ["Chifre Farpado Infernal", "Brasa Abissal"],
  "Dragão de Fogo": ["Coração do Dragão de Fogo", "Escama de Magma"],

  // ═══ REINO DAS TREVAS ════════════════════════════════════════════════
  "Sombra Rastejante": ["Fragmento de Sombra", "Ectoplasma Turvo"],
  "Morcego Sombrio": ["Asa de Quiróptero", "Fragmento de Sombra"],
  "Goblin das Trevas": ["Orelha Pontuda", "Fragmento de Sombra"],
  "Espectro Menor": ["Ectoplasma Turvo", "Véu Espectral"],
  "Vampiro Menor": ["Sangue Vampírico", "Pedaço de Capa Sombria"],
  "Esqueleto das Trevas": ["Fragmento de Osso Denso", "Fragmento de Sombra"],
  "Assassino Sombrio": ["Garra das Sombras", "Pedaço de Capa Sombria"],
  "Wraith": ["Véu Espectral", "Ectoplasma Puro"],
  "Pesadelo Vivo": ["Fragmento de Sombra", "Cristal de Alma"],
  "Vampiro Nobre": ["Presa de Sangue Nobre", "Sangue Vampírico"],
  "Cavaleiro da Escuridão": ["Placa de Ferro Assombrada", "Pedaço de Capa Sombria"],
  "Aranha Sombria": ["Seda Pegajosa Reforçada", "Glândula de Neurotoxina"],
  "Demônio das Sombras": ["Chifre Farpado Infernal", "Cristal de Alma"],
  "Lich das Trevas": ["Fragmento de Filactéria", "Cristal de Alma"],
  "Ceifador": ["Pó de Alma Condensada", "Cristal de Alma"],
  "Arquidemônio": ["Chifre Farpado Infernal", "Brasa Abissal"],
  "Devorador de Almas": ["Pó de Alma Condensada", "Cristal de Alma"],
  "Avatar das Trevas": ["Núcleo de Trevas", "Cristal de Alma"],
  "Eco Abissal": ["Fragmento de Sombra", "Ectoplasma Turvo"],
  // Chefes do Reino das Trevas
  "Alfa das Sombras": ["Pelo Umbrático", "Garra das Sombras"],
  "Conde Vampiro Menor": ["Sangue Vampírico", "Presa de Sangue Nobre"],
  "Necromante do Véu": ["Tinta Necromântica Seca", "Dedo Mumificado Encantado"],
  "Assassino Lorde": ["Garra das Sombras", "Pedaço de Capa Sombria"],
  "Rainha Banshee": ["Véu Espectral", "Fragmento de Lamento"],
  "Vampiro Ancestral": ["Presa de Sangue Nobre", "Sangue Vampírico"],
  "Aracne Sombria": ["Seda Pegajosa Reforçada", "Glândula de Neurotoxina"],
  "Lich Supremo": ["Fragmento de Filactéria", "Runa de Morte Selada"],
  "Arquidemônio Selado": ["Chifre Farpado Infernal", "Véu do Vazio"],
  "Senhor das Trevas": ["Coroa do Senhor das Trevas", "Núcleo de Trevas"],
};

/** Tabela de drops de uma criatura (com fallback temático para nomes sem tabela própria). */
export function getDropsDaCriatura(nomeInimigo: string): [string, string] {
  const tabela = tabelaDrops[nomeInimigo];
  if (tabela) return tabela;
  if (/(Gelo|Ártico|Frio|Yeti|Congelado|Permafrost|Cristalino|Inverno)/i.test(nomeInimigo)) return FALLBACK_GELO;
  if (/(Fogo|Lava|Flamejante|Infernal|Magma|Cinzas|Vulcão|Vulcânico|Salamandra|Fênix|Efreet)/i.test(nomeInimigo)) return FALLBACK_FOGO;
  if (/(Sombra|Trevas|Sombrio|Espectro|Pesadelo|Vampiro|Assassino|Banshee|Lich|Demônio|Alma|Ceifador|Wraith)/i.test(nomeInimigo)) return FALLBACK_TREVAS;
  return FALLBACK_GENERICO;
}

export function ehEssenciaDeChefe(nomeMaterial: string): boolean {
  return dropsDB[nomeMaterial]?.essencia === true;
}

/** Metadados do material no catálogo dropsDB (para o Diário do Explorador 2.0). */
export function getInfoMaterial(nomeMaterial: string): DropItem | null {
  return dropsDB[nomeMaterial] ?? null;
}

/** Lista todas as criaturas registradas em tabelaDrops que derrubam determinado material. */
export function obterFontesDoMaterial(nomeMaterial: string): string[] {
  const fontes: string[] = [];
  for (const [monstro, par] of Object.entries(tabelaDrops)) {
    if (par[0] === nomeMaterial || par[1] === nomeMaterial) {
      fontes.push(monstro);
    }
  }
  return fontes;
}

export function rolarDrops(nomeInimigo: string, luck: number): string[] {
  const chance = Math.min(0.85, 0.50 + luck * 0.01);
  const resultado: string[] = [];

  for (const item of getDropsDaCriatura(nomeInimigo)) {
    // Essências de chefes finais sempre caem (são a chave das Recompensas Exclusivas)
    if (ehEssenciaDeChefe(item) || Math.random() < chance) {
      resultado.push(item);
    }
  }

  return resultado;
}
