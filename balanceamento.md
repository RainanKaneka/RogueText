# RogueText — Balanceamento (dezembro/2026)

Todos os números de curva estão em [balance.ts](balance.ts). Para ajustar o jogo, mexa primeiro lá.

As tabelas abaixo vêm de um simulador da progressão que usa as fórmulas reais do jogo. O cenário é um Guerreiro que joga todas as salas, coloca os pontos em FOR e troca de arma no ritmo esperado. São médias: parry, habilidades e críticos mudam o resultado de cada luta.

---

## 1. Diagnóstico (antes)

| Problema | Números |
|---|---|
| Inimigos escalavam rápido demais | Vida ×1,45 e ataque ×1,38 **por andar**. No andar 10, um inimigo comum tinha ×28 de vida (≈2.500) e o boss ≈7.900. O dano do jogador cresce ~×8 no mesmo trecho. |
| Ouro e XP atrelados à vida escalada | Recompensa = 2,5×ATK + 1,5×Vida (já escalados). Uma Masmorra completa rendia **~118 mil de ouro**, mais que a Excalibur (100 mil) na Loja. |
| Baús entregavam Única de graça | Boss dos andares 9–10 dava **Baú Único garantido**. O Baú Épico (andares 5–6) tinha 8% de Única e 32% de Lendária. |
| Defesa quase não contava | Redução = DEF/(DEF+100): 15 de DEF reduzia só 13%. |
| Consumíveis viravam inúteis | Poção de Cura curava 30 fixos. No fim de uma run a vida máxima passa de 800. |
| Magias ficavam para trás | Habilidades físicas multiplicam a arma; magias têm base fixa (10–50). No fim, Bola de Fogo dava menos que um ataque básico. |
| Receitas baratas para a raridade | Couraça do Errante e Colar da Revigoração eram **Lendários** feitos só com materiais tier 2–3. Anel da Sangria (Épico) só com tier 1–2. |
| Arma inicial melhor que arma comprada | A Espada Quebrada (FOR B) passava a Espada Longa (FOR C) a partir de ~10 de FOR. |
| Machado Anão | Arma Rara com 45 de dano base por 1.200G, mais que a Espada Bastarda (40, 2.500G). |

---

## 2. Alvos de design

### Quando o jogador deve ter cada raridade

Cada expedição tem um **teto de loot**. Loot é sorte; a **Loja** é escolha e ritmo garantido.

| Raridade | Onde cai | Na Loja |
|---|---|---|
| Comum | Masmorra, andares 1–3 | Desde o início |
| Rara | Masmorra, até o andar 3 (~90%) | Desde o início |
| Épica | Masmorra: ~50% no andar 4, garantida no boss do andar 7 | Libera ao alcançar o andar 5; ~1 Masmorra de ouro |
| Lendária | Masmorra: só ~4,5% por run. Montanha/Chamas: garantida até o andar 9 | Libera ao concluir Montanha ou Chamas; ~1 run delas |
| Única | Só nas Trevas (~28% por run completa) ou forjada (Exclusivas) | Libera ao concluir as Trevas; ~3–4 runs das Trevas |

Tetos: Masmorra até Épica (5% de chance de manter uma Lendária; Única vira Épica). Montanha e Chamas até Lendária. Trevas sem teto.

As expedições difíceis também antecipam o loot. O **andar efetivo** é o andar mais um bônus pela dificuldade: +2 na Montanha, +2 nas Chamas e +3 nas Trevas.

### Ritmo de combate

Masmorra, Guerreiro com Espada Longa → Espada Bastarda (andar 4) → Martelo de Guerra (andar 7):

| Andar | Nível | Vida do herói | Golpes p/ matar inimigo comum | Golpes p/ matar boss | Golpes que o herói aguenta |
|---|---|---|---|---|---|
| 1 | 1 | 100 | 1,1 | 5 | 12 |
| 4 | 5 | ~330 | 2,2 | 7 | 19 |
| 7 | 9 | ~620 | 2,8 | 7,5 | 19 |
| 10 | 13 | ~890 | 6,8 | 22 | 12 |

Nas expedições difíceis, com Épica/Lendária no início e Lendária/Única no fim, inimigos comuns caem em 1–8 golpes e o herói aguenta de 5 a 10 golpes deles e de 2 a 6 do boss. Parry e defesa ativa ficam essenciais.

### Economia: ouro extraído numa run completa

| Expedição | Antes | Agora | Morrer no andar 5 (50%) |
|---|---|---|---|
| Masmorra Antiga | ~118.000 | ~6.600 | ~660 |
| Montanha de Gelo | ~260.000 | ~14.700 | ~1.650 |
| Reino das Chamas | — | ~18.900 | ~2.100 |
| Reino das Trevas | — | ~23.000 | ~2.250 |

Preços da Loja: Comum 150–500, Rara 900–2.500, Épica 5–10 mil, Lendária 12,5–24 mil, Única 63–102 mil. Uma Épica sai em ~1 Masmorra, uma Lendária em ~1 Montanha e uma Única em 3–4 runs das Trevas.

---

## 3. O que mudou

### Inimigos e recompensas ([balance.ts](balance.ts), [Controller.ts](Controller.ts))
- **Escala por andar:**
  - Vida ×1,24 por andar (era 1,45). No andar 10 fica ×6,9.
  - Ataque ×1,21 por andar (era 1,38). No andar 10 fica ×5,6.
- **Recompensas desacopladas da escala:**
  - XP e ouro saem dos atributos-base do inimigo, já com os multiplicadores de expedição, elite e boss.
  - Crescem ×1,24 por andar.
  - O ouro usa 12% do valor bruto.
- **Mercador e eventos (?):** os preços acompanham a mesma curva (×1,24 por andar, era 1,38).
- **Viagem rápida:** a simulação usa as mesmas fórmulas de recompensa. Ela mantém a estimativa antiga de 9 salas × 2 monstros por andar, então pular andares ainda dá um pouco mais de XP do que jogá-los (ex.: pular para o andar 8 ≈ nível 13).
- **Ouro de consolação** (sem habilidade para evoluir): 50 por andar (era 150).

### Defesa ([balance.ts](balance.ts), [enemyIntents.ts](enemyIntents.ts))
- A redução virou DEF/(DEF+60):

  | DEF | Antes | Agora |
  |---|---|---|
  | 10 | 9% | 14% |
  | 25 | 20% | 29% |
  | 50 | 33% | 45% |

### Loot ([artefacts.ts](artefacts.ts), [balance.ts](balance.ts))

**Pesos de cada baú**

| Baú | Comum | Rara | Épica | Lendária | Única |
|---|---|---|---|---|---|
| Comum | 80 (era 70) | 19 (era 25) | 1 (era 5) | — | — |
| Raro | — | 86 (era 65) | 13 (era 30) | 1 (era 5) | — |
| Épico | — | — | 86 (era 60) | 13 (era 32) | 1 (era 8) |
| Lendário | — | — | — | 92 (era 70) | 8 (era 30) |

O bônus de Sorte no baú agora vai até 20 de peso (era 35).

**Baú do boss, por andar efetivo**

| Andar efetivo | Agora | Antes |
|---|---|---|
| 1–3 | Comum | Comum (1–2) |
| 4–6 | Raro | Raro (3–4) |
| 7–10 | Épico | Épico (5–6) |
| 11+ | Lendário | Lendário (7–8) |
| 9–10 | — | Único garantido |

O boss final da Masmorra (andar efetivo 10) dá Baú Épico. Lendário só nos últimos andares das expedições difíceis.

**Teto por expedição** (`tetoLootExpedicao` em [balance.ts](balance.ts)): aplicado a todo baú aberto (boss, elite, tesouro, eventos). A arma solta já não passa de Épica.

**Baú da elite, por andar efetivo**

| Andar efetivo | Chance do baú melhor | Senão |
|---|---|---|
| 1–3 | 25% Raro | Comum |
| 4–6 | 8% Épico | Raro |
| 7+ | 35% Épico | Raro |

**Sala do Tesouro, por andar efetivo**

| Andar efetivo | Épico | Raro | Resto |
|---|---|---|---|
| 1–3 | 2% | 20% | Comum |
| 4–6 | 6% | 44% | Comum |
| 7+ | 22% | 75% | 3% Lendário |

A Sorte soma até +10% na Sala do Tesouro.

**Arma solta após combate:** a raridade agora é sorteada por peso (antes era uniforme). Elites multiplicam por 1,5 o peso das raridades acima de Comum.

| Andar efetivo | Comum | Rara | Épica |
|---|---|---|---|
| 1–3 | 85 | 15 | — |
| 4–6 | 55 | 42 | 3 |
| 7+ | 25 | 60 | 15 |

### Loja ([Controller.ts](Controller.ts), `bloqueioLoja` em [balance.ts](balance.ts))
- Itens de raridade ainda não liberada (armas, armaduras e acessórios) aparecem com 🔒 e o que falta para liberar.
- Épica: alcançar o andar 5 em qualquer expedição. Lendária: concluir Montanha ou Chamas. Única: concluir as Trevas.

### Armas ([artefacts.ts](artefacts.ts))
- **Faixas largas e sobrepostas:** dano e preço de todas as 44 armas foram refeitos (ver seção 4). Uma Rara forte encosta numa Épica fraca.
- **Requisito de atributo:** as armas fortes de cada raridade pedem um mínimo no atributo principal. Abaixo dele, causam 30% menos dano. Os valores cabem numa run, já que o nível zera:

  | Arma | Requisito |
  |---|---|
  | Katana / Machado Anão | 8 DES / 8 FOR |
  | Cajado de Cristal / Espada Bastarda | 9 INT / 10 FOR |
  | Martelo de Guerra / Espada do Crepúsculo | 11 FOR |
  | Machado do Carrasco | 13 FOR |
  | Arco Longo Élfico / Osso do Lich | 14 DES / 15 INT |
  | Mandoble do Titã | 17 FOR |
  | Báculo do Vazio / Excalibur | 18 INT / 20 FOR |

  O requisito aparece na Loja, na carta de recompensa e no inventário (tag laranja quando você não atende).
- **Espada Quebrada:** escala FOR C / DES D (era B/C). Não passa mais as armas comuns compradas.
- **Armas Comuns:** mantêm a base (só o Arco Curto cai de 24 para 20), para não enfraquecer o começo da run.
### Outros itens ([artefacts.ts](artefacts.ts))
- **Receitas:**
  - Couraça do Errante (Lendária): +2 Escama Dracônica Ancestral (tier 10, do boss do andar 9).
  - Colar da Revigoração (Lendário): +3 Sangue Regenerativo Puro (tier 7) e 2 Poeiras de Embalsamamento.
  - Anel da Sangria (Épico): 2 Pontas de Chifre Bruto (tier 7) no lugar das Asas de Quiróptero.
- **Consumíveis escalam com o herói:**
  - Poção de Cura: 25% da vida máxima.
  - Cura Gradual: 10% por turno.
  - Mana e Energia: 35% do máximo.
  - Fogo Líquido: +6 de dano e +3 de queimadura por nível.
  - Os mínimos antigos continuam valendo.

### Habilidades ([actions.ts](actions.ts))
- **Base das magias:** as magias de base fixa (Bola de Fogo, Cura Mágica, Drenar Vida, Raio Negro, Rajada Mística, Relâmpago e Nevasca) crescem +10% por nível do herói: ×1,7 no nível 8 e ×2,2 no nível 13. O bônus de INT/SOR continua por cima.
- **Sorteio:** Lendárias aparecem a partir do nível 10, com 5% de base (antes: nível 8, 8%). Épicas continuam a partir do nível 5.

**Segunda rodada: poder relativo das skills.** Dano por uso comparado ao ataque básico, em 4 pontos da progressão (Masmorra andares 4/7/10 e Trevas andar 10), somando todos os alvos:

| Habilidade | Raridade | Início | Meio | Fim | Trevas |
|---|---|---|---|---|---|
| Golpe Forte | Rara | 1,5× | 1,9× | 2,8× | 2,7× |
| Cortes em Leque | Rara | 1,6× | 2,3× | 3,3× | 3,1× |
| Rajada Mística | Rara | 1,7× | 2,3× | 3,5× | 2,5× |
| Drenar Vida | Rara | 1,2× | 1,4× | 2,0× | 1,5× (+ cura) |
| Bola de Fogo | Comum | 2,0× | 2,1× | 3,7× | 2,6× |
| Relâmpago | Épica | 1,9× | 2,5× | 3,9× | 2,8× |
| Raio Negro | Épica | 1,8× | 1,7× | 2,3× | 1,6× (+ roubo de vida, sem mana) |
| Mata-Gigantes | Épica | 0,9× | 1,4× | 3,0× | 3,7× (forte contra alvos grandes) |
| Nevasca | **Lendária** | 5,2× | 4,0× | 4,7× | 3,1× (+ paralisia) |

Mudanças:
- **Nevasca: Épica → Lendária.** Era a skill mais forte do jogo (4–5× em área, mais paralisia) disponível desde o nível 5. Agora é a segunda Lendária do sorteio; antes a única era a Fúria Descontrolada.
- **Rajada Mística (Rara):** base 12/18/25 → 10/14/20 e no máximo 3 projéteis (eram 4). Superava as Épicas no fim (5,2×), custando só 15 MP e devolvendo mana. Também corrigi um bug: a versão usada em combate (no Controller) ignorava o +10% por nível.
- **Sorte de Principiante (Comum):** o turno extra chegava a 40% (5% + 2% por SOR). Um Bardo com 10 de Sorte agia ~25% mais vezes por uma passiva comum. Agora: 4/7/10% + 0,8% por SOR, teto 25%.
- **Canção Enlouquecedora (Épica, Bardo):** atordoava todos os inimigos sempre, o que travava lutas normais a cada turno. Agora atordoa cada inimigo com 50/60/70% de chance.
- **Grito de Guerra (Rara):** era +10/16/25 de dano fixo por 2–3 turnos. Gastar um turno para isso dava prejuízo (ex.: +20 de dano total contra 25 de um ataque). Agora +25%/+35%/+50% em arma e técnicas por 3/3/4 turnos.
- **Regeneração (Rara):** 4/8/14 HP fixos por turno sumiam no fim (14 de 900 de vida). Agora 1,5%/2,5%/3,5% da Vida máxima (mínimo 4/8/14).
- **Mestre de Armas (Comum):** só dava dano fixo (+3/+6/+10), irrelevante no fim. Agora +2/+4/+6 fixo e +4%/+7%/+10% no dano da arma.
- **Custos de Vida escalam:** 20 ou 12 HP fixos viravam de graça com 1.000+ de vida. Agora vale o maior entre o fixo e uma % da Vida máxima: Fúria Berserker 6%, Raio Negro 3%, Fúria Descontrolada 12%.
- **Raio Negro (Épica):** escala de INT 15% fixa → 15/20/25% por nível da skill. Ficava abaixo da Rara Drenar Vida no fim.
- **Drenar Vida (Rara):** escala de INT 15/20/25% → 18/24/30%.
- **Mata-Gigantes (Épica):** % da vida 15/20/28% → 18/22/28%. Ainda é fraca contra inimigos comuns e forte contra elites e bosses, que é o papel dela.

Sem mudança: Golpe Forte, Cortes em Leque, Bola de Fogo, Relâmpago, Cura Mágica, Postura Defensiva, Velocidade, Evasivo, Fúria Berserker (bônus de FOR), Fúria Descontrolada (exceto o custo) e as passivas de classe.

---

### Conteúdo novo: 11 habilidades e 10 armas ([actions.ts](actions.ts), [artefacts.ts](artefacts.ts))

Calibradas no mesmo modelo (dano por uso ÷ ataque básico, Masmorra andares 4/7/10 e Trevas andar 10).

**Habilidades**

| Habilidade | Raridade | Custo | O que faz | Poder |
|---|---|---|---|---|
| Golpe Duplo | Comum | 15 EP | 2 golpes (arma ×0,5→0,7 + DES), cada um pode critar | 1,2–2,1× |
| Seta Arcana | Comum | 10 MP | Projétil barato de alvo único (INT); nv3 devolve 5 MP ao abater | 1,0–1,6× |
| Lâmina Envenenada | Rara | 20 EP | Golpe (DES) + Envenenado 3–4t (20→30% do golpe por turno) | 1,3–3,2× somando o veneno |
| Barreira Arcana | Rara | 25 MP | -30/-40/-50% de dano recebido por 2–3t; nv3 cura 4%/turno | Defesa do mago (a Postura é de energia) |
| Execução | Épica | 30 EP | Golpe (FOR); ×2 em alvo abaixo de 35% (nv3: ×2,5 abaixo de 40%); devolve 15 EP ao matar | 1,3–2,1×; 2,6–5,2× finalizando |
| Maldição Ancestral | Épica | 25 MP | Todos ficam Vulneráveis (+25% de dano) 2–3t e Envenenados 3t | 2,5–3,4× em veneno + o bônus de Vulnerável |
| Lâmina Fantasma | Lendária | 40 EP | Golpeia todos os inimigos (arma ×1,0→1,5 + DES), cada golpe pode critar | 2,8–5,2× |
| Cometa | Lendária | 45 MP | Grande dano no alvo (INT+SOR) e 40% nos demais; nv3 queima | 3,8–5,7× |
| Renascer das Cinzas | Lendária | Passiva | 1× por combate, um golpe fatal deixa você com 15/25/35% da Vida | Seguro de vida |
| Juízo Final | Única | Toda MP+EP (mín. 40) | Gasta tudo e causa (gasto × 0,7→1,0) + arma em todos; nv3 atordoa comuns | Explosão de 1× por luta; ~15–20% de um boss das Trevas |
| Eco Primordial | Única | Passiva | 20/25/30% de chance de a habilidade usada se repetir de graça (não vale para Juízo Final nem Rajada Mística) | +20–30% no rendimento das ativas |

- **Únicas no sorteio:** a partir do nível 15, com 1,5% de base (+ Sorte). Isso dá ~2% das cartas oferecidas: na prática, só aparecem nas expedições difíceis. Se não houver Única disponível, cai para Lendária.
- O sorteio de Lendárias agora tem 4 opções (Fúria Descontrolada, Nevasca, Lâmina Fantasma, Cometa) mais a passiva Renascer das Cinzas.

**Armas** (dano com 14 no atributo principal; preço pela mesma fórmula das demais)

| Arma | Raridade | Poder | Escala | Requisito | Efeito ao acertar | Preço |
|---|---|---|---|---|---|---|
| Machadinha de Lenhador | Comum | 32 | FOR C | — | 12%: Sangramento 2t | 450 |
| Varinha de Faíscas | Comum | 29 | INT C | — | 15%: Queimando 2t | 400 |
| Florete do Duelista | Rara | 55 | DES A | 9 DES | 20%: Vulnerável 1t | 2.050 |
| Cetro de Sangue | Rara | 46 | INT B | — | Recupera 6% do dano como Vida | 1.600 |
| Alabarda do Vigia | Épica | 82 | FOR B / DES B | — | Atinge os vizinhos do alvo com 30% | 8.000 |
| Orbe da Tempestade | Épica | 80 | INT A / SOR C | 11 INT | 25%: raio em outro inimigo (50%) | 7.500 |
| Arco da Aurora | Lendária | 142 | DES S | 15 DES | 25%: segunda flecha (50%) | 18.500 |
| Martelo Rúnico do Trovão | Lendária | 158 | FOR S / INT C | 16 FOR | 15%: Atordoado 1t (bosses resistem) | 21.500 |
| Lâmina do Eclipse | Única | 212 | DES A / INT A / SOR B | 18 DES | Recupera 8% do dano; 15%: Vulnerável 2t | 82.500 |
| Cetro do Primeiro Rei | Única | 226 | INT S / SOR A | 19 INT | 20%: eco em todos os outros (40%) | 92.000 |

As armas novas entram nos baús, nos drops e na Loja pelas regras de sempre (teto por expedição e liberação por progresso).

---

## 4. Poder por raridade (referência)

Dano de ataque básico com 14 no atributo principal e 3 nos outros (sem penalidade de requisito):

| Raridade | Antes | Agora | Fracas | Fortes |
|---|---|---|---|---|
| Comum | 22–41 | 22–37 | Punhal Enferrujado | Arco Curto, Maça de Ferro |
| Rara | 37–57 | 32–64 | Clarinete Sombrio, Flauta Espectral | Espada Bastarda, Cajado de Cristal, Machado Anão |
| Épica | 71–91 | 62–100 | Violino da Perdição | Machado do Carrasco, Espada do Crepúsculo |
| Lendária | 97–136 | 112–170 | Cetro do Arcano | Mandoble do Titã, Espada Incandescente |
| Única | 146–169 | 185–240 | Agulha do Destino | Excalibur |

A raridade define o teto e a complexidade do item. Dentro de cada faixa, a arma forte cobra um requisito e a fraca é a opção flexível. Lendárias e Únicas ficaram bem acima das Épicas para marcar o endgame.

---

## 5. Pontos para observar em playtest
- **Bosses finais:** pedem 22–37 ataques básicos, então o jogador precisa de habilidades. Se ficar arrastado, reduza o `* 2.0` de vida do boss em `gerarInimigos`.
- **Início das expedições difíceis:** o andar 1 da Montanha ou das Trevas é duro sem loadout. É intencional (exigem concluir a Masmorra), mas vale sentir.
- **Mata-Gigantes:** tira % da vida do alvo sem teto em inimigos comuns. Com a nova escala ficou equilibrada; se voltar a dominar, aplique o teto também a elites.
- **Requisitos no começo da run:** como o nível zera, uma Lendária com requisito alto rende 70% até o meio da expedição. É a troca pensada (flexível × pico), mas vale ver se não frustra.
- **Bardo e Necromante:** as armas de bardo escalam com Sorte e ficam abaixo da mediana no ataque básico. Compensam por habilidades e Sorte (loot), mas merecem um olhar próprio.
