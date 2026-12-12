# Dificuldades das Expedições — Documento de Design

Proposta para quatro dificuldades novas acima do Normal: **Desafiador → Pesadelo → Arcano → Calamidade**.

## 1. Objetivos

1. **Cada degrau é uma promessa clara.** O inimigo fica mais forte e a recompensa sobe junto. Também entra uma regra nova que muda o jeito de jogar, não só os números.
2. **O teto é de verdade.** Quem concluiu Trevas no Normal **não passa do andar 1** de Trevas em Calamidade (prova na seção 7).
3. **O jogador sobe junto.** Há sistemas novos de poder (Grau, Refino +10, Runas, Juramentos, habilidades Despertas). Um jogador no máximo consegue vencer Calamidade, mas só jogando bem.
4. **A habilidade do jogador continua importando.** Hoje o parry perfeito zera o dano. Nas dificuldades altas isso deixa de ser verdade (Ruptura), senão um jogador perfeito ignoraria qualquer multiplicador.
5. **O que o jogador já tem continua útil.** A arma favorita pode subir de Grau no Ferreiro, em vez de virar lixo a cada dificuldade.

## 2. Referências e o que aproveitar de cada uma

| Jogo | Como funciona | O que levamos |
|---|---|---|
| **Slay the Spire** (Ascensão) | Cada nível acrescenta **um** modificador, e eles se acumulam (mais elites, inimigos mais fortes, menos cura, chefe duplo no topo). | Regras **cumulativas** por dificuldade, cada uma fácil de explicar numa linha. |
| **Hades** (Pacto de Punição) | O jogador escolhe condições (ex.: inimigos com +20% a +100% de dano) e ganha recompensas pelo "Calor". | Os **Agouros** do Arcano: modificadores sorteados e visíveis, que às vezes trazem vantagem junto. |
| **Diablo III/IV** (Tormento) | Degraus que multiplicam vida e dano dos monstros, com recompensa crescente e liberação por progresso. | **Multiplicadores grandes e exponenciais** com recompensa proporcional, e cada degrau liberado pelo anterior. |
| **Last Epoch** (Corrupção) | Mais vida e dano dos inimigos andam junto com mais raridade, XP e loot exclusivo. A progressão é separada por linha do tempo. | Dificuldade **separada por expedição**, e loot **exclusivo** das dificuldades altas. |
| **Path of Exile** (níveis de mapa) | O nível da área define o nível do item, e afixos de monstro aumentam o risco e a recompensa. | O **Grau do item** depende da dificuldade em que caiu, e os **afixos de monstro** chegam aos inimigos comuns. |
| **Dead Cells** (Boss Cells) | Cada nível tira cura (fontes) e acrescenta pressão (Malaise, que pune quem demora). | **Menos cura** e a **Marca da Calamidade**, que pune ficar parado. |

Fontes: [Maxroll — dificuldade no D4](https://maxroll.gg/d4/resources/difficulty-overview), [PC Gamer — Torment em Lord of Hatred](https://www.pcgamer.com/games/rpg/blizzard-wants-diablo-4s-outrageous-damage-numbers-to-mean-something-again-in-lord-of-hatred-so-its-letting-you-crank-the-difficulty-up-to-near-impossible-levels-its-going-to-be-really-f-cking-hard), [Wiki do Hades — Heat](https://hades.fandom.com/wiki/Heat), [Prima — Pacto de Punição](https://primagames.com/gaming/hades-guide-pact-of-punishment-modifiers-heat), [Destructoid — Ascensões do StS2](https://www.destructoid.com/all-ascension-levels-in-slay-the-spire-2-and-how-they-work/), [Maxroll — Monolito do Last Epoch](https://maxroll.gg/last-epoch/monolith/beginner-guide), [PoE Wiki — Mapas](https://www.poewiki.net/wiki/Maps), [Wiki do Dead Cells — Malaise](https://deadcells.fandom.com/wiki/Malaise).

## 3. A escada

As dificuldades contam **por expedição**: concluir Gelo no Pesadelo libera Gelo no Arcano, e nada muda em Chamas. Os multiplicadores entram **por cima** da escala atual (`escalaInimigos` da expedição × `fatorVidaAndar`/`fatorAtaqueAndar`).

| | Normal | Desafiador | Pesadelo | Arcano | Calamidade |
|---|---|---|---|---|---|
| Libera ao | — | concluir no Normal | concluir no Desafiador | concluir no Pesadelo | concluir no Arcano |
| Vida dos inimigos | ×1 | ×1,5 | ×2,6 | ×4,8 | ×9 |
| Ataque dos inimigos | ×1 | ×1,05 | ×1,6 | ×2,1 | ×2,9 |
| Ouro | ×1 | ×1,5 | ×2,2 | ×3,2 | ×4,5 |
| XP | ×1 | ×1,3 | ×1,6 | ×2,0 | ×2,5 |
| Andar efetivo do loot | +0 | +1 | +2 | +3 | +4 |
| **Grau** dos itens que caem | 0 | I | II | III | IV |
| Ruptura (dano que passa no PERFEITO) | 0% | 0% | 10% | 20% | 30% |
| Recompensa exclusiva | — | Ecos | Ecos + Runas | Ecos + Runas + Pó Estelar | tudo + **Relíquias Calamitosas** |

Por que a curva é assim: a vida cresce mais que o ataque porque o jogador ganha mais dano do que vida com os sistemas novos. O ataque sobe devagar, mas a **Ruptura** e as regras novas fazem o dano recebido pesar de verdade.

## 4. Regras novas (cumulativas)

Cada dificuldade mantém as regras das anteriores e acrescenta as suas.

### Desafiador — "Os caçadores notaram você"
- **+50% de salas de Elite**.
- Elites ganham **1 afixo** (seção 5).
- Fogueiras curam **25% menos**.

### Pesadelo — "A masmorra reage"
- Elites ganham **2 afixos**, e inimigos comuns têm **25% de chance** de ter 1.
- **Ruptura 10%**: o parry PERFEITO deixa passar 10% do dano. A defesa ainda vale muito, mas já não é imunidade.
- Os chefes de **todos os andares** ganham uma 2ª fase ao chegar a 50% de vida (hoje só os soberanos têm). Na fase 2, um golpe PESADO a cada 3 turnos.
- A janela dourada da defesa fica **10% menor** (o marco Intocável compensa).

### Arcano — "A realidade dobra"
- **Agouros**: no começo de cada andar, sorteia-se **1 Agouro** (seção 6), mostrado na tela. No andar 6 em diante são **2**.
- Os minigames de defesa ficam **20% mais rápidos**.
- **Ruptura 20%**.
- O mercador tem 1 item a menos, e os preços sobem 25%.

### Calamidade — "Fim do mundo"
- **Marca da Calamidade**: cada sala sem derrotar o chefe do andar dá **+4% de dano** aos inimigos (cumulativo). A marca zera ao matar o chefe. Pune quem enrola e enche o inventário em salas fáceis.
- Todo inimigo comum tem **1 afixo**, e Elites têm **3**.
- **Ruptura 30%**.
- **O Espaço Seguro não funciona**: morrer é perder de verdade. É o pico de risco e recompensa de um jogo de extração.
- O chefe final ganha uma **3ª fase** (a 25% de vida) com uma mecânica nova por expedição.
- Fogueiras curam **50% menos** (no lugar dos 25% do Desafiador).

## 5. Afixos de monstro

Os afixos aparecem no nome (ex.: *Lobo Sombrio Vampírico Blindado*) e na ficha do Diário. Todos funcionam no combate por turnos de hoje.

| Afixo | Efeito | Como responder |
|---|---|---|
| Vampírico | Cura 20% do dano que causa. | Defender bem: dano bloqueado não cura. |
| Blindado | Recebe 30% menos dano até levar 3 golpes, depois a blindagem quebra. | Atacar com golpes múltiplos ou em área. |
| Regenerante | Cura 5% da vida máxima por turno. | Focar o alvo, aplicar Sangramento. |
| Espinhoso | Devolve 15% do dano corpo a corpo. | Magias e arcos. |
| Frenético | Abaixo de 30% de vida, +50% de ataque. | Guardar um golpe forte para finalizar. |
| Veloz | A cada 3 turnos, age duas vezes. | Prestar atenção à intenção mostrada. |
| Invocador | A cada 3 turnos, chama 1 lacaio fraco. | Matar primeiro. |
| Amaldiçoador | Os ataques aplicam uma condição aleatória (Queimando, Envenenado…). | Antídotos, passivas de resistência. |
| Explosivo | Ao morrer, dispara um ataque em ÁREA (minigame de defesa). | Não matar com a vida baixa. |
| Anulador | Ignora a primeira habilidade usada contra ele em cada combate. | Abrir com ataque básico. |

## 6. Agouros (Arcano e Calamidade)

Alguns Agouros trazem vantagem junto com o risco, como as condições do Hades. Isso deixa a escolha de seguir em frente interessante.

| Agouro | Efeito |
|---|---|
| Lua de Sangue | Inimigos curam 10% ao acertar você. |
| Névoa Arcana | Habilidades custam 30% mais mana e EP. |
| Fome | Curas e poções curam 50% menos. |
| Eclipse | Janela dourada da defesa 20% menor. |
| Peste | Condições duram +1 turno, nos dois lados. |
| Maré Caótica | A cada 3 turnos, um inimigo ganha uma intenção extra. |
| Ganância | +40% de ouro, mas o mercador cobra 50% a mais. |
| Vigília | Não há fogueira neste andar; ao concluí-lo, +1 baú Épico. |

## 7. Prova: o veterano do Normal não passa do andar 1 em Calamidade

Herói "veterano", que concluiu Trevas no Normal, começando uma run (nível 1):
- Arma: **Foice do Ceifeiro +5** (Única, 188 de dano base). Com Guerreiro e Anel de Cinzas dá **304 de dano por golpe**.
- Vida **250** (100 + armadura Lendária de +150).
- **19 de DEF** (24% de redução).

Números tirados do jogo pelo simulador da fase 7 (`npm run simular`): escala de Trevas ×1,35, média dos três comuns do andar 1, chefe Alfa das Sombras com a 2ª fase contada como vida a mais:

| Andar 1 de Trevas | Comum: vida (golpes) | Comum: dano por ataque (no PERFEITO) | Chefe: vida (golpes) | Chefe: normal/pesado |
|---|---|---|---|---|
| Normal | 99 (1) | 28 (0) | 424 (2) | 43 / 70 |
| Desafiador | 149 (1) | 30 (0) | 636 (3) | 46 / 73 |
| Pesadelo | 257 (1) | 45 (4) | 1.267 (5) | 70 / 112 |
| Arcano | 475 (2) | 60 (12) | 2.340 (8) | 92 / 147 |
| **Calamidade** | **891 (3)** | **83 (24)** | **4.387 (15)** | **127 / 204** |

Em Calamidade, o andar 1 tem ~7 salas com 2–3 inimigos (todos com afixo), mais o chefe. São uns **80 golpes do jogador** e **mais de 60 ataques inimigos**.
- **Mesmo defendendo tudo PERFEITO**, a Ruptura faz passar ~24 por ataque: são **mais de 1.500 de dano** contra 250 de vida, e as fogueiras curam metade.
- **Sem defender perfeito**, 3 golpes comuns matam.
- O chefe do andar 1 sozinho pede 15 golpes, e o pesado dele tira 80% da vida.

O veterano **não passa do andar 1**, e isso não depende de azar.

Já no Desafiador o mesmo veterano joga confortável, e no Pesadelo sente a mudança. A escada é íngreme no fim, não no começo. A seção 13 mostra isso medido.

## 8. Os sistemas que fazem o jogador subir junto

### 8.1 Grau do item (o pilar)
- Todo item que cai ou é forjado numa dificuldade vem com o **Grau** dela: 0 (Normal) até IV (Calamidade). Aparece como `Foice do Ceifeiro ◆◆◆`.
- **Arma:** dano base ×1,4 por Grau (Grau IV = ×3,84). **Armadura:** vida e DEF ×1,35 por Grau. **Acessório:** +1 em cada bônus de atributo por Grau.
- **Elevar Grau** no Ferreiro (nova aba): leva a arma ao próximo Grau gastando **Fragmentos de Grau** da dificuldade correspondente, mais ouro. Assim a arma favorita acompanha o jogador. Itens que caem já com o Grau alto são o atalho para quem tem sorte.
- O refino continua por cima (multiplica o dano final).

### 8.2 Refino +6 a +10
- Liberado ao concluir qualquer expedição no Arcano.
- Cada nível dá **+6%** (até +10 = ×1,70 no total, contra ×1,40 hoje).
- Custo: ouro alto mais **Pó Estelar** (só cai no Arcano e na Calamidade).
- O desconto do Mestre Ferreiro continua só até o +3.

### 8.3 Runas (encaixes)
- Itens de Grau II ganham **1 encaixe**, e os de Grau IV ganham **2**.
- As runas caem a partir do Pesadelo e definem a build mais do que o poder bruto. Exemplos:
  - Runa da Fúria: +12% de dano.
  - Runa da Égide: o PERFEITO cura 3% da vida.
  - Runa do Eco: 15% de chance de repetir a habilidade.
  - Runa da Sangria: os críticos aplicam Sangramento.
  - Runa do Bastião: +10% de vida máxima.
  - Runa da Clareza: −1 turno nas condições recebidas.
- Uma runa pode ser trocada de item, mas a que sai é destruída. Isso cria decisões.

### 8.4 Altar dos Juramentos (meta-progressão permanente)
- Moeda nova, **Ecos**, que cai em cada andar concluído no Desafiador ou acima (mais Ecos quanto maior a dificuldade).
- Uma árvore curta de nós com teto. Nada é infinito, então o poder fica controlado.

| Ramo | Nós (cada um com 3–5 níveis) | Teto |
|---|---|---|
| Lâmina | +3% de dano por nível · críticos +5% de dano | ~+35% de dano |
| Égide | +4% de vida por nível · Ruptura −2 pontos | ~+30% de vida, Ruptura −6 |
| Saber | começar a run no nível 2/3 · +1 ponto de atributo inicial | 2 níveis e 2 pontos |
| Viajante | +1 espaço de consumível · poções +15% | — |

- Inspirado no Espelho da Noite (Hades) e no castelo de Rogue Legacy, só que com teto, para a Calamidade não virar farm.

### 8.5 Habilidades Despertas e cartas Míticas
- Liberadas ao concluir qualquer expedição no Pesadelo.
- Uma habilidade no nível 3 pode virar **Desperta** (nível 4). A carta de evolução aparece nos andares 4, 7 e 10, com efeito novo, não só número maior. Exemplo: *Bola de Fogo Desperta* deixa uma poça queimando por 2 turnos.
- Raridade nova de carta, **MÍTICA**, só no Arcano e na Calamidade. É mais rara que a Lendária e muda regras, por exemplo: "seu parry PERFEITO dispara um contra-ataque".

### 8.6 Relíquias Calamitosas
- Uma Única nova por expedição, que só cai do chefe final na Calamidade (chance baixa, como as exclusivas de hoje). Exemplo: *Coroa do Eclipse*: "a Marca da Calamidade também aumenta o SEU dano".
- São troféus que definem a build, sem ser obrigatórios.

### 8.7 Orçamento de poder

| Fonte | Ganho de dano no topo |
|---|---|
| Grau IV da arma | ×3,84 |
| Refino +10 (vs. +5) | ×1,21 |
| Juramentos (Lâmina) | ×1,35 |
| Runas | ×1,25 |
| Despertas e Míticas | ×1,20 |
| **Total** | **≈ ×9,4** |

A vida dos inimigos sobe ×9 na Calamidade. Um jogador **no máximo** mata na Calamidade mais ou menos no ritmo do Normal. O que o separa do Normal é a **Ruptura, os afixos, os Agouros e a Marca**: a dificuldade final testa habilidade e build, não só números.

Ao **entrar** em cada dificuldade nova, o jogador típico está uns **1,5–2,2× abaixo** dos inimigos. O próprio farm daquela dificuldade (Grau, Ecos, Runas) fecha essa diferença antes da próxima.

## 9. Economia e materiais novos

| Item | Onde cai | Uso |
|---|---|---|
| Fragmento de Grau I–IV | Chefes e elites da dificuldade correspondente | Elevar Grau |
| Ecos | Cada andar concluído (Desafiador ou acima) | Altar dos Juramentos |
| Runas | Baús e chefes, do Pesadelo em diante | Encaixes |
| Pó Estelar | Arcano e Calamidade | Refino +6 a +10 |

Os multiplicadores de ouro e XP da tabela da seção 3 valem para inimigos, salas e baús. O XP maior faz o herói chegar a níveis mais altos na mesma run, o que também ajuda na escalada.

## 10. Interface

- **Expedições (cartazes):** abaixo do botão Preparar, um seletor `◀ Normal ▶` com as 5 dificuldades. As bloqueadas mostram o cadeado e "Conclua no X". Cada dificuldade tem uma cor: Normal cinza, Desafiador verde, Pesadelo vermelho, Arcano azul-violeta, Calamidade dourado com preto.
- O cartaz mostra o **multiplicador de recompensa**, o **Grau** dos drops e as **regras ativas** em linhas curtas.
- **Durante a run:** um selo da dificuldade no HUD. Os Agouros do andar ficam no topo do log e o contador da Marca fica no HUD.
- **Ferreiro:** nova aba "Elevar Grau" no mesmo layout de bigorna. O refino mostra a escada até +10 quando liberado.
- **Lobby:** novo atalho "Altar dos Juramentos".
- **Marcos novos:**
  - Vencer Pesadelo em qualquer expedição: +1 Runa garantida por run.
  - Vencer Calamidade: título e cor de nome especial.

## 11. Plano de implementação (fases)

1. **Fundação.** Tipo `Dificuldade` e tabela em `balance.ts`. Multiplicadores de vida, ataque, ouro, XP e loot, liberação por expedição no save, seletor nos cartazes, selo no HUD. *Já dá para jogar as 4 dificuldades só com números.*
2. **Regras.** Afixos (enemies.ts mais as intenções), Ruptura (`registrarGolpe` e os minigames), elites a mais, cura reduzida, 2ª fase dos chefes.
3. **Grau e Ferreiro.** Grau nos itens salvos, Fragmentos, aba Elevar Grau, nome com ◆.
4. **Arcano e Calamidade.** Agouros, minigames mais rápidos, mercador, Marca da Calamidade, Espaço Seguro desativado, 3ª fase do chefe final.
5. **Meta.** Ecos e Altar dos Juramentos, Runas e encaixes, Refino +10 e Pó Estelar.
6. **Conteúdo de topo.** Habilidades Despertas, cartas Míticas, Relíquias Calamitosas, marcos.
7. **Ajuste.** Um script de simulação (como o da seção 7) roda cada dificuldade contra builds de referência. Os números finais saem dele.

Cada fase deixa o jogo jogável, então dá para lançar e testar uma de cada vez.

## 12. Riscos

- **Save antigo:** o Grau começa em 0 para todos os itens, e as dificuldades começam bloqueadas, com o Normal liberando o Desafiador para quem já concluiu.
- **Explosão de números na tela:** o dano chega na casa dos milhares. Vale usar "1,2 mil" no log a partir de 10.000.
- **Farm infinito na Calamidade:** os Juramentos têm teto, e as Relíquias são troféus, não exigências.
- **Ruptura frustrante:** a Égide dos Juramentos e a Runa da Égide dão resposta. O jogador sempre tem um jeito de investir em defesa.

## 13. Resultado da simulação (fase 7)

`npm run simular` roda `scripts/simularDificuldades.ts`, uma simulação Monte Carlo com as fórmulas reais do jogo: herói, Foice e Couraça, refino, Grau, Juramentos, runas, inimigos, multiplicadores e intenções.
- Opções: `--exp <id>`, `--runs <n>`, `--seed <n>`.
- `--set 1.ataque=1.1` testa um número sem editar o `balance.ts`.
- O script sai com código 1 se alguma meta falhar.

**Premissas do modelo**
- Cada andar tem 5 combates de 1 a 3 inimigos, 1 fogueira e o chefe.
- Cada afixo vale +20% de vida e +8% de dano.
- A defesa ativa vira chances de PERFEITO, PARCIAL ou FALHA em três perfis: Mediano (45/35), Bom (70/22) e Excelente (85/12). A janela dourada menor e os minigames mais rápidos reduzem essas chances.
- O jogador farma 3 runs completas em cada dificuldade antes de subir. Os Ecos vão para o Altar, sempre no nível mais barato.
- A âncora é que o veterano conclui o Normal. Para chegar a ela, as habilidades, as poções achadas e as curas entram como um ajuste fixo: dano ×2, 50% de área, 4% de cura por turno e 2 poções por andar.

**Builds de referência** (dano médio por golpe no nível inicial)

| Build | Grau | Refino | Juramentos / runas / extras | Dano | Vida |
|---|---|---|---|---|---|
| Veterano do Normal | 0 | +5 | — | 313 (×1,00) | 250 |
| Entrando no Pesadelo | I | +5 | 39 Ecos | 469 (×1,50) | 327 |
| Entrando no Arcano | II | +5 | 117 Ecos, 1 runa de cada | 783 (×2,50) | 548 |
| Entrando na Calamidade | III | +8 | 237 Ecos, 1 runa de cada, extras ×1,10 | 1.496 (×4,78) | 819 |
| No máximo | IV | +10 | Juramentos no máximo, 2 runas de cada, extras ×1,20 | 2.774 (×8,86) | 1.118 |

**Resultado em Trevas** (1.500 runs por célula, jogador Bom salvo indicação)

| Situação | Passa do andar 1 | Conclui |
|---|---|---|
| Veterano no Normal | 100% | 90% |
| Veterano no Desafiador | 100% | 72% |
| Veterano no Pesadelo | 100% | 0% (chega ao andar 5 em 92%) |
| Veterano na Calamidade (Bom / Excelente) | 5% / 11% | 0% |
| Quem entra no Pesadelo / depois do farm | 100% / 100% | 1% / 78% |
| Quem entra no Arcano / depois do farm | 100% / 100% | 1% / 61% |
| Quem entra na Calamidade | 99% | 0% |
| No máximo na Calamidade (Mediano / Bom / Excelente) | 100% | 3% / 36% / 67% |

**Ajustes que saíram dela**
- **Ataque do Desafiador: ×1,25 → ×1,05.** Com ×1,25, o veterano concluía só 45% das runs, porque o dano dos andares 9 e 10 somado às elites com afixo virava um muro. O Desafiador passa a pesar na vida (×1,5) e nas elites, não no dano recebido.
- **Ataque da Calamidade: ×2,8 → ×2,9.** Com ×2,8, o veterano passava do andar 1 em 7% das runs. Com ×2,9 são 5%, e quem está no máximo e joga Excelente ainda conclui 67%.

**Metas conferidas (20/20)**
- A distância ao entrar em cada dificuldade fica entre 1,50× e 1,92×, dentro da faixa de 1,5–2,2 da §8.7.
- O farm de cada degrau fecha essa distância (1,00× a 1,04×).
- No máximo, a Calamidade tem o ritmo do Normal (1,02×), e o orçamento de poder dá ×8,9.

**Limites**
- As metas da §7 valem para **Trevas**. Nas outras expedições, o veterano com a Foice +5 atravessa a Calamidade, porque essa build é forte demais para elas. Cada uma pediria um veterano com o equipamento dela.
- O modelo não tem eventos, loja, baús nem troca de equipamento durante a run.
- O efeito de cada habilidade e cada afixo é médio, não individual.

