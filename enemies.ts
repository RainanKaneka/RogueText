import type { Condicao } from "./conditions.js";
import { pushCombatLog } from "./combatLog.js";
import { REDUCAO_GUARDA, type IntencaoInimigo, type TipoIntencao } from "./enemyIntents.js";
import { iluminarInimigoNoBreu, multiplicadorQueimaduraInimigoClima } from "./climate.js";
import {
  verificarTransicaoFase2Soberano,
  registrarContrajogoSoberano,
  processarTurnoPassivaBoss,
} from "./bossMechanics.js";
import { AFIXOS, REDUCAO_BLINDADO, GOLPES_BLINDAGEM, REFLEXO_ESPINHOSO, CURA_REGENERANTE, type IdAfixo } from "./affixes.js";
import { duracaoComPeste } from "./agouros.js";

/** De onde vem o dano que o inimigo está recebendo (afixos Espinhoso e Anulador). */
export type OrigemDano = "BASICO" | "HABILIDADE" | "OUTRO";
/** Estado da 2ª fase que as dificuldades dão aos chefes dos andares 1–9. */
export type FaseDificuldade = "NAO" | "ESPERA" | "ATIVA";

export class enemy {
  public life: number = 0;
  public maxLife: number = 0;
  public attackPower: number = 0;
  public name: string = "";
  public xpReward: number = 0;
  public goldReward: number = 0;
  public condicoes: Condicao[] = [];
  public isBoss: boolean = false;
  /** Multiplicador de dano recebido por chefes (marco Caçador de Chefes). Definido no início de cada run. */
  static multDanoContraChefes = 1;
  /** Fase 5: dano extra do jogador vindo de Juramentos (Fio Jurado) e Runas da Fúria. */
  static multDanoJogador = 1;
  /** Fase 6: Relíquia Coroa do Eclipse (+4% de dano por sala do andar). */
  static multDanoSala = 1;
  public jaCaiu: boolean = false;
  public isElite: boolean = false;
  /** Ação anunciada para o próximo turno inimigo (exibida como tag retrô). */
  public intencao: IntencaoInimigo | null = null;
  /** Última intenção executada — evita repetir golpes pesados/guarda/cura em sequência. */
  public ultimaIntencao: TipoIntencao | null = null;
  /** Afixos das dificuldades (affixes.ts). */
  public afixos: IdAfixo[] = [];
  /** Golpes já absorvidos pela blindagem (afixo Blindado). */
  public golpesBlindagem: number = 0;
  /** O Anulador já anulou uma habilidade neste combate. */
  public anuladorUsado: boolean = false;
  /** Turnos em que o inimigo chegou a agir (Veloz, Invocador, 2ª fase). */
  public turnosAgidos: number = 0;
  public faseDificuldade: FaseDificuldade = "NAO";
  public turnoEntradaFase2: number = 0;
  /** Origem do dano em curso: o Controller marca ataques básicos e habilidades. */
  static origemDano: OrigemDano = "OUTRO";
  /** Chamado quando um Espinhoso devolve dano ao jogador. */
  static aoRefletirEspinhos: ((dano: number, ini: enemy) => void) | null = null;

  constructor(name: string, attack: number, life: number, isBoss: boolean = false) {
    this.life = life;
    this.maxLife = life;
    this.attackPower = attack;
    this.xpReward = Math.floor(this.attackPower * 2.5 + this.life * 1.5);
    this.goldReward = Math.floor(this.attackPower * 1.25 + this.life * 1.25);
    this.name = name;
    this.isBoss = isBoss;
  }

  estaVivo(): boolean {
    return this.life > 0;
  }

  /** Calcula e aplica o dano recebido considerando Vulnerável (+25% dano) e Guarda (-50% ou customizada). */
  receberDano(danoBruto: number): number {
    if (this.temAfixo("ANULADOR") && !this.anuladorUsado && enemy.origemDano === "HABILIDADE" && this.life > 0) {
      this.anuladorUsado = true;
      pushCombatLog(`! 🚫 [Anulador] ${this.name} anulou a habilidade!`);
      return 0;
    }
    const blindado = this.temAfixo("BLINDADO") && this.golpesBlindagem < GOLPES_BLINDAGEM;
    const danoFinal = this.preverDano(danoBruto);
    this.life -= danoFinal;
    if (blindado) {
      this.golpesBlindagem++;
      if (this.golpesBlindagem === GOLPES_BLINDAGEM && this.life > 0) {
        pushCombatLog(`* 🛡️ A blindagem de ${this.name} quebrou!`);
      }
    }
    if (this.temAfixo("ESPINHOSO") && enemy.origemDano === "BASICO" && danoFinal > 0) {
      enemy.aoRefletirEspinhos?.(Math.max(1, Math.floor(danoFinal * REFLEXO_ESPINHOSO)), this);
    }
    verificarTransicaoFase2Soberano(this);
    this.verificarFaseDificuldade();
    return danoFinal;
  }

  /** Dano que um golpe bruto causaria agora (Vulnerável, guarda, chefe, Blindado), sem aplicar nada. */
  preverDano(danoBruto: number): number {
    const multVulneravel = this.condicoes.some((c) => c.nome === "Vulnerável") ? 1.25 : 1.0;
    const redGuarda = this.intencao?.reducaoGuarda ?? REDUCAO_GUARDA;
    const multGuarda = this.emGuarda() ? 1 - redGuarda : 1.0;
    const multChefe = this.isBoss ? enemy.multDanoContraChefes : 1.0;
    const blindado = this.temAfixo("BLINDADO") && this.golpesBlindagem < GOLPES_BLINDAGEM;
    const multBlindado = blindado ? 1 - REDUCAO_BLINDADO : 1.0;
    return Math.max(1, Math.floor(danoBruto * multVulneravel * multGuarda * multChefe * multBlindado * enemy.multDanoJogador * enemy.multDanoSala));
  }

  temAfixo(id: IdAfixo): boolean {
    return this.afixos.includes(id);
  }

  /** Chefe de andar entra na 2ª fase da dificuldade ao chegar a 50% de vida. */
  verificarFaseDificuldade(): void {
    if (this.faseDificuldade !== "ESPERA" || this.life <= 0 || this.life > this.maxLife * 0.5) return;
    this.faseDificuldade = "ATIVA";
    this.turnoEntradaFase2 = this.turnosAgidos;
    pushCombatLog(`! ⚠️ [FASE II] ${this.name} entra em fúria! Golpe PESADO a cada 3 turnos.`);
  }

  /** A 2ª fase obriga um golpe PESADO a cada 3 turnos (conta o próximo turno). */
  forcaPesadoFase2(): boolean {
    return this.faseDificuldade === "ATIVA" && (this.turnosAgidos + 1 - this.turnoEntradaFase2) % 3 === 0;
  }

  emGuarda(): boolean {
    return this.intencao?.tipo === "GUARDA";
  }

  /** Marca a intenção atual como executada (ou perdida) para que uma nova seja sorteada. */
  consumirIntencao(): void {
    if (this.intencao) this.ultimaIntencao = this.intencao.tipo;
    this.intencao = null;
  }

  temVulneravel(): boolean {
    return this.condicoes.some((c) => c.nome === "Vulnerável");
  }

  adicionarCondicao(condicao: Condicao): void {
    condicao = { ...condicao, duracao: duracaoComPeste(condicao.duracao) };
    const danoTick = condicao.danoOpcional ?? condicao.danoPorTurno;
    if (danoTick !== undefined) {
      condicao.danoOpcional = danoTick;
    }

    if (condicao.nome === "Queimando" && this.life > 0) {
      registrarContrajogoSoberano(this, "FOGO");
    }

    if (this.isBoss && ["Amedrontado", "Paralisado", "Caído", "Atordoado"].includes(condicao.nome)) {
      if (["Paralisado", "Caído", "Atordoado"].includes(condicao.nome)) {
        registrarContrajogoSoberano(this, "IMPACTO_CC");
      }
      pushCombatLog(`! [Imune] Boss ${this.name} resistiu a ${condicao.nome}.`);
      return;
    }

    if (condicao.nome === "Caído") {
      if (this.jaCaiu) {
        pushCombatLog(`! ${this.name} manteve o equilíbrio e evitou ser derrubado.`);
        return;
      } else {
        this.jaCaiu = true;
      }
    }

    const existente = this.condicoes.find((c) => c.nome === condicao.nome);
    if (existente) {
      existente.duracao = Math.max(existente.duracao, condicao.duracao);
      if (condicao.danoOpcional) {
        if (condicao.nome === "Sangrando") {
          // Sangramento acumula intensidade leve ao reaplicar
          existente.danoOpcional = (existente.danoOpcional ?? 0) + Math.max(2, Math.floor(condicao.danoOpcional * 0.5));
          existente.stacks = (existente.stacks ?? 1) + 1;
        } else {
          existente.danoOpcional = Math.max(existente.danoOpcional ?? 0, condicao.danoOpcional);
        }
      }
      if (condicao.nome === "Queimando" && this.life > 0) {
        iluminarInimigoNoBreu(this, "Chamas");
      }
      return;
    }

    if (condicao.nome === "Envenenado" || condicao.nome === "Sangrando") {
      condicao.stacks = condicao.stacks ?? 1;
    }
    this.condicoes.push({ ...condicao });
    if (condicao.nome === "Queimando" && this.life > 0) {
      iluminarInimigoNoBreu(this, "Chamas");
    }
  }

  /**
   * Processa apenas os danos contínuos (Queimando, Sangrando, Envenenado) no início da ação do inimigo.
   * O desconto de duração ocorre em consumirDuracaoCondicoes() após verificar Paralisado/Atordoado/Amedrontado,
   * garantindo que condições de 1 turno realmente impeçam a ação do inimigo.
   */
  processarCondicoesInicioTurno(): void {
    for (let i = this.condicoes.length - 1; i >= 0; i--) {
      const c = this.condicoes[i]!;
      const dano = c.danoOpcional ?? c.danoPorTurno ?? 0;

      if (c.nome === "Queimando" && dano > 0) {
        const multBurn = multiplicadorQueimaduraInimigoClima();
        const danoEfetivo = Math.max(1, Math.floor(dano * multBurn));
        this.life -= danoEfetivo;
        pushCombatLog(`* 🔥 ${this.name} sofreu ${danoEfetivo} de queimadura.`);
      } else if (c.nome === "Sangrando" && dano > 0) {
        this.life -= dano;
        pushCombatLog(`* 🩸 ${this.name} perdeu ${dano} HP por sangramento.`);
      } else if (c.nome === "Envenenado" && dano > 0) {
        if (this.life > 1) {
          this.life = Math.max(1, this.life - dano);
          pushCombatLog(`* ☠️ ${this.name} sofreu ${dano} de veneno.`);
        } else {
          pushCombatLog(`* ☠️ O veneno corrói ${this.name} (1 HP restante).`);
        }
        c.stacks = (c.stacks ?? 1) + 1;
      }
    }
    if (this.temAfixo("REGENERANTE") && this.life > 0 && this.life < this.maxLife) {
      const cura = Math.min(this.maxLife - this.life, Math.max(1, Math.floor(this.maxLife * CURA_REGENERANTE)));
      this.life += cura;
      pushCombatLog(`* 🌿 [${AFIXOS.REGENERANTE.nome}] ${this.name} regenerou ${cura} HP.`);
    }
    verificarTransicaoFase2Soberano(this);
    this.verificarFaseDificuldade();
    processarTurnoPassivaBoss(this);
  }

  /** Reduz 1 turno das condições ativas (exceto Caído, que é limpo ao levantar) ao final do turno do inimigo. */
  consumirDuracaoCondicoes(): void {
    for (let i = this.condicoes.length - 1; i >= 0; i--) {
      const c = this.condicoes[i]!;
      if (c.nome === "Caído") continue;
      c.duracao -= 1;
      if (c.duracao <= 0) {
        this.condicoes.splice(i, 1);
      }
    }
  }
}

export interface BestiaryEntry {
  descricao?: string;
  /** Pistas ecológicas e sensoriais para deduzir a presença desta criatura antes de abrir uma porta. */
  habitatSinais?: string;
  attackPower: number;
  life: number;
}

export const battleEnemies: Record<string, BestiaryEntry> = {
  // =====================================================================
  // INIMIGOS CLÁSSICOS & MASMORRA ANTIGA
  // =====================================================================
  "Rato Gigante": { descricao: "Roedores inchados pela podridão das despensas subterrâneas. Atacam em frenesi ao menor cheiro de comida.", habitatSinais: "Despensas com sacos de grãos rasgados, madeira roída na base das portas e patas apressadas arranhando lajes.", attackPower: 5, life: 15 },
  "Goblin": { descricao: "Pequenos humanóides de pele verde que habitam cavernas e ruínas rasas. São covardes, mas perigosos em bando.", habitatSinais: "Barricadas tortas de caixotes velhos, ossos chupados no chão, risadinhas agudas e tilintar de facas enferrujadas.", attackPower: 8, life: 30 },
  "Goblin Escoteiro": { descricao: "Batedores ágeis pintados para emboscadas nos corredores estreitos da masmorra.", habitatSinais: "Fios de alarme na altura da canela, pilhas de pedras de arremesso e vultos baixos pintados de carvão espiando de colunas.", attackPower: 7, life: 25 },
  "Pequeno Troll": { descricao: "Uma versão imatura dos trolls de montanha. Sua pele é dura como couro grosso e já apresentam forte regeneração.", habitatSinais: "Fedor azedo de suor e musgo úmido, sulcos fundos de garras na altura do ombro e respiração gutural pesada.", attackPower: 5, life: 45 },
  "Cão de Caça": { descricao: "Cães selvagens treinados por bandidos locais. Magros, mas com presas extremamente afiadas.", habitatSinais: "Rosnados secos perto de acampamentos humanos, coleiras arrebentadas e marcas de garras caninas na poeira.", attackPower: 12, life: 20 },
  "Morcego Raivoso": { descricao: "Habitantes dos tetos de masmorras. Ficam agressivos e descem em bando quando sentem cheiro de sangue.", habitatSinais: "Abóbadas altas escurecidas, manchas de guano no piso e bater nervoso de asas membranosas reagindo à luz.", attackPower: 14, life: 25 },
  "Aranha das Ruínas": { descricao: "Tecelãs silenciosas que cobrem galerias antigas com fios pegajosos à espera de presas.", habitatSinais: "Cortinas densas de seda pegajosa vedando arcos de pedra, pequenos casulos trêmulos e patas tamborilando no escuro.", attackPower: 9, life: 30 },
  "Esqueleto": { descricao: "Guerreiros do passado trazidos de volta por magias antigas. Atacam tudo que ainda possui o calor da vida.", habitatSinais: "Galerias mortuárias com sarcófagos violados, estalar seco de ossos contra pedra e lâminas oxidadas arrastando.", attackPower: 9, life: 35 },
  "Esqueleto Arqueiro": { descricao: "Atiradores ossudos posicionados em balcões elevados, disparando flechas antigas com precisão fria.", habitatSinais: "Mezaninos, balcões ou seteiras elevadas de onde se ouve o estalo seco de cordas de arco esticadas por dedos brancos.", attackPower: 14, life: 30 },
  "Esqueleto Guerreiro": { descricao: "Soldados cadavéricos ainda trajando cotas enferrujadas e marchando em formação militar.", habitatSinais: "Pátios de armas com passos cadenciados em disciplina militar, elmos amassados e escudos erguidos em formação.", attackPower: 13, life: 45 },
  "Zumbi": { descricao: "Corpos em decomposição reanimados. Lentos, mas a infecção em suas garras é um perigo constante.", habitatSinais: "Cheiro adocicado e nauseante de putrefação, passos trôpegos arrastados e gemidos ocos em ossuários.", attackPower: 11, life: 40 },
  "Homúnculo": { descricao: "Criaturas feitas de barro e sangue alquímico. Patrulham áreas de antigos laboratórios subterrâneos.", habitatSinais: "Bancadas alquímicas quebradas, cheiro de reagentes metálicos e pegadas úmidas de argila moldada.", attackPower: 10, life: 45 },
  "Múmia": { descricao: "Soberanos esquecidos envoltos em faixas amaldiçoadas. Movem-se com uma lentidão aterrorizante nas tumbas.", habitatSinais: "Aroma seco de ervas de embalsamamento, tiras de linho antigo pelo chão e sussurros funerários.", attackPower: 13, life: 35 },
  "Diabrete": { descricao: "Pequenos demônios conjurados para causar o caos. Costumam roubar itens e atacar pelas costas.", habitatSinais: "Cheiro leve de enxofre, objetos revirados fora do lugar e risadas travessas vindas das cornijas.", attackPower: 15, life: 25 },
  "Gosma Ácida": { descricao: "Massa gelatinosa corrosiva que dissolve pedra, metal e carne ao menor contato.", habitatSinais: "Calçamento dissolvido em sulcos fumegantes, cheiro forte de vinagre químico e limo esverdeado escorrendo pelas frestas.", attackPower: 10, life: 45 },
  "Gárgula": { descricao: "Estátuas de pedra que ganham vida nas profundezas. Aguardam imóveis até que a presa esteja perto.", habitatSinais: "Poeira fresca de granito sob pedestais ou cornijas altas e esculturas aladas que parecem mudar de posição.", attackPower: 12, life: 50 },
  "Armadura Viva": { descricao: "Armaduras habitadas por espíritos de soldados caídos. Continuam a patrulhar os corredores vazios eternamente.", habitatSinais: "Arsenais com pedestais vazios, ranger de juntas metálicas ocas e placas de ferro erguendo armas sem corpo dentro.", attackPower: 11, life: 55 },
  "Armadura Pesada": { descricao: "Conjuntos maciços de aço real encantado, lentos porém devastadores em cada golpe.", habitatSinais: "Piso afundado pelo peso extremo de couraças reais maciças e faíscas laranjas de montantes arrastados na pedra.", attackPower: 12, life: 70 },
  "Lobo das Cavernas": { descricao: "Predadores subterrâneos adaptados à escuridão total, caçando pelo eco dos passos.", habitatSinais: "Grutas naturais úmidas cheias de fêmures estilhaçados, rosnados reverberantes e predadores cinzentos farejando o ar.", attackPower: 13, life: 35 },
  "Mímico": { descricao: "Predadores metamorfos disfarçados de baús ornamentados para devorar aventureiros gananciosos.", habitatSinais: "Salas estranhamente limpas com uma única arca dourada cuja madeira parece respirar ou pingar saliva pela fechadura.", attackPower: 16, life: 60 },
  "Golem de Pedra Menor": { descricao: "Sentinelas esculpidas em rocha bruta, ativadas por lajes rúnicas de segurança.", habitatSinais: "Lajes gravadas com selos geométricos e pequenos autômatos de basalto cujas fendas acendem em azul ao menor tremor.", attackPower: 10, life: 55 },
  "Bandido": { descricao: "Saqueadores humanos que fizeram das ruínas seu esconderijo e emboscam outros exploradores.", habitatSinais: "Fumaça de tabaco, cheiro de vinho derramado, vozes humanas discutindo moedas e cliques de bestas engatilhadas.", attackPower: 12, life: 40 },
  "Cavaleiro Caído": { descricao: "Antigos juramentados da masmorra que permanecem presos ao dever mesmo após a morte.", habitatSinais: "Estandartes reais rasgados, guerreiros ajoelhados em cotas enegrecidas e brilho espectral frio sob visores fechados.", attackPower: 13, life: 50 },
  "Cavaleiro Corrompido": { descricao: "Outrora defensores nobres, agora envoltos em névoa profana a serviço das sombras.", habitatSinais: "Vapores violetas escorrendo de placas negras, juramentos riscados e lâminas gotejando energia profana.", attackPower: 15, life: 65 },
  "Lobo Sombrio": { descricao: "Predadores noturnos que se misturam às sombras. Caçam furtivamente e raramente são vistos antes de atacar.", habitatSinais: "Garras silenciosas na terra negra e feras lupinas cuja pelagem se dissolve na própria penumbra.", attackPower: 14, life: 35 },
  "Sacerdote Caído": { descricao: "Antigos fiéis que abandonaram a luz. Usam orações profanas para atormentar exploradores.", habitatSinais: "Capelas invertidas, incensários frios e litanias sombrias murmuradas diante de símbolos quebrados.", attackPower: 12, life: 40 },
  "Quimera": { descricao: "Uma abominação criada por feiticeiros enlouquecidos. A fusão aterrorizante de três feras violentas.", habitatSinais: "Vozes dissonantes de leão, cabra e réptil vindas de um mesmo corpo híbrido e cheiro de carne queimada.", attackPower: 15, life: 55 },
  "Medusa": { descricao: "Mulheres amaldiçoadas cujos cabelos são serpentes peçonhentas. Habitam locais isolados, cercadas por suas estátuas.", habitatSinais: "Estátuas hiper-realistas de aventureiros com expressões de pavor e sibilar brando de serpentes.", attackPower: 15, life: 40 },
  "Verme da Areia": { descricao: "Criaturas colossais que devoram a terra. Seu fluido digestivo é capaz de derreter aço.", habitatSinais: "Túneis cilíndricos abertos em terra solta e tremores rítmicos acompanhados de cheiro ácido.", attackPower: 12, life: 65 },
  "Sereia": { descricao: "Espíritos aquáticos corrompidos que atraem vítimas para a água com cânticos hipnotizantes.", habitatSinais: "Reservatórios alagados onde ecoa uma melodia reverberante que entorpece os sentidos.", attackPower: 11, life: 50 },
  "Vampiro": { descricao: "Senhores da noite que se alimentam do sangue humano. Rápidos e letais, possuem força sobrenatural.", habitatSinais: "Cálices tombados com sangue fresco, corpos exangues e vultos pálidos de capa recuando da claridade.", attackPower: 16, life: 45 },
  "Necromante": { descricao: "Magos obscuros que estudam as artes da morte. Raramente sujam as próprias mãos, preferindo usar servos.", habitatSinais: "Velas de chama esverdeada, ossos catalogados ao redor de púlpitos e murmúrios sobre grimórios abertos.", attackPower: 18, life: 35 },
  "Aranha Gigante": { descricao: "Monstros tecelões que fazem tocas nas partes mais profundas da masmorra. Suas presas injetam uma forte neurotoxina.", habitatSinais: "Cabos de teia grossos como cordas navais sustentando carcaças inteiras e oito olhos refletindo luz na toca.", attackPower: 11, life: 40 },
  "Troll da Montanha": { descricao: "Bestas enormes com pele rochosa. Sua regeneração os torna quase invulneráveis a ataques curtos.", habitatSinais: "Pedregulhos esmagados, odor forte de carniça e passos pesados de pele áspera como rocha.", attackPower: 14, life: 70 },
  "Troll Ancião": { descricao: "Um troll veterano coberto de cicatrizes cuja pele calejada regenerou dezenas de batalhas.", habitatSinais: "Cavernas nas fundações adornadas com ossos largos partidos e fera cicatrizada fechando feridas a olho nu.", attackPower: 14, life: 85 },
  "Wendigo": { descricao: "Canibais amaldiçoados pelo frio eterno. Seu corpo esquelético e frio gela o ar ao redor.", habitatSinais: "Queda brusca de temperatura acompanhada de chifres esqueléticos e imitação distorcida de vozes humanas.", attackPower: 17, life: 55 },
  "Minotauro": { descricao: "Criaturas de pura fúria e músculos, frequentemente presas em labirintos para destroçar invasores.", habitatSinais: "Corredores labirínticos com colunas rachadas por chifres, bufar quente e trote pesado de cascos.", attackPower: 16, life: 60 },
  "Golem de Pedra": { descricao: "Autômatos maciços criados como os guardiões finais. Não sentem dor nem cansaço.", habitatSinais: "Colossos de granito de três metros bloqueando arcos monumentais com runas douradas pulsando sob o musgo.", attackPower: 12, life: 80 },
  "Golem de Ferro": { descricao: "Obra-prima da forja arcana da masmorra, blindado em ferro puro sem falhas ou ferrugem.", habitatSinais: "Calor residual de fornalhas arcanas, engrenagens antigas e sentinelas de ferro polido sem qualquer ferrugem.", attackPower: 15, life: 100 },
  "Elemental de Pedra": { descricao: "Fragmento vivo da própria estrutura subterrânea orbitando um núcleo telúrico brilhante.", habitatSinais: "Pedregulhos levitando em órbita lenta ao redor de um núcleo mineral incandescente no centro da câmara.", attackPower: 11, life: 80 },
  "Titã Menor": { descricao: "Colosso primordial de pedra e músculo esquecido nos salões subterrâneos.", habitatSinais: "Salões ciclópicos de colunas gigantescas onde humanóides de pele cinzenta e músculos pétreos fazem cair poeira do teto.", attackPower: 13, life: 75 },
  "Dragão das Ruínas Menor": { descricao: "Jovem draconiano de escamas acinzentadas que aninha-se entre pilares desmoronados.", habitatSinais: "Garras répteis em obeliscos altos, cheiro de ozônio e fuligem e pupilas fendidas entre asas cor de ardósia.", attackPower: 18, life: 70 },
  "Guarda Real Corrompido": { descricao: "Elite da antiga corte transformada em carcereiros imortais do salão final.", habitatSinais: "Tapetes reais rasgados, armaduras negras com o brasão riscado da coroa e alabardas alinhadas em silêncio.", attackPower: 17, life: 75 },
  "Guarda Real Esqueleto": { descricao: "Sentinela juramentado ao trono do Senhor da Masmorra, convocado para proteger seu soberano.", habitatSinais: "Escolta direta do salão do trono da Masmorra Antiga, marchando ao bater do escudo real.", attackPower: 16, life: 60 },
  "Behemoth": { descricao: "Fera primitiva colossal acorrentada nas arenas profundas, babando ácido corrosivo.", habitatSinais: "Elos de correntes grossas partidos em arenas subterrâneas e saliva ácida abrindo buracos nas lajes.", attackPower: 20, life: 90 },
  "Ghoul": { descricao: "Devoradores de cadáveres. A toxina em suas garras paralisa a presa, permitindo que a comam ainda viva.", habitatSinais: "Criptas violadas com marcas de unhas nas tampas de pedra e odor pungente de carniça velha.", attackPower: 15, life: 60 },
  "Lich": { descricao: "Um mago que enganou a morte. Sua filactéria guarda sua alma, tornando-o imortal enquanto ela existir.", habitatSinais: "Santuários arcanos frios onde vasos selados pulsam com almas presas e pergaminhos levitam.", attackPower: 18, life: 40 },
  "Titã": { descricao: "Gigantes primordiais esquecidos pelo tempo. Cada passo seu faz a terra tremer.", habitatSinais: "Arquitetura em escala sobre-humana e vibrações sísmicas ritmadas vindas das fundações.", attackPower: 14, life: 90 },
  "Banshee": { descricao: "Espíritos femininos agoniados. Seu grito ecoa pelas paredes, causando paralisia e terror profundo.", habitatSinais: "Vidros e espelhos estilhaçados por ressonância aguda e um pranto distante que gela a espinha.", attackPower: 19, life: 45 },
  "Demônio Menor": { descricao: "Entidades do abismo, invocadas para pactos sombrios. Deleitavam-se em torturar os fracos.", habitatSinais: "Círculos de invocação queimados no chão e marcas de garras incandescentes nas paredes.", attackPower: 16, life: 50 },
  "Abominação": { descricao: "Uma massa amorfa de carne e ossos. A pior das criações necromânticas, um horror indescritível.", habitatSinais: "Rastro largo de fluidos cirúrgicos, correntes de laboratório e múltiplos batimentos descompassados.", attackPower: 15, life: 75 },
  "ArquLich": { descricao: "O ápice da necromancia. Possui um domínio total sobre as artes profanas e a própria morte.", habitatSinais: "Câmaras de filactérias reais onde a própria luz enfraquece diante de runas de morte.", attackPower: 20, life: 60 },
  "Súcubo": { descricao: "Demônios da tentação que iludem e drenam a energia vital de suas vítimas.", habitatSinais: "Perfume adocicado fora de lugar nas profundezas e vultos alados por trás de véus rasgados.", attackPower: 18, life: 55 },

  // Bosses Clássicos & Masmorra Antiga
  "Dragão": { descricao: "Reis dos céus antigos, agora adormecidos em grandes tesouros. Seu sopro incinera exércitos.", habitatSinais: "Covil amplo de colunas calcinadas e ondas de calor rítmicas vindas da escuridão.", attackPower: 12, life: 60 },
  "Hidra": { descricao: "Fera de múltiplas cabeças venenosas. Cortar uma só dá lugar a duas novas, um pesadelo tático.", habitatSinais: "Fossos úmidos marcados por rastros reptilianos largos e múltiplos sibilos venenosos simultâneos.", attackPower: 14, life: 70 },
  "Serpente de Fogo": { descricao: "Répteis que habitam poços de lava. Suas escamas são quentes como o próprio magma.", habitatSinais: "Canais de escória derretida com marcas sinuosas incandescentes nas bordas.", attackPower: 18, life: 50 },
  "Servo das Sombras": { descricao: "Entidade pura do vazio, sem forma, sem voz, existindo apenas para extinguir a luz.", habitatSinais: "Salões onde todas as fontes de luz se apagam espontaneamente na soleira.", attackPower: 15, life: 65 },
  "Centopeia Anciã": { descricao: "Um artrópode monstruoso e milenar, blindado, veloz e equipado com pinças letais.", habitatSinais: "Dezenas de furos paralelos de patas quitinosas nas paredes e placas de carapaça trocadas.", attackPower: 13, life: 80 },
  "Rei Perdido": { descricao: "Monarca esquecido da fortaleza subterrânea que ainda empunha sua lâmina real.", habitatSinais: "Guardião do Andar 6 da Masmorra Antiga; salões reais em ruínas com brasões antigos.", attackPower: 16, life: 75 },
  "Rainha da Praga": { descricao: "Matriarca pestilenta cujo hálito espalha nuvens de veneno mortal.", habitatSinais: "Névoa esverdeada baixa e corrosão orgânica cobrindo colunas inteiras.", attackPower: 17, life: 70 },
  "O Segundo Dedo": { descricao: "Relíquia viva de um deus esquecido, irradiando pressão temporal que retarda os vivos.", habitatSinais: "Poeira suspensa imóvel no ar sob uma gravidade opressora e antinatural.", attackPower: 20, life: 100 },
  "Dragão Negro": { descricao: "Terror alado de escamas obsidianas cujo fogo consome até a pedra.", habitatSinais: "Rocha vitrificada por chamas negras e marcas colossais de garras.", attackPower: 25, life: 120 },
  "O Errante": { descricao: "Guerreiro amaldiçoado a vagar eternamente entre os abismos.", habitatSinais: "Passos solitários ecoando entre fendas dimensionais e lâminas fincadas como túmulos.", attackPower: 30, life: 150 },
  "Rei dos Goblins": { descricao: "O mais astuto e brutal da tribo subterrânea, adornado com sucata dourada.", habitatSinais: "Chefe do Andar 1 da Masmorra Antiga; trono improvisado de caixotes e sucata reluzente.", attackPower: 10, life: 50 },
  "Troll Chefe": { descricao: "Matador colossal que subjuga os demais trolls pela pura força bruta.", habitatSinais: "Chefe do Andar 2 da Masmorra Antiga; covil marcado por clavas gigantes e ossos partidos.", attackPower: 12, life: 65 },
  "Rainha Aranha": { descricao: "Soberana aracnídea que governa os ninhos profundos envolta em casulos de vítimas.", habitatSinais: "Chefe do Andar 3 da Masmorra Antiga; abóbada inteiramente selada por teias ancestrais.", attackPower: 14, life: 60 },
  "Campeão Caído": { descricao: "O maior duelista da antiga guarda, amaldiçoado a nunca largar sua espada.", habitatSinais: "Chefe do Andar 4 da Masmorra Antiga; arena de honra da antiga guarnição real.", attackPower: 15, life: 70 },
  "Golem Guardião": { descricao: "Colosso rúnico erguido para selar a metade inferior da masmorra.", habitatSinais: "Chefe do Andar 5 da Masmorra Antiga; portão rúnico monumental na divisão das galerias.", attackPower: 14, life: 85 },
  "Minotauro Furioso": { descricao: "Fera enlouquecida pelo cativeiro secular, destruindo pilares em sua investida.", habitatSinais: "Chefe do Andar 7 da Masmorra Antiga; coração destroçado do labirinto interno.", attackPower: 19, life: 80 },
  "Titã de Pedra": { descricao: "Monólito vivo que sustenta as abóbadas profundas da ruína.", habitatSinais: "Chefe do Andar 8 da Masmorra Antiga; pilares ciclópicos das fundações reais.", attackPower: 16, life: 110 },
  "Dragão das Ruínas": { descricao: "Draco ancestral que tomou os salões inferiores como seu covil particular.", habitatSinais: "Chefe do Andar 9 da Masmorra Antiga; cratera subterrânea de colunas calcinadas.", attackPower: 23, life: 100 },
  "Senhor da Masmorra": { descricao: "O soberano imortal entronizado no coração das ruínas esquecidas.", habitatSinais: "Soberano Final (Andar 10 da Masmorra Antiga); salão do trono selado por portões de ferro batido.", attackPower: 25, life: 140 },

  // =====================================================================
  // MONTANHA DE GELO
  // =====================================================================
  "Lobo Ártico": { descricao: "Lobos com pelagem espessa, adaptados para caçar na neve. Seus dentes quebram o gelo puro.", habitatSinais: "Pegadas largas caninas em formação de cerco na neve fresca, uivos nos penhascos e olhos amarelos camuflados no branco.", attackPower: 21, life: 60 },
  "Morcego de Gelo": { descricao: "Morcegos que soltam lufadas de ar frio e congelam a presa antes de morder.", habitatSinais: "Saliências de grutas rasas com pingentes de geada balançando e asas pequenas soltando lufadas brancas geladas.", attackPower: 25, life: 48 },
  "Goblin do Gelo": { descricao: "Goblins nativos de regiões geladas. Usam armaduras de couro grosso e armas improvisadas de estalactites.", habitatSinais: "Trincheiras na neve cercadas de peles mal costuradas, lanças feitas de estalactite e risadas roucas com vapor.", attackPower: 16, life: 67 },
  "Esqueleto de Gelo": { descricao: "Guerreiros mortos no frio extremo, cujos ossos estão cobertos por uma crosta de gelo.", habitatSinais: "Armas antigas despontando da neve e ossadas cobertas por crosta cristalina azulada que estala ao marchar.", attackPower: 21, life: 84 },
  "Elemental de Gelo Menor": { descricao: "Espírito do frio que se manifestou em um corpo de puro gelo.", habitatSinais: "Flocos afiados girando em espiral mesmo sem vento ao redor de um pequeno torso translúcido pulsante.", attackPower: 23, life: 72 },
  "Troll Congelado": { descricao: "Trolls que hibernavam e acordaram com o frio, sua regeneração agora é auxiliada pela resistência glacial.", habitatSinais: "Cavernas na geleira com marcas brutais de punhos no gelo azul, ossos partidos e ronco úmido de bruto regenerativo.", attackPower: 18, life: 132 },
  "Aranha de Gelo": { descricao: "Aranhas com exoesqueleto branco que tecem teias congelantes quase invisíveis.", habitatSinais: "Fendas estreitas cruzadas por fios rígidos como vidro prateado que vibram sob patas brancas ocultas no teto.", attackPower: 25, life: 84 },
  "Golem de Gelo": { descricao: "Guardiões construídos com pedaços de geleiras e magia ancestral.", habitatSinais: "Galerias soterradas onde blocos maciços de geleira lapidada com runas se encaixam com punhos enormes.", attackPower: 21, life: 144 },
  "Espectro do Frio": { descricao: "Almas penadas que vagam nas nevascas, sugando o calor de suas vítimas.", habitatSinais: "Chama da lanterna ficando azulada sem vento, lamentos sussurrados e silhuetas pálidas que não deixam pegadas na neve.", attackPower: 29, life: 72 },
  "Yeti": { descricao: "Primatas gigantes das neves. Muito territoriais e com força suficiente para esmagar rochas.", habitatSinais: "Pegadas simiescas descomunais na neve compacta, tufos de pelo branco grosso nas rochas e urros territoriais.", attackPower: 27, life: 132 },
  "Serpente de Gelo": { descricao: "Répteis que se movem debaixo da neve sem fazer ruído, atacando quem pisa perto.", habitatSinais: "Sulcos sinuosos contínuos cortando bancos de neve fresca e sibilar sutil de escamas translúcidas sob a crosta.", attackPower: 29, life: 96 },
  "Cavaleiro do Inverno": { descricao: "Paladinos caídos e congelados que ainda mantêm sua postura guerreira, empunhando espadas de gelo negro.", habitatSinais: "Bastiões e pontes geladas vigiados por armaduras em postura marcial impecável empunhando espadas de gelo negro.", attackPower: 31, life: 120 },
  "Wyrm de Gelo": { descricao: "Dragões primitivos, sem asas, que cavam pelas montanhas geladas criando avalanches.", habitatSinais: "Paredes perfuradas por túneis circulares perfeitos de três metros e placas escamosas sem asas raspando a rocha.", attackPower: 33, life: 132 },
  "Elemental de Gelo": { descricao: "A manifestação furiosa das tempestades de inverno, feito inteiramente de cristais afiados.", habitatSinais: "Tempestades furiosas presas em câmaras fechadas, com agulhas de granizo orbitando em alta velocidade um torso de cristal.", attackPower: 35, life: 108 },
  "Gigante de Gelo": { descricao: "Seres antigos de proporções míticas que governavam os picos nevados antes dos homens.", habitatSinais: "Degraus ciclópicos de um metro de altura, barbas de estalactites e machados ou troncos petrificados colossais.", attackPower: 29, life: 192 },
  "Lich do Gelo": { descricao: "Necromantes que usaram o frio eterno para preservar suas próprias carcaças amaldiçoadas.", habitatSinais: "Féretros e colunas de permafrost gravados com runas azuis necromânticas e filactérias congeladas.", attackPower: 39, life: 96 },
  "Valquíria Congelada": { descricao: "Guerreiras aladas punidas pelas divindades, servindo de sentinelas nos picos gelados.", habitatSinais: "Parapeitos altos e passarelas varridas pelo vento onde caem penas brancas rígidas como metal e brilham lanças prateadas.", attackPower: 35, life: 120 },
  "Titã do Gelo": { descricao: "A personificação das nevascas, gigantes colossais de puro gelo, os seres mais temidos da montanha.", habitatSinais: "Encostas acima das nuvens onde montanhas humanóides de permafrost milenar abrem olhos brancos na tempestade.", attackPower: 33, life: 204 },
  // Bosses — Montanha de Gelo
  "Alfa dos Lobos Árticos": { descricao: "Líder colossal da alcateia glacial cujo uivo convoca nevascas.", habitatSinais: "Chefe do Andar 1 da Montanha de Gelo; ravina dominada pelo líder da matilha ártica.", attackPower: 25, life: 120 },
  "Troll Ancião Congelado": { descricao: "Patriarca encouraçado em gelo eterno das cavernas cristalinas.", habitatSinais: "Chefe do Andar 2 da Montanha de Gelo; gruta profunda de gelo maciço.", attackPower: 21, life: 156 },
  "Rainha das Aranhas de Gelo": { descricao: "Tecelã suprema das fendas glaciais cujas presas congelam o sangue.", habitatSinais: "Chefe do Andar 3 da Montanha de Gelo; abismo trançado de fios cristalinos.", attackPower: 29, life: 132 },
  "Golem Cristalino": { descricao: "Sentinela lapidado em gelo milenar que reflete magia e luz.", habitatSinais: "Chefe do Andar 4 da Montanha de Gelo; câmara prismática das minas soterradas.", attackPower: 23, life: 180 },
  "Yeti Patriarca": { descricao: "Besta alfa das cristas nevadas capaz de provocar avalanches com os punhos.", habitatSinais: "Chefe do Andar 5 da Montanha de Gelo; platô aberto sujeito a avalanches.", attackPower: 29, life: 168 },
  "Cavaleiro do Inverno Eterno": { descricao: "General imortal da geada empunhando uma lâmina de zero absoluto.", habitatSinais: "Chefe do Andar 6 da Montanha de Gelo; cidadela militar congelada.", attackPower: 33, life: 156 },
  "Hidra de Gelo": { descricao: "Serpente policéfala das geleiras que exala névoa congelante.", habitatSinais: "Chefe do Andar 7 da Montanha de Gelo; lago subterrâneo de bruma polar.", attackPower: 35, life: 180 },
  "Gigante de Gelo Ancestral": { descricao: "Rei primordial dos picos que moldou os santuários da montanha.", habitatSinais: "Chefe do Andar 8 da Montanha de Gelo; átrio monumental dos construtores antigos.", attackPower: 37, life: 216 },
  "Lich do Permafrost": { descricao: "Arquimago morto-vivo cuja filactéria repousa no gelo indestrutível.", habitatSinais: "Chefe do Andar 9 da Montanha de Gelo; santuário rúnico de permafrost eterno.", attackPower: 46, life: 168 },
  "Dragão de Gelo": { descricao: "Soberano alado do cume eterno; sua baforada congela o próprio tempo.", habitatSinais: "Soberano Final (Andar 10 da Montanha de Gelo); cratera suprema no topo acima das nuvens.", attackPower: 52, life: 312 },

  // =====================================================================
  // REINO DAS CHAMAS
  // =====================================================================
  "Salamandra Menor": { descricao: "Anfíbios de pele ígnea que se aquecem na lava ardente, cuspindo brasas quando atacadas.", habitatSinais: "Poças rasas de lama sulfurosa fervente com rastros palmados úmidos e estalar de línguas cuspindo brasas.", attackPower: 22, life: 70 },
  "Morcego de Fogo": { descricao: "Asas flamejantes e olhos que brilham na escuridão vulcânica. Atraídos pelo cheiro de cinzas.", habitatSinais: "Chaminés estreitas no basalto soltando fagulhas alaranjadas e chiado rápido de pequenas asas em brasa no teto.", attackPower: 32, life: 50 },
  "Goblin do Fogo": { descricao: "Goblins insanos que adoram o fogo, portando tochas ardentes e bombas rústicas.", habitatSinais: "Cheiro forte de pólvora negra, gargalhadas histéricas atrás de rochas chamuscadas e malabarismo com tochas.", attackPower: 20, life: 78 },
  "Elemental de Fogo Menor": { descricao: "Fagulhas puras de magia vulcânica. Deixam o chão derretido por onde passam.", habitatSinais: "Pegadas derretidas vermelho-vivas na pedra seca seguindo labaredas que dançam sozinhas sem combustível.", attackPower: 30, life: 78 },
  "Lagarto de Lava": { descricao: "Lagartos com escamas espessas o suficiente para mergulhar em lava viva sem sofrer dano.", habitatSinais: "Marcas pesadas de cauda e garras saindo direto de veios de magma pastoso, onde répteis encouraçados descansam.", attackPower: 25, life: 98 },
  "Cavaleiro Flamejante": { descricao: "Guerreiros que juraram proteger o Reino das Chamas. Suas armaduras emanam um calor insuportável.", habitatSinais: "Arcos e pátios de obsidiana vigiados por armaduras rubras aquecidas ao rubro e escudos gravados com chamas.", attackPower: 35, life: 125 },
  "Fênix Menor": { descricao: "Pássaros místicos envoltos em chamas constantes, capazes de queimar apenas o que tocam.", habitatSinais: "Ninhos de gravetos em brasa no alto de colunas carbonizadas, penas douradas quentes e pios agudos.", attackPower: 32, life: 84 },
  "Cão Infernal": { descricao: "Cães gigantescos de pelagem flamejante, guardiões dos portões vulcânicos.", habitatSinais: "Canis de ferro com correntes derretidas, pegadas caninas em brasa e rosnados graves soltando fagulhas.", attackPower: 37, life: 98 },
  "Golem de Magma": { descricao: "Colossos construídos de pedras derretidas. Seu toque queima até os ossos.", habitatSinais: "Antigas fundições onde escória derretida pinga de colossos lentos formados por placas de basalto e rocha líquida.", attackPower: 27, life: 182 },
  "Demônio de Fogo": { descricao: "Demônios menores do abismo. Sentem prazer em incendiar os mortais.", habitatSinais: "Gargalhadas em língua abissal, estalos de chicote flamejante e marcas de chifres e garras carbonizadas.", attackPower: 40, life: 125 },
  "Serpente de Lava": { descricao: "Serpentes que habitam poços de lava profunda. Suas presas injetam magma derretido nas veias.", habitatSinais: "Ondas concêntricas em poços ou calhas de rocha fundida de onde emergem corpos longos anelados de magma.", attackPower: 35, life: 125 },
  "Efreet": { descricao: "Entidades caóticas de fogo puro e magia. Conhecidos por seu temperamento explosivo e força bruta.", habitatSinais: "Cheiro de incenso queimado e ozônio, miragens de calor e figuras cujo tronco flutua sobre um ciclone de fogo sem pernas.", attackPower: 42, life: 140 },
  "Fênix": { descricao: "A ave mítica, renascida nas chamas purificadoras. Suas asas incandescentes rasgam o céu com furor.", habitatSinais: "Claridade quase solar vazando por abóbadas altas e bater majestoso de asas douradas espalhando brasas eternas.", attackPower: 45, life: 112 },
  "Titã do Vulcão": { descricao: "Gigantes ancestrais forjados nas chamas. Quando andam, vulcões entram em erupção.", habitatSinais: "Viadutos tremendo em intervalos regulares, gêiseres a cada pisada e gigantes com veias de magma expostas.", attackPower: 37, life: 224 },
  "Quimera Flamejante": { descricao: "Uma abominação mística misturando leão, dragão e cabra, todos respirando chamas mortais.", habitatSinais: "Rugido leonino, balido áspero e sibilar reptiliano soando juntos entre baforadas violentas que chamuscam o batente.", attackPower: 40, life: 168 },
  "Dragão de Fogo Menor": { descricao: "Jovens dragões já destrutivos. Seu sopro incinera até metais sólidos.", habitatSinais: "Pilhas de armaduras derretidas servindo de ninho, garras rasgando basalto e rolos de fumaça saindo de narinas rubras.", attackPower: 47, life: 154 },
  "Senhor das Cinzas": { descricao: "Humanoides esqueléticos que comandam exércitos no Reino das Chamas. Emanam fumaça tóxica.", habitatSinais: "Nuvens espessas de fuligem branca sufocante precedendo comandantes esqueléticos coroados por brasas escuras.", attackPower: 50, life: 140 },
  "Efreet Ancião": { descricao: "Senhores supremos dos efreets. Manipulam o fogo mágico para incinerar heróis rapidamente.", habitatSinais: "Runas solares e colunas de fogo azulado orbitando arce-gênios adornados com braceletes de ouro líquido.", attackPower: 45, life: 154 },
  "Arauto do Inferno": { descricao: "Aquele que anuncia a destruição vulcânica. Sua espada carrega as chamas da perdição pura.", habitatSinais: "Passarelas finais sobre o núcleo do vulcão guardadas por campeões demoníacos com espadas de chamas brancas.", attackPower: 42, life: 196 },
  // Bosses — Reino das Chamas
  "Matriarca Salamandra": { descricao: "Anfíbio vulcânico descomunal que reina nos lagos de enxofre fervente.", habitatSinais: "Chefe do Andar 1 do Reino das Chamas; lagoa central de enxofre borbulhante.", attackPower: 27, life: 140 },
  "Golem de Magma Ancestral": { descricao: "Forjado no núcleo da caldeira, seu corpo expele rocha derretida viva.", habitatSinais: "Chefe do Andar 2 do Reino das Chamas; fornalha primordial de basalto.", attackPower: 30, life: 196 },
  "Cavaleiro das Cinzas": { descricao: "Campeão carbonizado cuja espada corta com o calor de uma fornalha.", habitatSinais: "Chefe do Andar 3 do Reino das Chamas; bastião de obsidiana coberto de fuligem.", attackPower: 37, life: 168 },
  "Cerbero Flamejante": { descricao: "Fera tricéfala que guarda as pontes de obsidiana sobre o mar de lava.", habitatSinais: "Chefe do Andar 4 do Reino das Chamas; portão triplo sobre canais de magma.", attackPower: 40, life: 182 },
  "Serpente de Lava Anciã": { descricao: "Leviatã incandescente que emerge dos gêiseres magmáticos.", habitatSinais: "Chefe do Andar 5 do Reino das Chamas; poço profundo de gêiseres vulcânicos.", attackPower: 37, life: 210 },
  "Fênix Ancestral": { descricao: "Espírito primordial do fogo eterno em forma de ave solar.", habitatSinais: "Chefe do Andar 6 do Reino das Chamas; poleiro solar no topo das colunas de bronze.", attackPower: 45, life: 168 },
  "Efreet Sultão": { descricao: "Monarca tirânico dos gênios do fogo, cercado por chamas dançantes.", habitatSinais: "Chefe do Andar 7 do Reino das Chamas; palácio espelhado de bronze fundido.", attackPower: 47, life: 196 },
  "Titã Vulcânico": { descricao: "Colosso de basalto e magma cujo rugido estremece toda a cratera.", habitatSinais: "Chefe do Andar 8 do Reino das Chamas; garganta sísmica da caldeira.", attackPower: 50, life: 237 },
  "Senhor do Inferno": { descricao: "Arcedemônio entronizado nas profundezas sulfurosas do vulcão.", habitatSinais: "Chefe do Andar 9 do Reino das Chamas; cidadela abissal de cinzas ardentes.", attackPower: 57, life: 210 },
  "Dragão de Fogo": { descricao: "O tirano supremo de escamas rubras que governa o coração do Reino das Chamas.", habitatSinais: "Soberano Final (Andar 10 do Reino das Chamas); trono colossal cercado pelo núcleo de magma.", attackPower: 65, life: 378 },

  // =====================================================================
  // REINO DAS TREVAS
  // =====================================================================
  "Sombra Rastejante": { descricao: "Criaturas disformes de escuridão sólida. Drenam a esperança e a energia da vítima.", habitatSinais: "Lanterna perdendo alcance a dois passos e manchas achatadas de escuridão espessa deslizando pelo chão contra a luz.", attackPower: 24, life: 70 },
  "Morcego Sombrio": { descricao: "Morcegos gigantescos cujas membranas são puro breu. Se camuflam nos tetos altos.", habitatSinais: "Arcos de ferro e galhos secos de onde membranas negras como fuligem se desprendem em voo silencioso.", attackPower: 33, life: 63 },
  "Goblin das Trevas": { descricao: "Corrompidos pelo reino sombrio. Covardes, atacam com flechas envenenadas pelas costas.", habitatSinais: "Dardos finos besuntados de piche cravados nos batentes e passos curtos com risos abafados atrás de lápides.", attackPower: 27, life: 87 },
  "Espectro Menor": { descricao: "Almas atormentadas presas entre as sombras. Seu toque gela a pele e o sangue.", habitatSinais: "Sussurros chorosos que fazem o metal suar frio e vultos acinzentados atravessando grades trancadas.", attackPower: 36, life: 77 },
  "Vampiro Menor": { descricao: "Vampiros famintos, desesperados por sangue fresco. Menos nobres, mas igualmente letais.", habitatSinais: "Mausoléus de mármore negro com gotas frescas de sangue, corpos exangues e presas pálidas fugindo da luz.", attackPower: 39, life: 122 },
  "Esqueleto das Trevas": { descricao: "Guerreiros cadavéricos envoltos em sombras vivas, mais fortes e rápidos que esqueletos comuns.", habitatSinais: "Fios de fumaça negra unindo ossos escurecidos que empunham cimitarras com rapidez anormal em escadarias de cripta.", attackPower: 33, life: 133 },
  "Assassino Sombrio": { descricao: "Servos do véu. Treinados nas artes furtivas, costumam desferir o golpe fatal sem serem vistos.", habitatSinais: "Tapeçarias balançando sem vento e o reflexo fugaz de duas adagas curvas sumindo quando sua sombra se move.", attackPower: 48, life: 105 },
  "Wraith": { descricao: "O fantasma do ressentimento, uma entidade incorpórea cheia de ódio. Seu toque envelhece a carne.", habitatSinais: "Madeira apodrecendo e envelhecendo instantaneamente perto de aparições encapuzadas que flutuam a meio metro do solo.", attackPower: 42, life: 122 },
  "Pesadelo Vivo": { descricao: "A manifestação dos piores medos. Sua simples presença afeta a sanidade dos guerreiros.", habitatSinais: "Sombras mutáveis com múltiplos olhos, vozes familiares distorcidas chamando seu nome e pressão direta na sanidade.", attackPower: 45, life: 140 },
  "Vampiro Nobre": { descricao: "Aristocratas das trevas. Ágeis, hipnotizantes e caçam com a crueldade de um felino brincando com o rato.", habitatSinais: "Salões aristocráticos com veludo carmesim, lustres apagados, taças escuras e fidalgos armados de rapieira.", attackPower: 51, life: 157 },
  "Cavaleiro da Escuridão": { descricao: "Elite militar do Lorde das Trevas. Sua armadura parece engolir qualquer feixe de luz ao redor.", habitatSinais: "Armaduras completas sem reflexo que engolem todo feixe de luz como um buraco negro empunhando um montante.", attackPower: 48, life: 192 },
  "Aranha Sombria": { descricao: "Aracnídeos imensos, invisíveis no escuro. Sua teia suga as forças de quem fica preso.", habitatSinais: "Fios negros quase invisíveis absorvendo a luz entre arcos altos de catedrais para drenar quem os toca.", attackPower: 42, life: 157 },
  "Demônio das Sombras": { descricao: "Bestas abissais formadas nas partes mais rasas do Submundo. Cruéis e incansáveis.", habitatSinais: "Fendas rasgadas no mármore vertendo piche fumegante e bestas chifrudas musculosas farejando o medo.", attackPower: 54, life: 175 },
  "Ceifador": { descricao: "Entidades que colhem almas, usando lâminas tão frias quanto a foice da própria morte.", habitatSinais: "Som metálico agudo e lento de uma foice longa arrastando no piso diante de um manto vazio e gélido.", attackPower: 60, life: 140 },
  "Lich das Trevas": { descricao: "Mestres necromantes corrompidos. Seu poder é alimentado pelas sombras infinitas do reino.", habitatSinais: "Frascos de almas em órbita, círculos profanos em vidro negro e arquimagos esqueléticos coroados de ferro escuro.", attackPower: 57, life: 157 },
  "Arquidemônio": { descricao: "A elite destrutiva, seres que governam exércitos sombrios inteiros, repletos de pura brutalidade mágica.", habitatSinais: "Pilares com runas de ruína estremecendo sob generais alados envoltos em relâmpagos roxos opressores.", attackPower: 54, life: 210 },
  "Devorador de Almas": { descricao: "Um demônio monstruoso focado em drenar a essência de aventureiros desavisados.", habitatSinais: "Rostos translúcidos tentando escapar de uma bocarra aberta no torso de uma monstruosidade que inspira almas.", attackPower: 51, life: 245 },
  "Avatar das Trevas": { descricao: "Uma entidade profana que personifica a escuridão suprema. O pesadelo final de qualquer expedição.", habitatSinais: "Átrios do Eclipse onde a ausência de luz se condensa num guerreiro alto sem feições que rasga o espaço.", attackPower: 60, life: 192 },
  // Bosses — Reino das Trevas
  "Alfa das Sombras": { descricao: "Predador abissal que comanda as matilhas sem forma do vazio.", habitatSinais: "Chefe do Andar 1 do Reino das Trevas; clareira engolida pelo breu exterior.", attackPower: 33, life: 157 },
  "Conde Vampiro Menor": { descricao: "Regente sanguinário das criptas exteriores do reino escuro.", habitatSinais: "Chefe do Andar 2 do Reino das Trevas; mausoléu principal das criptas negras.", attackPower: 39, life: 192 },
  "Necromante do Véu": { descricao: "Sacerdote da morte que tece espíritos como marionetes de guerra.", habitatSinais: "Chefe do Andar 3 do Reino das Trevas; ossuário velado por chamas pálidas.", attackPower: 45, life: 175 },
  "Assassino Lorde": { descricao: "Mestre supremo das lâminas ocultas; ataca antes que sua sombra apareça.", habitatSinais: "Chefe do Andar 4 do Reino das Trevas; galeria silenciosa de espelhos partidos.", attackPower: 51, life: 192 },
  "Rainha Banshee": { descricao: "Soberana dos lamentos cujo coro estilhaça a mente dos vivos.", habitatSinais: "Chefe do Andar 5 do Reino das Trevas; nave central da catedral profanada.", attackPower: 48, life: 210 },
  "Vampiro Ancestral": { descricao: "Progenitor imortal da linhagem noturna, sedento por almas heroicas.", habitatSinais: "Chefe do Andar 6 do Reino das Trevas; salão do trono carmesim.", attackPower: 54, life: 227 },
  "Aracne Sombria": { descricao: "Matriarca abissal que tece fios de escuridão sólida entre dimensões.", habitatSinais: "Chefe do Andar 7 do Reino das Trevas; cúpula tecida em breu sólido.", attackPower: 51, life: 245 },
  "Lich Supremo": { descricao: "Senhor absoluto das filactérias negras e dos exércitos sem vida.", habitatSinais: "Chefe do Andar 8 do Reino das Trevas; câmara suprema das filactérias.", attackPower: 60, life: 262 },
  "Arquidemônio Selado": { descricao: "Cataclismo vivo outrora aprisionado nas correntes mais fundas do abismo.", habitatSinais: "Chefe do Andar 9 do Reino das Trevas; prisão abissal de correntes rompidas.", attackPower: 69, life: 280 },
  "Senhor das Trevas": { descricao: "A consciência primordial da própria escuridão, soberano final do vazio.", habitatSinais: "Soberano Final (Andar 10 do Reino das Trevas); Trono do Eclipse Eterno.", attackPower: 84, life: 490 },
  "Eco Abissal": { descricao: "Projeção de puro breu conjurada pelo Senhor das Trevas para drenar luz e confundir os vivos.", habitatSinais: "Manifestação invocada diretamente pelo Senhor das Trevas no Trono Abissal.", attackPower: 42, life: 95 },
};
