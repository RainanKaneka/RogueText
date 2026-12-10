import type { ExpeditionId, RoomDescription } from "./expeditions.js";

// =====================================================================
// CATÁLOGO DEDUTIVO DE SALAS (Fase 4.4 — 243 Salas Únicas)
//
// Leis de Game Design aplicadas a 100% das salas:
//   1. Zero emojis na prosa descritiva das portas.
//   2. Perspectiva antes da entrada (frestas, rastros, sons, odores, sombras e vestígios).
//   3. Lei 1:1 (Pista ⇄ Spawn): encontros simples dão pistas exclusivas daquela espécie;
//      encontros duplos descrevem obrigatoriamente a interação sensorial entre AMBAS as espécies.
//   4. Progressão geográfica em 3 Atos (Andares 1–3 Periferia, 4–7 Interior, 8–10 Santuário/Abismo).
// =====================================================================

export const allRoomDescriptions: Record<ExpeditionId, RoomDescription[]> = {
  // ═══════════════════════════════════════════════════════════════════
  // 1. MASMORRA ANTIGA (63 Salas)
  // Ato I (1–3): Entrada & Criptas Rasas | Ato II (4–7): Guarnição & Labirinto | Ato III (8–10): Fundações Reais
  // ═══════════════════════════════════════════════════════════════════
  ancient_dungeon: [
    // --- COMBATE COMUM (40 Salas: 4 por Andar) ---
    // Andar 1: Rato Gigante, Morcego Raivoso, Goblin
    { id: "ad_c1", andarMin: 1, andarMax: 1, texto: "O corredor inicial cheira a mofo e grãos estragados. Marcas de incisivos largos roeram a base da porta de madeira, e patas apressadas arranham as lajes atrás de sacos rasgados.", tipo: "combate", inimigosRelacionados: ["Rato Gigante"] },
    { id: "ad_c2", andarMin: 1, andarMax: 1, texto: "A abóbada adiante é alta e coberta de manchas escuras de guano. Guinchos agudos e o bater nervoso de asas membranosas ecoam sempre que a luz da sua lanterna toca o teto.", tipo: "combate", inimigosRelacionados: ["Morcego Raivoso"] },
    { id: "ad_c3", andarMin: 1, andarMax: 1, texto: "Pela fresta da porta, vê-se uma barricada torta de caixotes velhos e ossos chupados. Risadinhas estridentes e o tilintar de facas enferrujadas denunciam pequenos saqueadores de pele esverdeada.", tipo: "combate", inimigosRelacionados: ["Goblin"] },
    { id: "ad_c4", andarMin: 1, andarMax: 1, texto: "Na antiga despensa, roedores do tamanho de cães disputam carniça no piso enquanto vultos alados mergulham das vigas podres do teto, mordendo tudo que se aproxima.", tipo: "combate", inimigosRelacionados: ["Rato Gigante", "Morcego Raivoso"] },

    // Andar 2: Goblin Escoteiro, Pequeno Troll, Aranha das Ruínas
    { id: "ad_c5", andarMin: 2, andarMax: 2, texto: "Fios finos de alarme feitos com tripa seca cruzam o corredor na altura da canela. Atrás de um pilar rachado, uma silhueta baixa pintada com carvão espreita de adaga em punho.", tipo: "combate", inimigosRelacionados: ["Goblin Escoteiro"] },
    { id: "ad_c6", andarMin: 2, andarMax: 2, texto: "Um fedor azedo de suor e musgo úmido domina a galeria estreita. Sulcos fundos rasgam a argamassa na altura do ombro, acompanhados por uma respiração gutural pesada e faminta.", tipo: "combate", inimigosRelacionados: ["Pequeno Troll"] },
    { id: "ad_c7", andarMin: 2, andarMax: 2, texto: "Cortinas densas de seda pegajosa vedam os arcos de pedra. No centro da teia principal, pequenos casulos ainda estremecem enquanto patas articuladas tamborilam na escuridão.", tipo: "combate", inimigosRelacionados: ["Aranha das Ruínas"] },
    { id: "ad_c8", andarMin: 2, andarMax: 2, texto: "Pedras afiadas foram empilhadas sobre dois nichos opostos do corredor. Cochichos rápidos em língua gutural trocam sinais de emboscada entre dois batedores escondidos.", tipo: "combate", inimigosRelacionados: ["Goblin Escoteiro", "Goblin Escoteiro"] },

    // Andar 3: Esqueleto, Zumbi, Aranha Gigante
    { id: "ad_c9", andarMin: 3, andarMax: 3, texto: "Sarcófagos abertos ladeiam a galeria mortuária. O estalar seco de ossos contra pedra anuncia sentinelas sem carne que marcham arrastando lâminas oxidadas.", tipo: "combate", inimigosRelacionados: ["Esqueleto"] },
    { id: "ad_c10", andarMin: 3, andarMax: 3, texto: "Um cheiro doce e nauseante de putrefação escapa da câmara vizinha. Passos trôpegos e gemidos ocos denunciam cadáveres inchados vagando no escuro.", tipo: "combate", inimigosRelacionados: ["Zumbi"] },
    { id: "ad_c11", andarMin: 3, andarMax: 3, texto: "Cabos de teia grossos como cordas navais sustentam carcaças inteiras sob o teto rachado. Oito olhos negros refletem sua luz a partir de uma toca escavada entre as tumbas.", tipo: "combate", inimigosRelacionados: ["Aranha Gigante"] },
    { id: "ad_c12", andarMin: 3, andarMax: 3, texto: "Valas comuns foram violadas num ossuário subterrâneo: o tilintar rígido de costelas armadas se mistura ao arrastar úmido e lento de corpos em decomposição.", tipo: "combate", inimigosRelacionados: ["Esqueleto", "Zumbi"] },

    // Andar 4: Armadura Viva, Esqueleto Arqueiro, Gosma Ácida
    { id: "ad_c13", andarMin: 4, andarMax: 4, texto: "No arsenal da antiga guarnição, pedestais vazios exibem marcas recentes de botas metálicas. Um conjunto oco de placas de ferro range as juntas e ergue uma espada sem ninguém dentro.", tipo: "combate", inimigosRelacionados: ["Armadura Viva"] },
    { id: "ad_c14", andarMin: 4, andarMax: 4, texto: "Seteiras estreitas dominam um mezanino de pedra ao fundo da sala. Hastes emplumadas repousam prontas em arcos recurvos segurados por dedos brancos de puro osso.", tipo: "combate", inimigosRelacionados: ["Esqueleto Arqueiro"] },
    { id: "ad_c15", andarMin: 4, andarMax: 4, texto: "O calçamento deste túnel está dissolvido em sulcos fumegantes e cheira a vinagre químico. Uma massa translúcida esverdeada desliza pelas frestas digerindo ferro e rocha.", tipo: "combate", inimigosRelacionados: ["Gosma Ácida"] },
    { id: "ad_c16", andarMin: 4, andarMax: 4, texto: "Um fosso borbulhante de limo corrosivo bloqueia o piso térreo, enquanto lá no alto de uma passarela intacta ouve-se o estalo seco de cordas de arco esticadas por mãos ossudas.", tipo: "combate", inimigosRelacionados: ["Gosma Ácida", "Esqueleto Arqueiro"] },

    // Andar 5: Gárgula, Lobo das Cavernas, Mímico
    { id: "ad_c17", andarMin: 5, andarMax: 5, texto: "Poeira de granito fresco cai de um pedestal vazio junto à cornija. Lá em cima, uma escultura alada de garras curvas muda sutilmente de posição quando você pisca.", tipo: "combate", inimigosRelacionados: ["Gárgula"] },
    { id: "ad_c18", andarMin: 5, andarMax: 5, texto: "A alvenaria cede lugar a uma gruta úmida repleta de fêmures estilhaçados. Rosnados baixos reverberam nas paredes enquanto predadores de pelagem cinzenta farejam o ar.", tipo: "combate", inimigosRelacionados: ["Lobo das Cavernas"] },
    { id: "ad_c19", andarMin: 5, andarMax: 5, texto: "No meio de uma sala estranhamente limpa repousa uma arca ferrada em ouro — mas a madeira respira de leve e um fio de saliva viscosa escorre pela fechadura.", tipo: "combate", inimigosRelacionados: ["Mímico"] },
    { id: "ad_c20", andarMin: 5, andarMax: 5, texto: "Dois pilares gêmeos sustentam uma ponte interna coberta de lascas de pedra. No topo de cada coluna, figuras esculpidas com asas dobradas abrem os olhos ao mesmo tempo.", tipo: "combate", inimigosRelacionados: ["Gárgula", "Gárgula"] },

    // Andar 6: Esqueleto Guerreiro, Golem de Pedra Menor, Bandido
    { id: "ad_c21", andarMin: 6, andarMax: 6, texto: "Num pátio de armas subterrâneo, passos cadenciados ecoam em disciplina militar. Crânios sob elmos amassados mantêm escudos erguidos e espadas prontas em guarda.", tipo: "combate", inimigosRelacionados: ["Esqueleto Guerreiro"] },
    { id: "ad_c22", andarMin: 6, andarMax: 6, texto: "Lajes gravadas com selos geométricos cercam pequenos autômatos esculpidos em basalto. Ao menor tremor no piso, linhas azuladas acendem nas fendas de seus peitos rochosos.", tipo: "combate", inimigosRelacionados: ["Golem de Pedra Menor"] },
    { id: "ad_c23", andarMin: 6, andarMax: 6, texto: "Fumaça de tabaco barato e cheiro de vinho derramado escapam sob a porta. Vozes humanas discutem a divisão de moedas roubadas enquanto bestas são engatilhadas.", tipo: "combate", inimigosRelacionados: ["Bandido"] },
    { id: "ad_c24", andarMin: 6, andarMax: 6, texto: "Mesas viradas formam trincheiras num refeitório tomado por mercenários renegados. Dois homens de capas sujas vigiam a entrada com facas afiadas e sacos de pilhagem aos pés.", tipo: "combate", inimigosRelacionados: ["Bandido", "Bandido"] },

    // Andar 7: Cavaleiro Caído, Minotauro, Armadura Pesada
    { id: "ad_c25", andarMin: 7, andarMax: 7, texto: "Diante de um estandarte rasgado da antiga coroa, um guerreiro em cota enegrecida permanece ajoelhado. Uma luz fria arde sob seu visor fechado quando sua mão aperta o punho da espada.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Caído"] },
    { id: "ad_c26", andarMin: 7, andarMax: 7, texto: "Corredores em zigue-zague exibem colunas rachadas por impactos brutais na altura do peito. O bufar quente de narinas taurinas precede o trote pesado de cascos sobre a pedra.", tipo: "combate", inimigosRelacionados: ["Minotauro"] },
    { id: "ad_c27", andarMin: 7, andarMax: 7, texto: "O chão afunda levemente sob o peso de couraças maciças de aço real animadas por runas antigas. O arrastar de seus montantes levanta faíscas laranjas no escuro.", tipo: "combate", inimigosRelacionados: ["Armadura Pesada"] },
    { id: "ad_c28", andarMin: 7, andarMax: 7, texto: "Na encruzilhada do labirinto interno, marcas profundas de chifres dividem a parede com juramentos gravados a espada: o trote furioso de cascos avança ao lado da marcha solene de um espadachim espectral.", tipo: "combate", inimigosRelacionados: ["Minotauro", "Cavaleiro Caído"] },

    // Andar 8: Golem de Pedra, Troll Ancião, Cavaleiro Corrompido
    { id: "ad_c29", andarMin: 8, andarMax: 8, texto: "Um arco monumental é bloqueado por um colosso lapidado em granito maciço de três metros. Runas douradas pulsam sob o musgo de seu torso a cada vibração no corredor.", tipo: "combate", inimigosRelacionados: ["Golem de Pedra"] },
    { id: "ad_c30", andarMin: 8, andarMax: 8, texto: "Ossos largos quebrados ao meio e peles curtidas pendem de uma caverna escavada nas fundações. Lá dentro, uma fera corcunda coberta de cicatrizes antigas fecha feridas abertas diante dos seus olhos.", tipo: "combate", inimigosRelacionados: ["Troll Ancião"] },
    { id: "ad_c31", andarMin: 8, andarMax: 8, texto: "Vapores violetas escorrem das juntas de um campeão de placas negras parado no corredor real. Sua lâmina goteja energia profana e entoa sussurros de traição.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Corrompido"] },
    { id: "ad_c32", andarMin: 8, andarMax: 8, texto: "Na antecâmara do antigo regente, uma névoa púrpura envolve um espadachim de armadura profanada que pousa a mão enluvada sobre um colosso de granito rúnico, despertando-o.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Corrompido", "Golem de Pedra"] },

    // Andar 9: Titã Menor, Dragão das Ruínas Menor, Elemental de Pedra
    { id: "ad_c33", andarMin: 9, andarMax: 9, texto: "Colunas grossas como troncos seculares sustentam um salão ciclópico. Encostado nelas, um humanóide gigantesco de pele cinzenta e músculos pétreos desperta fazendo cair poeira do teto.", tipo: "combate", inimigosRelacionados: ["Titã Menor"] },
    { id: "ad_c34", andarMin: 9, andarMax: 9, texto: "Marcas fundas de garras répteis contornam o topo de um obelisco tombado e o ar cheira a ozônio e fuligem. Duas pupilas fendidas brilham entre asas escamosas cor de ardósia.", tipo: "combate", inimigosRelacionados: ["Dragão das Ruínas Menor"] },
    { id: "ad_c35", andarMin: 9, andarMax: 9, texto: "Pedregulhos soltos levitam a poucos centímetros do chão, girando em órbita lenta ao redor de um núcleo mineral incandescente que pulsa como um coração telúrico.", tipo: "combate", inimigosRelacionados: ["Elemental de Pedra"] },
    { id: "ad_c36", andarMin: 9, andarMax: 9, texto: "Num fosso aberto até a rocha-mãe, passos descomunais de um gigante primordial ressoam enquanto fragmentos de rocha flutuam em espiral ao redor de um núcleo cristalino vivo.", tipo: "combate", inimigosRelacionados: ["Titã Menor", "Elemental de Pedra"] },

    // Andar 10: Guarda Real Corrompido, Behemoth, Golem de Ferro
    { id: "ad_c37", andarMin: 10, andarMax: 10, texto: "Tapetes reais rasgados levam a sentinelas de elite em armaduras negras com o brasão riscado da coroa. Nenhum deles respira, mas suas alabardas se alinham em silêncio absoluto.", tipo: "combate", inimigosRelacionados: ["Guarda Real Corrompido"] },
    { id: "ad_c38", andarMin: 10, andarMax: 10, texto: "Elos de correntes grossas como braços jazem partidos numa arena subterrânea. Uma besta quadrúpede monstruosa mastiga pilares quebrados enquanto saliva ácida abre buracos nas lajes.", tipo: "combate", inimigosRelacionados: ["Behemoth"] },
    { id: "ad_c39", andarMin: 10, andarMax: 10, texto: "O calor residual de uma fornalha arcana ilumina engrenagens e um sentinela blindado em ferro polido sem uma única mancha de ferrugem, bloqueando o corredor selado.", tipo: "combate", inimigosRelacionados: ["Golem de Ferro"] },
    { id: "ad_c40", andarMin: 10, andarMax: 10, texto: "Diante do último portão real, um carcereiro de manto negro e brasão profanado marcha ao compasso metálico e ensurdecedor de um autômato maciço de ferro puro.", tipo: "combate", inimigosRelacionados: ["Guarda Real Corrompido", "Golem de Ferro"] },

    // --- ELITE (7 Salas) ---
    { id: "ad_e0", andarMin: 1, andarMax: 2, texto: "De um salão de banquetes revirado vêm ordens urradas e risadas agudas: um bruto musculoso de couro esverdeado brande uma clava enorme escoltado por um batedor pintado para guerra.", tipo: "elite", inimigosRelacionados: ["Pequeno Troll", "Goblin Escoteiro"], dificuldade: 1.5 },
    { id: "ad_e0b", andarMin: 3, andarMax: 4, texto: "Uma capela fortificada exibe placas de ferro vazias cruzando alabardas no altar, enquanto do coro superior um atirador de ossos brancos mantém a flecha apontada para a entrada.", tipo: "elite", inimigosRelacionados: ["Armadura Viva", "Esqueleto Arqueiro"], dificuldade: 1.5 },
    { id: "ad_e1", andarMin: 5, andarMax: 7, texto: "Atrás de grades entortadas a cabeçadas, o chão estremece sob o impacto duplo de cascos pesados e bufos enfurecidos ecoando em uníssono pelo corredor.", tipo: "elite", inimigosRelacionados: ["Minotauro", "Minotauro"], dificuldade: 1.5 },
    { id: "ad_e2", andarMin: 6, andarMax: 8, texto: "Um arco rúnico brilha em azul intenso no salão central: ao seu redor, tanto um colosso de granito quanto uma sentinela menor de basalto racham a crosta de poeira e despertam juntos.", tipo: "elite", inimigosRelacionados: ["Golem de Pedra", "Golem de Pedra Menor"], dificuldade: 1.5 },
    { id: "ad_e3", andarMin: 8, andarMax: 9, texto: "No topo de uma torre interna sem teto, fumaça quente escapa entre escamas draconianas empoleiradas sobre o arco, vigiadas mais abaixo por uma escultura alada de granito vivo.", tipo: "elite", inimigosRelacionados: ["Dragão das Ruínas Menor", "Gárgula"], dificuldade: 1.6 },
    { id: "ad_e4", andarMin: 9, andarMax: 10, texto: "Na sala de comando da guarda real, névoa púrpura escorre de um oficial juramentado às trevas flanqueado pelo ranger implacável de uma couraça maciça de aço encantado.", tipo: "elite", inimigosRelacionados: ["Guarda Real Corrompido", "Armadura Pesada"], dificuldade: 1.5 },
    { id: "ad_e5", andarMin: 9, andarMax: 10, texto: "Na oficina mestra das fundações, rochas em órbita alimentam uma fornalha rúnica enquanto um gigante blindado em ferro polido dá um passo pesado para proteger o núcleo.", tipo: "elite", inimigosRelacionados: ["Golem de Ferro", "Elemental de Pedra"], dificuldade: 1.6 },

    // --- TESOURO (5 Salas) ---
    { id: "ad_t1", texto: "Uma corrente de ar seco sopra por trás de uma tapeçaria mofada, revelando uma alcova secreta onde repousa um baú ferrado intocado pela poeira dos séculos.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "ad_t2", texto: "Um pequeno oratório esquecido exibe oferendas antigas e um cofre cerimonial sobre o altar de mármore, sem qualquer rastro de predadores ao redor.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "ad_t3", texto: "Mochilas de couro e caixotes lacrados de uma expedição antiga jazem empilhados num quarto trancado por dentro; os donos se foram, mas os suprimentos permanecem.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "ad_t4", texto: "Atrás de um filete de água subterrânea que escorre pelas pedras, um reflexo dourado denuncia um caixote militar selado com cera real.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "ad_t5", texto: "Na sala do antigo intendente, o mecanismo de um cofre de parede cedeu à ferrugem, deixando entreabertas prateleiras com relíquias guardadas.", tipo: "tesouro", inimigosRelacionados: [] },

    // --- FOGUEIRA (4 Salas) ---
    { id: "ad_fog1", texto: "Uma guarita lateral abrigada de correntes de ar guarda lenha seca empilhada dentro de um círculo de pedras — um refúgio seguro para acender fogo e recobrar o fôlego.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "ad_fog2", texto: "Água limpa borbulha de uma bica esculpida num jardim claustro subterrâneo. O silêncio calmo do recinto convida a enfaixar feridas e descansar.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "ad_fog3", texto: "Um calor suave e constante sobe de uma fenda termal no piso de lajotas antigas, mantendo o aposento seco e distante dos ruídos da masmorra.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "ad_fog4", texto: "Brasas recentes ainda brilham sob cinzas brancas num acampamento protegido por grades baixas, com toras extras deixadas ao lado para quem viesse depois.", tipo: "fogueira", inimigosRelacionados: [] },

    // --- ALTAR (4 Salas) ---
    { id: "ad_alt1", texto: "Um pedestal de obsidiana manchado de carmesim seco pulsa em silêncio no centro de uma câmara octogonal; sussurros antigos prometem vigor em troca de sacrifício.", tipo: "altar", inimigosRelacionados: [] },
    { id: "ad_alt2", texto: "Uma efígie de pedra com palmas estendidas ocupa o fundo de uma cripta ritual. O ar vibra com a presença de um pacto antigo aguardando sangue ou devoção.", tipo: "altar", inimigosRelacionados: [] },
    { id: "ad_alt3", texto: "Círculos geométricos gravados a cinzel convergem para uma pira de chamas frias e escuras que parecem pesar sua ambição.", tipo: "altar", inimigosRelacionados: [] },
    { id: "ad_alt4", texto: "Velas negras queimam sem derreter ao redor de um relicário profanado, emanando uma oferta silenciosa de poder imediato por um preço permanente.", tipo: "altar", inimigosRelacionados: [] },

    // --- BOSS (3 Salas) ---
    { id: "ad_b1", texto: "Portões duplos de ferro batido foram escancarados diante de um salão monumental; do escuro além das colunas emana a presença imóvel do senhor deste andar.", tipo: "boss", inimigosRelacionados: [] },
    { id: "ad_b2", texto: "O corredor desemboca numa arena abobadada marcada por armas quebradas de dezenas de incursores — um compasso pesado ao fundo anuncia o guardião da passagem.", tipo: "boss", inimigosRelacionados: [] },
    { id: "ad_b3", texto: "Estandartes antigos pendem sobre uma escadaria larga onde o ar pesa como chumbo. Nenhuma criatura menor ousa cruzar o limiar do covil à sua frente.", tipo: "boss", inimigosRelacionados: [] },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // 2. MONTANHA DE GELO (60 Salas)
  // Ato I (1–3): Encosta Nevada & Geleiras Rasas
  // Ato II (4–7): Minas Soterradas & Bastião do Inverno
  // Ato III (8–10): Santuário dos Gigantes & Cume de Permafrost
  // ═══════════════════════════════════════════════════════════════════
  frost_mountain: [
    // --- COMBATE COMUM (40 Salas: 4 por Andar) ---
    // Andar 1: Lobo Ártico, Morcego de Gelo, Goblin do Gelo
    { id: "fm_c1", andarMin: 1, andarMax: 1, texto: "Pegadas largas de almofadas caninas cortam a neve fresca da encosta em formação de cerco, e um uivo curto responde do alto das rochas brancas.", tipo: "combate", inimigosRelacionados: ["Lobo Ártico"] },
    { id: "fm_c2", andarMin: 1, andarMax: 1, texto: "Sob a saliência de uma gruta rasa na trilha, pingentes de geada balançam com o bater rápido de asas pequenas que exalam lufadas brancas de ar congelante.", tipo: "combate", inimigosRelacionados: ["Morcego de Gelo"] },
    { id: "fm_c3", andarMin: 1, andarMax: 1, texto: "Peles mal costuradas e lanças feitas com lascas de estalactite cercam uma trincheira na neve, de onde partem risadas roucas e baforadas de vapor.", tipo: "combate", inimigosRelacionados: ["Goblin do Gelo"] },
    { id: "fm_c4", andarMin: 1, andarMax: 1, texto: "Na boca de um abrigo contra o vento, um pequeno saqueador em couros grossos agita sua lança de gelo para espantar feras de pelagem branca que rosnam cercando sua presa.", tipo: "combate", inimigosRelacionados: ["Goblin do Gelo", "Lobo Ártico"] },

    // Andar 2: Esqueleto de Gelo, Elemental de Gelo Menor, Lobo Ártico
    { id: "fm_c5", andarMin: 2, andarMax: 2, texto: "Armas antigas despontam do banco de neve junto a ossadas revestidas por uma crosta cristalina azulada que estala ao se erguer para marchar.", tipo: "combate", inimigosRelacionados: ["Esqueleto de Gelo"] },
    { id: "fm_c6", andarMin: 2, andarMax: 2, texto: "Mesmo sem vento neste desfiladeiro fechado, flocos afiados giram sozinhos em espiral ao redor de um pequeno torso translúcido de gelo pulsante.", tipo: "combate", inimigosRelacionados: ["Elemental de Gelo Menor"] },
    { id: "fm_c7", andarMin: 2, andarMax: 2, texto: "Carcaças congeladas jazem semidevoradas entre pinheiros petrificados; dois pares de olhos amarelos acompanham seus passos camuflados na pelagem cor de neve.", tipo: "combate", inimigosRelacionados: ["Lobo Ártico", "Lobo Ártico"] },
    { id: "fm_c8", andarMin: 2, andarMax: 2, texto: "Num antigo posto de vigia congelado, guerreiros ossudos cobertos de geada avançam em meio a um pequeno redemoinho vivo de cristais flutuantes.", tipo: "combate", inimigosRelacionados: ["Esqueleto de Gelo", "Elemental de Gelo Menor"] },

    // Andar 3: Troll Congelado, Aranha de Gelo, Elemental de Gelo Menor
    { id: "fm_c9", andarMin: 3, andarMax: 3, texto: "A entrada de uma caverna na geleira exibe marcas brutais de punhos contra o gelo azul e o ronco úmido de um bruto enorme despertando da hibernação.", tipo: "combate", inimigosRelacionados: ["Troll Congelado"] },
    { id: "fm_c10", andarMin: 3, andarMax: 3, texto: "Fios translúcidos rígidos como vidro prateado cruzam a fenda estreita de parede a parede, vibrando sob as patas brancas de uma tecelã oculta no teto.", tipo: "combate", inimigosRelacionados: ["Aranha de Gelo"] },
    { id: "fm_c11", andarMin: 3, andarMax: 3, texto: "O espelho congelado de uma poça subterrânea racha em padrões geométricos enquanto um espírito feito de lascas glaciais se condensa sobre a superfície.", tipo: "combate", inimigosRelacionados: ["Elemental de Gelo Menor"] },
    { id: "fm_c12", andarMin: 3, andarMax: 3, texto: "Num túnel de gelo azulado, fios cristalinos de teia vibram no alto enquanto mais abaixo um gigante corcunda de couro esbranquiçado arranca gelo das paredes para abrir passagem.", tipo: "combate", inimigosRelacionados: ["Aranha de Gelo", "Troll Congelado"] },

    // Andar 4: Golem de Gelo, Troll Congelado, Espectro do Frio
    { id: "fm_c13", andarMin: 4, andarMax: 4, texto: "Nos trilhos soterrados de uma antiga galeria na montanha, blocos maciços de geleira lapidada com runas se encaixam formando um sentinela pesado.", tipo: "combate", inimigosRelacionados: ["Golem de Gelo"] },
    { id: "fm_c14", andarMin: 4, andarMax: 4, texto: "Ossos partidos estalam sob o peso de um colosso regenerativo de pele azulada que mastiga carne congelada entre vigas quebradas de madeira.", tipo: "combate", inimigosRelacionados: ["Troll Congelado"] },
    { id: "fm_c15", andarMin: 4, andarMax: 4, texto: "A chama da sua lanterna encolhe e fica azulada sem qualquer corrente de ar. Um lamento sussurrado atravessa a parede junto a uma silhueta pálida que não deixa pegadas na neve.", tipo: "combate", inimigosRelacionados: ["Espectro do Frio"] },
    { id: "fm_c16", andarMin: 4, andarMax: 4, texto: "Diante de um arco de mina congelado, o ranger maciço de um guardião esculpido em gelo puro é acompanhado por um vulto translúcido que flutua sugando o calor do corredor.", tipo: "combate", inimigosRelacionados: ["Golem de Gelo", "Espectro do Frio"] },

    // Andar 5: Yeti, Golem de Gelo, Serpente de Gelo
    { id: "fm_c17", andarMin: 5, andarMax: 5, texto: "Pegadas simiescas descomunais afundam na neve compacta diante de uma fenda larga, onde tufos de pelo branco grosso ficaram presos nas rochas afiadas.", tipo: "combate", inimigosRelacionados: ["Yeti"] },
    { id: "fm_c18", andarMin: 5, andarMax: 5, texto: "Pilares octogonais sustentam uma câmara de gelo polido; no centro, um autômato glacial com núcleo pulsante ergue punhos do tamanho de bigornas.", tipo: "combate", inimigosRelacionados: ["Golem de Gelo"] },
    { id: "fm_c19", andarMin: 5, andarMax: 5, texto: "Um sulco sinuoso e contínuo corta o banco de neve fresca de um lado ao outro do salão, acompanhado pelo sibilar sutil de escamas translúcidas deslizando sob a crosta.", tipo: "combate", inimigosRelacionados: ["Serpente de Gelo"] },
    { id: "fm_c20", andarMin: 5, andarMax: 5, texto: "Um urro gutural faz tremer a neve: um primata gigantesco de pelagem alva golpeia o chão tentando esmagar um réptil cristalino que serpenteia veloz entre os pilares.", tipo: "combate", inimigosRelacionados: ["Yeti", "Serpente de Gelo"] },

    // Andar 6: Cavaleiro do Inverno, Yeti, Espectro do Frio
    { id: "fm_c21", andarMin: 6, andarMax: 6, texto: "No pátio de um bastião incrustado na encosta alta, um guerreiro em armadura coberta de geada mantém postura impecável empunhando uma espada longa de gelo negro.", tipo: "combate", inimigosRelacionados: ["Cavaleiro do Inverno"] },
    { id: "fm_c22", andarMin: 6, andarMax: 6, texto: "Rochas partidas e escudos retorcidos marcam o território de uma fera peluda colossal que bate nos próprios ombros ao farejar intrusos na ponte nevada.", tipo: "combate", inimigosRelacionados: ["Yeti"] },
    { id: "fm_c23", andarMin: 6, andarMax: 6, texto: "Rostos agoniados parecem congelados sob o gelo das paredes desta capela alpina, enquanto uma névoa consciente paira no altar drenando todo vestígio de calor.", tipo: "combate", inimigosRelacionados: ["Espectro do Frio"] },
    { id: "fm_c24", andarMin: 6, andarMax: 6, texto: "Sobre a muralha gelada da fortaleza, o passo metálico de um espadachim de gelo negro avança envolto pelos lamentos flutuantes de uma alma penada da nevasca.", tipo: "combate", inimigosRelacionados: ["Cavaleiro do Inverno", "Espectro do Frio"] },

    // Andar 7: Wyrm de Gelo, Cavaleiro do Inverno, Elemental de Gelo
    { id: "fm_c25", andarMin: 7, andarMax: 7, texto: "A parede do salão foi perfurada por um túnel circular perfeito de três metros de diâmetro; placas escamosas sem asas raspam a rocha congelada lá dentro.", tipo: "combate", inimigosRelacionados: ["Wyrm de Gelo"] },
    { id: "fm_c26", andarMin: 7, andarMax: 7, texto: "Duas bandeiras endurecidas pelo inverno ladeiam uma ponte sobre um abismo azul-escuro, guardada pela lâmina imóvel de um paladino caído da geada.", tipo: "combate", inimigosRelacionados: ["Cavaleiro do Inverno"] },
    { id: "fm_c27", andarMin: 7, andarMax: 7, texto: "Uma tempestade furiosa ruge presa dentro de uma câmara fechada: lascas afiadas orbitam em alta velocidade uma figura imponente de puro cristal glacial.", tipo: "combate", inimigosRelacionados: ["Elemental de Gelo"] },
    { id: "fm_c28", andarMin: 7, andarMax: 7, texto: "Uma ponte glacial estremece enquanto um draco escavador sem asas emerge das fendas laterais, escoltado pelo vórtice cortante de uma entidade maior de cristal vivo.", tipo: "combate", inimigosRelacionados: ["Wyrm de Gelo", "Elemental de Gelo"] },

    // Andar 8: Gigante de Gelo, Wyrm de Gelo, Elemental de Gelo
    { id: "fm_c29", andarMin: 8, andarMax: 8, texto: "Os degraus deste santuário têm quase um metro de altura cada. Ao fundo, um soberano ancestral de pele azulada e barba de estalactites apoia um machado colossal no chão.", tipo: "combate", inimigosRelacionados: ["Gigante de Gelo"] },
    { id: "fm_c30", andarMin: 8, andarMax: 8, texto: "Avalanches internas bloquearam metade da galeria ciclópica, onde o corpo comprido e blindado de um réptil perfurador das geleiras se enrola entre colunas quebradas.", tipo: "combate", inimigosRelacionados: ["Wyrm de Gelo"] },
    { id: "fm_c31", andarMin: 8, andarMax: 8, texto: "O ar estala com agulhas de granizo suspensas que convergem num torso cristalino brilhante no centro de uma rotunda varrida pelo vento polar.", tipo: "combate", inimigosRelacionados: ["Elemental de Gelo"] },
    { id: "fm_c32", andarMin: 8, andarMax: 8, texto: "Num pátio colossal dos construtores antigos, as passadas trovejantes de um gigante barbado ressoam ao lado do rastejar pesado de um draco escavador de geleiras.", tipo: "combate", inimigosRelacionados: ["Gigante de Gelo", "Wyrm de Gelo"] },

    // Andar 9: Lich do Gelo, Gigante de Gelo, Valquíria Congelada
    { id: "fm_c33", andarMin: 9, andarMax: 9, texto: "Runas necromânticas brilham em azul-claro sobre um féretro de permafrost intacto, diante do qual um conjurador ressequido levita com um cajado incrustado de geada.", tipo: "combate", inimigosRelacionados: ["Lich do Gelo"] },
    { id: "fm_c34", andarMin: 9, andarMax: 9, texto: "Sob um arco de cinco metros esculpido na rocha viva do cume, um guardião mítico dos picos ergue um tronco petrificado como clava.", tipo: "combate", inimigosRelacionados: ["Gigante de Gelo"] },
    { id: "fm_c35", andarMin: 9, andarMax: 9, texto: "Penas brancas rígidas como metal caem de um parapeito elevado, onde uma guerreira alada em armadura prateada aponta sua lança do alto.", tipo: "combate", inimigosRelacionados: ["Valquíria Congelada"] },
    { id: "fm_c36", andarMin: 9, andarMax: 9, texto: "No templo superior da montanha, cânticos profanos de um arquimago cadavérico ecoam do altar enquanto uma sentinela alada de lança prateada plana sob a abóbada.", tipo: "combate", inimigosRelacionados: ["Lich do Gelo", "Valquíria Congelada"] },

    // Andar 10: Titã do Gelo, Lich do Gelo, Valquíria Congelada
    { id: "fm_c37", andarMin: 10, andarMax: 10, texto: "Acima da camada de nuvens, a própria encosta parece se erguer: uma montanha humanóide de permafrost milenar abre olhos brancos no meio da tempestade.", tipo: "combate", inimigosRelacionados: ["Titã do Gelo"] },
    { id: "fm_c38", andarMin: 10, andarMax: 10, texto: "Filactérias presas em colunas de gelo indestrutível pulsam num santuário gelado, alimentando o manto esfarrapado de um mestre morto-vivo do inverno.", tipo: "combate", inimigosRelacionados: ["Lich do Gelo"] },
    { id: "fm_c39", andarMin: 10, andarMax: 10, texto: "Na passarela estreita que leva à cratera final, o vento corta como aço ao redor de duas asas emplumadas de gelo e do brilho de uma lança celestial corrompida.", tipo: "combate", inimigosRelacionados: ["Valquíria Congelada"] },
    { id: "fm_c40", andarMin: 10, andarMax: 10, texto: "Diante do cume do dragão, um colosso primordial de puro gelo bloqueia a escadaria enquanto runas azuis de um conjurador cadavérico brilham às suas costas.", tipo: "combate", inimigosRelacionados: ["Titã do Gelo", "Lich do Gelo"] },

    // --- ELITE (6 Salas) ---
    { id: "fm_e1", andarMin: 1, andarMax: 2, texto: "Numa ravina sem saída manchada de sangue congelado, um saqueador veterano com lança de cristal açula uma fera lupina enorme de pelagem alva contra qualquer intruso.", tipo: "elite", inimigosRelacionados: ["Lobo Ártico", "Goblin do Gelo"], dificuldade: 1.5 },
    { id: "fm_e2", andarMin: 3, andarMax: 4, texto: "Dentro de uma gruta de estalactites azuis, um bruto regenerativo descomunal ruge sob uma abóbada totalmente tomada por cabos prateados de uma tecelã glacial.", tipo: "elite", inimigosRelacionados: ["Troll Congelado", "Aranha de Gelo"], dificuldade: 1.5 },
    { id: "fm_e3", andarMin: 5, andarMax: 6, texto: "No portão principal do bastião nevado, um espadachim de armadura negra cruza sua lâmina ao lado de um autômato maciço esculpido em geleira rúnica.", tipo: "elite", inimigosRelacionados: ["Cavaleiro do Inverno", "Golem de Gelo"], dificuldade: 1.5 },
    { id: "fm_e4", andarMin: 7, andarMax: 8, texto: "O piso de cristal treme num salão circular onde um guerreiro colossal dos picos antigos comanda uma tempestade viva de lascas glaciais afiadas.", tipo: "elite", inimigosRelacionados: ["Gigante de Gelo", "Elemental de Gelo"], dificuldade: 1.5 },
    { id: "fm_e5", andarMin: 8, andarMax: 10, texto: "Num terraço suspenso sobre o abismo branco, duas guerreiras de asas prateadas e lanças em riste montam guarda sincronizada sob o vendaval.", tipo: "elite", inimigosRelacionados: ["Valquíria Congelada", "Valquíria Congelada"], dificuldade: 1.5 },
    { id: "fm_e6", andarMin: 9, andarMax: 10, texto: "Na antecâmara sagrada do permafrost, o chão racha sob os pés de um titã de nevasca sólida flanqueado pelas runas letais de um lich ancestral.", tipo: "elite", inimigosRelacionados: ["Titã do Gelo", "Lich do Gelo"], dificuldade: 1.6 },

    // --- TESOURO (4 Salas) ---
    { id: "fm_t1", texto: "Sob a lâmina transparente de um pequeno lago subterrâneo congelado, o brilho nítido de um cofre antigo aparece a poucos centímetros da superfície.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "fm_t2", texto: "Uma tenda de exploradores preservada pelo frio seco guarda caixas de suprimentos e armas perfeitamente conservadas longe de qualquer rastro animal.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "fm_t3", texto: "Num nicho esculpido pelos antigos gigantes, oferendas metálicas e gemas azuis repousam intactas sobre um pedestal protegido da nevasca.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "fm_t4", texto: "Uma fenda estreita atrás de uma cortina de pingentes de gelo revela a bagagem selada de uma caravana perdida há gerações.", tipo: "tesouro", inimigosRelacionados: [] },

    // --- FOGUEIRA (4 Salas) ---
    { id: "fm_fog1", texto: "Vapor branco sobe de uma fonte termal escondida numa gruta de rocha escura; o ar úmido e quente derrete o gelo das suas roupas já na entrada.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "fm_fog2", texto: "Num abrigo de pedra construído por montanhistas antigos, brasas de carvão mineral ainda irradiam calor firme atrás de um quebra-vento.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "fm_fog3", texto: "Uma chaminé natural traz ar aquecido das profundezas vulcânicas sob a geleira, criando uma pequena câmara seca onde o frio não entra.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "fm_fog4", texto: "Tochas de resina pinheira e lenha resinosa foram deixadas prontas num posto de vigia selado contra o vento polar.", tipo: "fogueira", inimigosRelacionados: [] },

    // --- ALTAR (3 Salas) ---
    { id: "fm_alt1", texto: "Um monólito de gelo negro que não reflete sua imagem pulsa no silêncio absoluto; uma voz fria na mente oferece poder em troca de vitalidade.", tipo: "altar", inimigosRelacionados: [] },
    { id: "fm_alt2", texto: "Oferendas antigas permanecem congeladas diante de um totem esculpido em chifre colossal, emanando um pacto implacável das geleiras.", tipo: "altar", inimigosRelacionados: [] },
    { id: "fm_alt3", texto: "Sobre um círculo de runas azuis cravadas no permafrost, uma chama branca imóvel convida quem tiver coragem de pagar seu tributo.", tipo: "altar", inimigosRelacionados: [] },

    // --- BOSS (3 Salas) ---
    { id: "fm_b1", texto: "A trilha se abre numa cratera varrida por ventos cortantes; no centro do anfiteatro de gelo, uma respiração descomunal ergue nuvens de geada.", tipo: "boss", inimigosRelacionados: [] },
    { id: "fm_b2", texto: "Colunas de cristal partido cercam o platô que domina este andar. O gelo sob suas botas vibra com o despertar do guardião supremo do setor.", tipo: "boss", inimigosRelacionados: [] },
    { id: "fm_b3", texto: "Portões esculpidos pelos gigantes antigos jazem cobertos de geada espessa — além deles, a temperatura despenca diante do soberano local.", tipo: "boss", inimigosRelacionados: [] },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // 3. REINO DAS CHAMAS (60 Salas)
  // Ato I (1–3): Fronteira de Cinzas & Canais de Basalto
  // Ato II (4–7): Forjas de Obsidiana & Viadutos de Escória
  // Ato III (8–10): Garganta da Caldeira & Núcleo Vulcânico
  // ═══════════════════════════════════════════════════════════════════
  flame_kingdom: [
    // --- COMBATE COMUM (40 Salas: 4 por Andar) ---
    // Andar 1: Salamandra Menor, Morcego de Fogo, Goblin do Fogo
    { id: "fk_c1", andarMin: 1, andarMax: 1, texto: "Poças rasas de lama sulfurosa borbulham junto ao caminho de cinzas, onde rastros palmados úmidos de escamas fumegantes entram e saem das fendas quentes.", tipo: "combate", inimigosRelacionados: ["Salamandra Menor"] },
    { id: "fk_c2", andarMin: 1, andarMax: 1, texto: "De uma chaminé estreita no basalto descem fagulhas alaranjadas e o chiado rápido de pequenas asas em brasa circulando o teto escuro.", tipo: "combate", inimigosRelacionados: ["Morcego de Fogo"] },
    { id: "fk_c3", andarMin: 1, andarMax: 1, texto: "Cheiro forte de pólvora negra e gargalhadas histéricas vêm de trás de rochas chamuscadas, onde criaturas baixas malabarizam tochas e potes inflamáveis.", tipo: "combate", inimigosRelacionados: ["Goblin do Fogo"] },
    { id: "fk_c4", andarMin: 1, andarMax: 1, texto: "Num bolsão de cinzas quentes, um pequeno piromaníaco de orelhas pontudas cutuca uma poça fervente com sua tocha, irritando um anfíbio escamoso que cospe brasas de volta.", tipo: "combate", inimigosRelacionados: ["Goblin do Fogo", "Salamandra Menor"] },

    // Andar 2: Elemental de Fogo Menor, Salamandra Menor, Lagarto de Lava
    { id: "fk_c5", andarMin: 2, andarMax: 2, texto: "Pegadas derretidas brilham em vermelho-vivo sobre a pedra seca, seguindo uma labareda sem combustível que dança sozinha no centro do corredor.", tipo: "combate", inimigosRelacionados: ["Elemental de Fogo Menor"] },
    { id: "fk_c6", andarMin: 2, andarMax: 2, texto: "Pequenos jatos de enxofre aquecem um canal raso onde dois anfíbios de dorso incandescente estalam as línguas procurando presas.", tipo: "combate", inimigosRelacionados: ["Salamandra Menor", "Salamandra Menor"] },
    { id: "fk_c7", andarMin: 2, andarMax: 2, texto: "Marcas pesadas de cauda e garras grossas saem diretamente de um veio de magma pastoso; um réptil encouraçado repousa sobre a rocha vermelha como se fosse areia morna.", tipo: "combate", inimigosRelacionados: ["Lagarto de Lava"] },
    { id: "fk_c8", andarMin: 2, andarMax: 2, texto: "À margem de um rego incandescente, um réptil pesado de couro vulcânico aquece as escamas enquanto uma centelha viva de puro fogo rodopia sobre seu dorso.", tipo: "combate", inimigosRelacionados: ["Lagarto de Lava", "Elemental de Fogo Menor"] },

    // Andar 3: Cavaleiro Flamejante, Fênix Menor, Elemental de Fogo Menor
    { id: "fk_c9", andarMin: 3, andarMax: 3, texto: "Diante de um arco de obsidiana polida, o ar treme ao redor de uma armadura rubra em postura marcial cuja espada exala ondas de calor de fornalha.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Flamejante"] },
    { id: "fk_c10", andarMin: 3, andarMax: 3, texto: "No alto de colunas carbonizadas, um ninho de gravetos em brasa guarda penas douradas incandescentes e o pio agudo de uma jovem ave envolta em chamas.", tipo: "combate", inimigosRelacionados: ["Fênix Menor"] },
    { id: "fk_c11", andarMin: 3, andarMax: 3, texto: "Três línguas de fogo convergem numa silhueta crepitante que derrete os ladrilhos ao patrulhar uma passarela estreita sobre cinzas.", tipo: "combate", inimigosRelacionados: ["Elemental de Fogo Menor"] },
    { id: "fk_c12", andarMin: 3, andarMax: 3, texto: "Na guarita do portão vulcânico, um sentinela de placas em brasa mantém a guarda firme enquanto uma ave flamejante empoleira-se no estandarte de ferro acima dele.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Flamejante", "Fênix Menor"] },

    // Andar 4: Cão Infernal, Cavaleiro Flamejante, Golem de Magma
    { id: "fk_c13", andarMin: 4, andarMax: 4, texto: "Correntes derretidas pendem de um canil de ferro negro; rosnados graves soltam fagulhas entre presas enormes e pegadas caninas em brasa.", tipo: "combate", inimigosRelacionados: ["Cão Infernal"] },
    { id: "fk_c14", andarMin: 4, andarMax: 4, texto: "Num corredor de sentinelas juramentadas ao vulcão, o tilintar de grevas aquecidas ao rubro acompanha o brilho de um escudo gravado com chamas.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Flamejante"] },
    { id: "fk_c15", andarMin: 4, andarMax: 4, texto: "No centro de uma antiga fundição, escória derretida escorre pelos ombros de um colosso lento formado por placas de basalto e rocha líquida.", tipo: "combate", inimigosRelacionados: ["Golem de Magma"] },
    { id: "fk_c16", andarMin: 4, andarMax: 4, texto: "Um guerreiro de armadura incandescente patrulha o pátio das forjas segurando pela coleira de ferro em brasa uma fera canina gigantesca que fareja a porta.", tipo: "combate", inimigosRelacionados: ["Cavaleiro Flamejante", "Cão Infernal"] },

    // Andar 5: Demônio de Fogo, Golem de Magma, Serpente de Lava
    { id: "fk_c17", andarMin: 5, andarMax: 5, texto: "Gargalhadas cruéis em língua abissal e estalos de chicote flamejante ecoam de um salão marcado por chifres e garras carbonizadas nas colunas.", tipo: "combate", inimigosRelacionados: ["Demônio de Fogo"] },
    { id: "fk_c18", andarMin: 5, andarMax: 5, texto: "Cada impacto pesado no corredor adiante deixa poças pastosas de lava resfriando no chão — uma muralha ambulante de magma vivo bloqueia a galeria.", tipo: "combate", inimigosRelacionados: ["Golem de Magma"] },
    { id: "fk_c19", andarMin: 5, andarMax: 5, texto: "Ondas concêntricas agitam um poço de rocha fundida ao lado da trilha, de onde um corpo longo e anelado de magma puro ergue presas gotejantes.", tipo: "combate", inimigosRelacionados: ["Serpente de Lava"] },
    { id: "fk_c20", andarMin: 5, andarMax: 5, texto: "Sobre uma calha de fundição fervente, um autômato maciço de rocha derretida avança enquanto uma naja incandescente desliza pelos canais laterais de lava.", tipo: "combate", inimigosRelacionados: ["Golem de Magma", "Serpente de Lava"] },

    // Andar 6: Efreet, Demônio de Fogo, Fênix
    { id: "fk_c21", andarMin: 6, andarMax: 6, texto: "O ar cheira a incenso queimado e ozônio num salão de bronze fundido; a metade inferior de uma figura imponente é um ciclone de fogo mágico sem pernas.", tipo: "combate", inimigosRelacionados: ["Efreet"] },
    { id: "fk_c22", andarMin: 6, andarMax: 6, texto: "Corpos petrificados em cinza cercam um altar profano onde uma entidade chifruda do submundo afia garras envoltas em labaredas negras.", tipo: "combate", inimigosRelacionados: ["Demônio de Fogo"] },
    { id: "fk_c23", andarMin: 6, andarMax: 6, texto: "Uma claridade quase solar vaza pela abóbada rachada; o bater majestoso de asas douradas espalha uma chuva silenciosa de brasas que não se apagam.", tipo: "combate", inimigosRelacionados: ["Fênix"] },
    { id: "fk_c24", andarMin: 6, andarMax: 6, texto: "Entre colunas retorcidas de um templo vulcânico, um gênio envolto em redemoinho de chamas entoa conjurações ao lado de um demônio chifrudo sedento por combate.", tipo: "combate", inimigosRelacionados: ["Efreet", "Demônio de Fogo"] },

    // Andar 7: Titã do Vulcão, Efreet, Quimera Flamejante
    { id: "fk_c25", andarMin: 7, andarMax: 7, texto: "O viaduto de basalto treme em intervalos regulares; lá adiante, um gigante ancestral com veias de magma expostas sustenta o teto com os próprios ombros.", tipo: "combate", inimigosRelacionados: ["Titã do Vulcão"] },
    { id: "fk_c26", andarMin: 7, andarMax: 7, texto: "Miragens de calor distorcem um terraço adornado com brazeiros flutuantes que orbitam as mãos cruzadas de um nobre elemental do fogo.", tipo: "combate", inimigosRelacionados: ["Efreet"] },
    { id: "fk_c27", andarMin: 7, andarMax: 7, texto: "Um rugido leonino, um balido áspero e o sibilar de escamas ressoam da mesma garganta múltipla entre baforadas violentas que chamuscam o batente.", tipo: "combate", inimigosRelacionados: ["Quimera Flamejante"] },
    { id: "fk_c28", andarMin: 7, andarMax: 7, texto: "Na ponte larga sobre o mar de magma, as passadas sísmicas de um gigante vulcânico avançam lado a lado com o rugido triplo de uma fera híbrida envolta em fogo.", tipo: "combate", inimigosRelacionados: ["Titã do Vulcão", "Quimera Flamejante"] },

    // Andar 8: Dragão de Fogo Menor, Titã do Vulcão, Fênix
    { id: "fk_c29", andarMin: 8, andarMax: 8, texto: "Armaduras derretidas numa pilha de escória servem de leito para um réptil alado de escamas rubras que solta rolos densos de fumaça pelas narinas.", tipo: "combate", inimigosRelacionados: ["Dragão de Fogo Menor"] },
    { id: "fk_c30", andarMin: 8, andarMax: 8, texto: "Gêiseres irrompem a cada pisada de um colosso primordial de rocha e brasa que guarda a descida para a garganta da caldeira.", tipo: "combate", inimigosRelacionados: ["Titã do Vulcão"] },
    { id: "fk_c31", andarMin: 8, andarMax: 8, texto: "Sobre um arco suspenso acima da cratera, plumas de luz alaranjada iluminam o voo rasante de uma ave mítica renascida do fogo puro.", tipo: "combate", inimigosRelacionados: ["Fênix"] },
    { id: "fk_c32", andarMin: 8, andarMax: 8, texto: "Correntes térmicas escaldantes cruzam a abóbada da cratera: lá no alto, asas emplumadas de luz solar disputam o espaço aéreo com o sopro rubro de um jovem dragão.", tipo: "combate", inimigosRelacionados: ["Fênix", "Dragão de Fogo Menor"] },

    // Andar 9: Senhor das Cinzas, Dragão de Fogo Menor, Efreet Ancião
    { id: "fk_c33", andarMin: 9, andarMax: 9, texto: "Uma nuvem espessa de fuligem branca e fumaça sufocante precede a marcha de um comandante esquelético coroado por brasas escuras.", tipo: "combate", inimigosRelacionados: ["Senhor das Cinzas"] },
    { id: "fk_c34", andarMin: 9, andarMax: 9, texto: "Garras draconianas rasgaram o basalto deste balcão interno, onde um draco vermelho abre as asas e aquece a garganta num brilho alaranjado.", tipo: "combate", inimigosRelacionados: ["Dragão de Fogo Menor"] },
    { id: "fk_c35", andarMin: 9, andarMax: 9, texto: "Runas solares flutuam ao redor de um soberano ancestral dos gênios ígneos, cujos braceletes de ouro líquido pingam sem tocar o chão.", tipo: "combate", inimigosRelacionados: ["Efreet Ancião"] },
    { id: "fk_c36", andarMin: 9, andarMax: 9, texto: "Na necrópole da caldeira, um general esquelético envolto em fumaça tóxica aponta sua lâmina enquanto um draco de escamas rubras ruge ao seu flanco.", tipo: "combate", inimigosRelacionados: ["Senhor das Cinzas", "Dragão de Fogo Menor"] },

    // Andar 10: Arauto do Inferno, Senhor das Cinzas, Efreet Ancião
    { id: "fk_c37", andarMin: 10, andarMax: 10, texto: "Diante da última passarela sobre o núcleo do vulcão, um campeão demoníaco colossal apoia uma espada envolta em chamas brancas de pura perdição.", tipo: "combate", inimigosRelacionados: ["Arauto do Inferno"] },
    { id: "fk_c38", andarMin: 10, andarMax: 10, texto: "Cinzas caem como neve quente num átrio silencioso onde um regente cadavérico da fornalha ergue o cetro fumegante.", tipo: "combate", inimigosRelacionados: ["Senhor das Cinzas"] },
    { id: "fk_c39", andarMin: 10, andarMax: 10, texto: "Colunas de fogo azulado giram sob o comando de um arce-gênio milenar que flutua diante dos portões do trono vulcânico.", tipo: "combate", inimigosRelacionados: ["Efreet Ancião"] },
    { id: "fk_c40", andarMin: 10, andarMax: 10, texto: "A guarda final da cratera reúne a espada incandescente de um arauto abissal e os círculos de fogo arcano conjurados por um ancião dos efreets.", tipo: "combate", inimigosRelacionados: ["Arauto do Inferno", "Efreet Ancião"] },

    // --- ELITE (6 Salas) ---
    { id: "fk_e1", andarMin: 1, andarMax: 2, texto: "Num fosso cercado de barris fumegantes, um bombardeiro goblin agita tochas sobre o dorso encouraçado de um grande lagarto emergido da lava.", tipo: "elite", inimigosRelacionados: ["Goblin do Fogo", "Lagarto de Lava"], dificuldade: 1.5 },
    { id: "fk_e2", andarMin: 3, andarMax: 4, texto: "Portões de ferro em brasa guardam um pátio onde um espadachim de armadura rubra avança escoltado pelos latidos explosivos de um mastim infernal.", tipo: "elite", inimigosRelacionados: ["Cavaleiro Flamejante", "Cão Infernal"], dificuldade: 1.5 },
    { id: "fk_e3", andarMin: 5, andarMax: 6, texto: "Num trono secundário de obsidiana, um gênio envolto em ciclone ardente comanda um colosso maciço de magma derretido.", tipo: "elite", inimigosRelacionados: ["Efreet", "Golem de Magma"], dificuldade: 1.5 },
    { id: "fk_e4", andarMin: 7, andarMax: 8, texto: "A ponte sobre a caldeira estremece sob um gigante de veias incandescentes acompanhado pelo voo cegante de uma ave solar imortal.", tipo: "elite", inimigosRelacionados: ["Titã do Vulcão", "Fênix"], dificuldade: 1.5 },
    { id: "fk_e5", andarMin: 8, andarMax: 10, texto: "Dois senhores esqueléticos envoltos em mantos de cinza tóxica cruzam suas lâminas fumegantes diante de um arco selado a fogo.", tipo: "elite", inimigosRelacionados: ["Senhor das Cinzas", "Senhor das Cinzas"], dificuldade: 1.5 },
    { id: "fk_e6", andarMin: 9, andarMax: 10, texto: "O basalto racha sob a marcha de um arauto demoníaco de espada branca escoltado pelo sopro incandescente de um draco rubro.", tipo: "elite", inimigosRelacionados: ["Arauto do Inferno", "Dragão de Fogo Menor"], dificuldade: 1.6 },

    // --- TESOURO (4 Salas) ---
    { id: "fk_t1", texto: "Numa câmara resfriada de obsidiana vitrificada, lingotes nobres e um cofre forjado em metal refratário resistiram intactos ao calor externo.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "fk_t2", texto: "Sobre um pedestal cercado por canais secos de fundição, armas e frascos selados por antigos mestres ferreiros aguardam sem vigias.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "fk_t3", texto: "Uma abóbada protegida por runas térmicas conserva os espólios de guerreiros antigos longe da chuva de cinzas.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "fk_t4", texto: "Dentro de um cofre de basalto cuja tranca derreteu e cedeu, relíquias brilham intactas sobre almofadas de fibra mineral.", tipo: "tesouro", inimigosRelacionados: [] },

    // --- FOGUEIRA (4 Salas) ---
    { id: "fk_fog1", texto: "Uma câmara isolada por grossas paredes de pedra-pomes recebe uma brisa fresca de um duto subterrâneo e abriga uma pequena chama controlada para descanso.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "fk_fog2", texto: "Ao redor de uma forja adormecida de calor brando e estável, bancos de pedra longe da fumaça sulfurosa oferecem trégua segura ao corpo exausto.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "fk_fog3", texto: "Um surpreendente veio de água mineral fresca corre ao lado de brasas mansas numa gruta blindada contra o mormaço da caldeira.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "fk_fog4", texto: "Atrás de comportas pesadas de ferro negro, o ar é respirável e um braseiro sereno permite reorganizar equipamentos e recuperar forças.", tipo: "fogueira", inimigosRelacionados: [] },

    // --- ALTAR (3 Salas) ---
    { id: "fk_alt1", texto: "Uma bigorna ritual rachada ao meio pulsa com magma contido; sussurros na fumaça prometem temperar sua força pelo preço da própria carne.", tipo: "altar", inimigosRelacionados: [] },
    { id: "fk_alt2", texto: "Chamas imóveis cor de violeta ardem numa bacia de obsidiana, oferecendo um pacto ardente a quem ousar estender a mão.", tipo: "altar", inimigosRelacionados: [] },
    { id: "fk_alt3", texto: "Uma estátua vulcânica de olhos em brasa estende uma taça de cinzas vivas que ressoa com promessas antigas de poder e ruína.", tipo: "altar", inimigosRelacionados: [] },

    // --- BOSS (3 Salas) ---
    { id: "fk_b1", texto: "A passarela desemboca numa ilha de basalto cercada por lava fervente; ondas de calor avassaladoras anunciam o senhor que domina esta cratera.", tipo: "boss", inimigosRelacionados: [] },
    { id: "fk_b2", texto: "Colunas partidas de obsidiana formam uma arena aberta sob um teto rubro como um sol aprisionado — algo colossal se move no centro.", tipo: "boss", inimigosRelacionados: [] },
    { id: "fk_b3", texto: "O próprio vulcão parece prender a respiração diante dos portões derretidos deste covil, onde repousa o soberano das chamas.", tipo: "boss", inimigosRelacionados: [] },
  ],

  // ═══════════════════════════════════════════════════════════════════
  // 4. REINO DAS TREVAS (60 Salas)
  // Ato I (1–3): Bosque Morto & Criptas Exteriores
  // Ato II (4–7): Catedral Profanada & Salões Aristocráticos
  // Ato III (8–10): Fenda Dimensional & Cidadela do Eclipse
  // ═══════════════════════════════════════════════════════════════════
  shadow_realm: [
    // --- COMBATE COMUM (40 Salas: 4 por Andar) ---
    // Andar 1: Sombra Rastejante, Morcego Sombrio, Goblin das Trevas
    { id: "sr_c1", andarMin: 1, andarMax: 1, texto: "O facho da sua lanterna morre a dois passos do limiar: manchas de escuridão espessa deslizam pelo piso contra a direção da luz, tentando tocar sua bota.", tipo: "combate", inimigosRelacionados: ["Sombra Rastejante"] },
    { id: "sr_c2", andarMin: 1, andarMax: 1, texto: "Entre os galhos secos que invadem o arco de ferro retorcido, membranas negras como fuligem se desprendem do alto num voo silencioso.", tipo: "combate", inimigosRelacionados: ["Morcego Sombrio"] },
    { id: "sr_c3", andarMin: 1, andarMax: 1, texto: "Dardos finos besuntados de piche escuro estão cravados no batente; passos curtos e risos abafados recuam para trás de lápides quebradas.", tipo: "combate", inimigosRelacionados: ["Goblin das Trevas"] },
    { id: "sr_c4", andarMin: 1, andarMax: 1, texto: "Na entrada do bosque sem estrelas, um pequeno emboscador de arco curto espreita na relva morta enquanto poças vivas de breu rastejam ao redor de seus pés.", tipo: "combate", inimigosRelacionados: ["Goblin das Trevas", "Sombra Rastejante"] },

    // Andar 2: Lobo Sombrio, Sombra Rastejante, Espectro Menor
    { id: "sr_c5", andarMin: 2, andarMax: 2, texto: "Garras silenciosas sulcam a terra negra entre troncos ocos; uma fera lupina cujo pelo se dissolve na própria penumbra rosna sem revelar o corpo inteiro.", tipo: "combate", inimigosRelacionados: ["Lobo Sombrio"] },
    { id: "sr_c6", andarMin: 2, andarMax: 2, texto: "As paredes parecem escorrer piche imaterial: duas silhuetas achatadas sem rosto esticam braços longos pelo chão para apagar sua luz.", tipo: "combate", inimigosRelacionados: ["Sombra Rastejante", "Sombra Rastejante"] },
    { id: "sr_c7", andarMin: 2, andarMax: 2, texto: "Um sussurro choroso faz o metal da sua arma suar frio, e um vulto acinzentado atravessa as grades trancadas do portão sem abrir o ferrolho.", tipo: "combate", inimigosRelacionados: ["Espectro Menor"] },
    { id: "sr_c8", andarMin: 2, andarMax: 2, texto: "Sob arcos cobertos de névoa rasteira, o rosnado baixo de um predador lupino camuflado no breu responde ao lamento gélido de uma alma desencarnada.", tipo: "combate", inimigosRelacionados: ["Lobo Sombrio", "Espectro Menor"] },

    // Andar 3: Vampiro Menor, Esqueleto das Trevas, Espectro Menor
    { id: "sr_c9", andarMin: 3, andarMax: 3, texto: "Num mausoléu de mármore negro, gotas frescas de sangue pingam sobre um cálice tombado enquanto olhos famintos e presas pálidas recuam da claridade.", tipo: "combate", inimigosRelacionados: ["Vampiro Menor"] },
    { id: "sr_c10", andarMin: 3, andarMax: 3, texto: "Fios de fumaça negra mantêm unidos ossos escurecidos que empunham cimitarra e escudo com velocidade anormal nos degraus da cripta.", tipo: "combate", inimigosRelacionados: ["Esqueleto das Trevas"] },
    { id: "sr_c11", andarMin: 3, andarMax: 3, texto: "Velas apagadas voltam a soltar fumaça fria num corredor funerário onde espíritos translúcidos estendem dedos gelados em direção ao seu peito.", tipo: "combate", inimigosRelacionados: ["Espectro Menor"] },
    { id: "sr_c12", andarMin: 3, andarMax: 3, texto: "Na cripta externa, um guerreiro ossudo envolto em fumaça sombria guarda o esquife aberto de onde um predador pálido de presas manchadas de sangue se ergue.", tipo: "combate", inimigosRelacionados: ["Esqueleto das Trevas", "Vampiro Menor"] },

    // Andar 4: Assassino Sombrio, Vampiro Menor, Wraith
    { id: "sr_c13", andarMin: 4, andarMax: 4, texto: "Tapeçarias rasgadas balançam sem vento na galeria estreita; o reflexo fugaz de duas adagas curvas desaparece no exato instante em que sua sombra se mexe.", tipo: "combate", inimigosRelacionados: ["Assassino Sombrio"] },
    { id: "sr_c14", andarMin: 4, andarMax: 4, texto: "Corpos exangues jazem encostados às colunas laterais, e um vulto de capa esfarrapada lambe o carmesim das garras ao ouvir o pulsar das suas veias.", tipo: "combate", inimigosRelacionados: ["Vampiro Menor"] },
    { id: "sr_c15", andarMin: 4, andarMax: 4, texto: "A madeira da porta apodrece e envelhece ao toque de uma aparição encapuzada de puro rancor que flutua a meio metro do chão.", tipo: "combate", inimigosRelacionados: ["Wraith"] },
    { id: "sr_c16", andarMin: 4, andarMax: 4, texto: "Num corredor de espelhos trincados, um matador encapuzado de adagas negras aguarda na sombra de um pilar enquanto um fantasma de ódio puro paira logo acima.", tipo: "combate", inimigosRelacionados: ["Assassino Sombrio", "Wraith"] },

    // Andar 5: Necromante, Wraith, Pesadelo Vivo
    { id: "sr_c17", andarMin: 5, andarMax: 5, texto: "Chamas esverdeadas iluminam um púlpito cercado de ossos catalogados, onde um mago de vestes fúnebres murmura sílabas sobre um grimório aberto.", tipo: "combate", inimigosRelacionados: ["Necromante"] },
    { id: "sr_c18", andarMin: 5, andarMax: 5, texto: "Um frio corrosivo resseca o ar da nave lateral, onde um espectro encapuzado estende mãos incorpóreas que drenam o vigor de tudo ao redor.", tipo: "combate", inimigosRelacionados: ["Wraith"] },
    { id: "sr_c19", andarMin: 5, andarMax: 5, texto: "As sombras da sala mudam de forma conforme seus piores receios, condensando-se numa criatura mutável de olhos múltiplos que pressiona sua sanidade.", tipo: "combate", inimigosRelacionados: ["Pesadelo Vivo"] },
    { id: "sr_c20", andarMin: 5, andarMax: 5, texto: "Diante do altar profanado da catedral, um conjurador de mantos fúnebres ergue seu cajado enquanto uma aberração moldada em puro pavor toma forma ao seu lado.", tipo: "combate", inimigosRelacionados: ["Necromante", "Pesadelo Vivo"] },

    // Andar 6: Vampiro Nobre, Cavaleiro da Escuridão, Pesadelo Vivo
    { id: "sr_c21", andarMin: 6, andarMax: 6, texto: "Num salão aristocrático de lustres apagados, um fidalgo pálido em veludo carmesim gira calmamente uma taça escura antes de revelar presas afiadas num sorriso.", tipo: "combate", inimigosRelacionados: ["Vampiro Nobre"] },
    { id: "sr_c22", andarMin: 6, andarMax: 6, texto: "A armadura completa parada no centro da galeria engole todo feixe de luz ao redor, como um buraco na realidade empunhando um montante negro.", tipo: "combate", inimigosRelacionados: ["Cavaleiro da Escuridão"] },
    { id: "sr_c23", andarMin: 6, andarMax: 6, texto: "Vozes familiares chamam seu nome em tom distorcido por trás da porta, onde garras de fumaça psíquica arranham os vitrais partidos.", tipo: "combate", inimigosRelacionados: ["Pesadelo Vivo"] },
    { id: "sr_c24", andarMin: 6, andarMax: 6, texto: "Sob o brasão noturno de um salão nobre, um aristocrata sanguinário ergue sua rapieira escoltado pela muralha sem reflexo de um guerreiro em placas de breu.", tipo: "combate", inimigosRelacionados: ["Vampiro Nobre", "Cavaleiro da Escuridão"] },

    // Andar 7: Aranha Sombria, Vampiro Nobre, Demônio das Sombras
    { id: "sr_c25", andarMin: 7, andarMax: 7, texto: "Fios negros quase invisíveis absorvem a luz entre os arcos altos da catedral, onde um aracnídeo imenso aguarda imóvel para sugar a força de quem encostar na teia.", tipo: "combate", inimigosRelacionados: ["Aranha Sombria"] },
    { id: "sr_c26", andarMin: 7, andarMax: 7, texto: "Retratos antigos rasgados cercam uma alcova de veludo onde um lorde noturno se move com graça predatória sobrenatural.", tipo: "combate", inimigosRelacionados: ["Vampiro Nobre"] },
    { id: "sr_c27", andarMin: 7, andarMax: 7, texto: "Garras sulfurosas rasgaram uma fenda de piche fumegante no piso de mármore, de onde emerge uma besta musculosa e chifruda forjada no submundo.", tipo: "combate", inimigosRelacionados: ["Demônio das Sombras"] },
    { id: "sr_c28", andarMin: 7, andarMax: 7, texto: "Acima de uma fenda abissal recém-aberta, fios negros de uma tecelã gigante cruzam o teto enquanto uma fera demoníaca de breu rosna entre os pilares.", tipo: "combate", inimigosRelacionados: ["Aranha Sombria", "Demônio das Sombras"] },

    // Andar 8: Lich das Trevas, Demônio das Sombras, Ceifador
    { id: "sr_c29", andarMin: 8, andarMax: 8, texto: "Frascos contendo centelhas de almas orbitam um arquimago esquelético coroado de ferro negro, alimentado pela escuridão sem fim da fenda.", tipo: "combate", inimigosRelacionados: ["Lich das Trevas"] },
    { id: "sr_c30", andarMin: 8, andarMax: 8, texto: "Correntes quebradas pendem sobre um abismo interno onde predadores abissais de pele noturna farejam o medo dos vivos.", tipo: "combate", inimigosRelacionados: ["Demônio das Sombras"] },
    { id: "sr_c31", andarMin: 8, andarMax: 8, texto: "O ruído lento e agudo de uma lâmina curva sendo arrastada no chão precede um manto vazio que exala o frio exato da morte.", tipo: "combate", inimigosRelacionados: ["Ceifador"] },
    { id: "sr_c32", andarMin: 8, andarMax: 8, texto: "Num laboratório de filactérias quebradas, um mestre necromante das sombras canaliza energia escura para a foice erguida de um carrasco espectral.", tipo: "combate", inimigosRelacionados: ["Lich das Trevas", "Ceifador"] },

    // Andar 9: Arquidemônio, Lich das Trevas, Ceifador
    { id: "sr_c33", andarMin: 9, andarMax: 9, texto: "Pilares gravados com runas de ruína estremecem diante de um general alado do submundo cuja simples presença oprime o ar com magia brutal.", tipo: "combate", inimigosRelacionados: ["Arquidemônio"] },
    { id: "sr_c34", andarMin: 9, andarMax: 9, texto: "Círculos concêntricos de escrita profana giram no piso de vidro negro sob os pés flutuantes de um senhor imortal das filactérias.", tipo: "combate", inimigosRelacionados: ["Lich das Trevas"] },
    { id: "sr_c35", andarMin: 9, andarMax: 9, texto: "Na ponte estreita sobre o vazio sem estrelas, duas mãos pálidas ajustam o cabo longo de uma foice capaz de cortar alma e aço.", tipo: "combate", inimigosRelacionados: ["Ceifador"] },
    { id: "sr_c36", andarMin: 9, andarMax: 9, texto: "Nos baluartes da cidadela abissal, a silhueta imponente de um senhor demoníaco alado divide a guarda com o brilho gélido da foice de um coletor de almas.", tipo: "combate", inimigosRelacionados: ["Arquidemônio", "Ceifador"] },

    // Andar 10: Devorador de Almas, Arquidemônio, Avatar das Trevas
    { id: "sr_c37", andarMin: 10, andarMax: 10, texto: "Rostos translúcidos tentam escapar da bocarra aberta no torso de uma monstruosidade abissal que inspira profundamente para sugar a essência dos vivos.", tipo: "combate", inimigosRelacionados: ["Devorador de Almas"] },
    { id: "sr_c38", andarMin: 10, andarMax: 10, texto: "Degraus de obsidiana suspensos no nada são guardados por um tirano demoníaco envolto em relâmpagos roxos de destruição.", tipo: "combate", inimigosRelacionados: ["Arquidemônio"] },
    { id: "sr_c39", andarMin: 10, andarMax: 10, texto: "No átrio do Eclipse, a própria ausência de luz se condensa num guerreiro alto e sem feições cujo contorno rasga o espaço ao se mover.", tipo: "combate", inimigosRelacionados: ["Avatar das Trevas"] },
    { id: "sr_c40", andarMin: 10, andarMax: 10, texto: "Diante do trono do vazio, uma besta faminta por espíritos ruge ao lado da personificação silenciosa e pura da escuridão suprema.", tipo: "combate", inimigosRelacionados: ["Devorador de Almas", "Avatar das Trevas"] },

    // --- ELITE (6 Salas) ---
    { id: "sr_e1", andarMin: 1, andarMax: 2, texto: "Num cruzamento engolido por névoa negra, dois predadores lupinos de pelagem umbrática cercam o caminho em silêncio sincronizado.", tipo: "elite", inimigosRelacionados: ["Lobo Sombrio", "Lobo Sombrio"], dificuldade: 1.5 },
    { id: "sr_e2", andarMin: 3, andarMax: 4, texto: "Uma cripta velada esconde a emboscada conjunta de um matador furtivo de adagas curvas e um vampiro sedento agachado sobre o sarcófago.", tipo: "elite", inimigosRelacionados: ["Assassino Sombrio", "Vampiro Menor"], dificuldade: 1.5 },
    { id: "sr_e3", andarMin: 5, andarMax: 6, texto: "No salão nobre da catedral escura, um campeão em placas que absorvem a luz escolta um aristocrata vampírico de lâmina em riste.", tipo: "elite", inimigosRelacionados: ["Cavaleiro da Escuridão", "Vampiro Nobre"], dificuldade: 1.5 },
    { id: "sr_e4", andarMin: 7, andarMax: 8, texto: "Junto a uma fenda que goteja trevas líquidas, uma besta demoníaca do submundo avança ao lado do arrastar metálico da foice de um ceifador.", tipo: "elite", inimigosRelacionados: ["Demônio das Sombras", "Ceifador"], dificuldade: 1.5 },
    { id: "sr_e5", andarMin: 8, andarMax: 10, texto: "Um santuário necromântico pulsa com filactérias gêmeas onde um lich sombrio conjura maldições protegido por um general arquidemônio.", tipo: "elite", inimigosRelacionados: ["Lich das Trevas", "Arquidemônio"], dificuldade: 1.5 },
    { id: "sr_e6", andarMin: 9, andarMax: 10, texto: "O próprio vazio ganha peso diante do portão final: a encarnação pura das trevas ergue sua arma ao lado de um colosso devorador de espíritos.", tipo: "elite", inimigosRelacionados: ["Avatar das Trevas", "Devorador de Almas"], dificuldade: 1.6 },

    // --- TESOURO (4 Salas) ---
    { id: "sr_t1", texto: "Um círculo antigo de sal prateado manteve a escuridão afastada de um relicário deixado por paladinos que caíram eras atrás.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "sr_t2", texto: "Dentro de uma sacristia selada com runas de proteção, uma arca ornamentada brilha com uma luz tênue que o breu não conseguiu apagar.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "sr_t3", texto: "Por trás de um espelho negro rachado, um compartimento oculto guarda equipamentos e provisões intocados pelas criaturas do vazio.", tipo: "tesouro", inimigosRelacionados: [] },
    { id: "sr_t4", texto: "Um cofre nobre repousa num gabinete silencioso da cidadela, com o selo mágico recém-rompido pelo desgaste do tempo.", tipo: "tesouro", inimigosRelacionados: [] },

    // --- FOGUEIRA (4 Salas) ---
    { id: "sr_fog1", texto: "Um lampião consagrado ainda arde com chama dourada constante no centro de uma pequena capela protegida, afastando os sussurros da mente.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "sr_fog2", texto: "Brasas prateadas queimam num braseiro antigo cercado por gravuras de guarda onde nenhuma sombra consegue cruzar o soleira.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "sr_fog3", texto: "Num pequeno claustro esquecido pelo próprio reino escuro, uma fogueira silenciosa oferece calor real e alguns minutos de paz.", tipo: "fogueira", inimigosRelacionados: [] },
    { id: "sr_fog4", texto: "Tochas de cera branca iluminam um refúgio murado deixado por sentinelas antigos, mantendo o ar leve e seguro para descansar.", tipo: "fogueira", inimigosRelacionados: [] },

    // --- ALTAR (3 Salas) ---
    { id: "sr_alt1", texto: "Um pedestal esculpido em vazio sólido pulsa com energia proibida; uma voz calma dentro da sua cabeça propõe trocar sangue por supremacia.", tipo: "altar", inimigosRelacionados: [] },
    { id: "sr_alt2", texto: "Correntes de sombra convergem para um cálice escuro no centro da sala, oferecendo um pacto irreversível a quem aceitar seu fardo.", tipo: "altar", inimigosRelacionados: [] },
    { id: "sr_alt3", texto: "Diante de um espelho sem reflexo emoldurado em osso negro, uma presença antiga estende poder imediato em troca de um tributo vital.", tipo: "altar", inimigosRelacionados: [] },

    // --- BOSS (3 Salas) ---
    { id: "sr_b1", texto: "Toda luz cessa além do arco monumental à frente; a escuridão adiante respira com consciência própria e fixa o olhar em você.", tipo: "boss", inimigosRelacionados: [] },
    { id: "sr_b2", texto: "Os degraus de vidro negro levam a um anfiteatro suspenso sobre o abismo, onde o regente deste andar aguarda em silêncio absoluto.", tipo: "boss", inimigosRelacionados: [] },
    { id: "sr_b3", texto: "Sussurros cessam de repente diante dos portões do covil — até as sombras menores fogem da presença esmagadora que domina a próxima câmara.", tipo: "boss", inimigosRelacionados: [] },
  ],
};
