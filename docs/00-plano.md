# 00 — Plano: construir o motor de verdade

_Escrito em 2026-08-27. Decide o que vem antes do quê entre `PRODUCT.md` §14 (roadmap) e
`pesquisa/01-reposicionamento-icp.md` §3 (o teste que a pesquisa exigiu)._

Documentos irmãos: [`01-bancada.md`](01-bancada.md) (protocolo de medição) ·
[`02-motor-v2.md`](02-motor-v2.md) (especificação do motor) ·
[`03-resultados.md`](03-resultados.md) (onde os números entram).

---

## 1. O que já foi medido (2026-08-27)

Antes de planejar, rodei o motor atual — copiado verbatim de `src/page.js:293-321` — fora do
navegador, contra ataques sintéticos. Imagem 1400×933, bloco de 256 B repetido **1913×**.

| Ataque | Extraiu? | Confiança |
|---|---|---|
| A0 — controle, sem ataque | ✅ sim | 100% |
| A3a — corta 10 linhas do topo | ❌ **não** | — |
| A3b — corta **1 coluna** da esquerda | ❌ **não** | — |
| A3c — crop central 90% | ❌ **não** | — |
| A3d — crop central 50% | ❌ **não** | — |
| A3e — crop 1:1 (quadrado de Instagram) | ❌ **não** | — |
| A9a — ruído ±1 em 5% dos pixels | ✅ sim | 94,4% |
| A9b — ruído ±1 em 30% dos pixels | ✅ sim | 69,0% |
| A9c — ruído ±2 em 50% dos pixels | ✅ sim | 100% |
| A9d — **brilho +1 nível** (o menor passo possível) | ❌ **não** | — |
| A9e — brilho +4 níveis | ✅ sim | 100% |

### 1.1 Leitura dos números

**Recorte não é 0% resistente — é 0%, ponto.** Não é "degrada": qualquer recorte que mude a
largura ou o offset dessincroniza a fase, porque `extract()` mapeia bit ← `k % 2048` com `k`
em ordem raster e **não faz busca de offset nenhuma**. Tirar uma coluna já mata.

**"Edição leve" passa ou falha por paridade, não por magnitude.** Brilho +4 sobrevive; brilho
**+1** mata. Deslocamento par preserva o LSB, ímpar inverte todos. Ou seja: o selo aguenta a
edição grande e morre na pequena, e qual das duas acontece é sorte. Isso não é robustez, é
uma moeda.

**O voto de maioria funciona muito bem** — é a parte boa do motor atual. 1913 repetições
absorvem ruído pesado sem perder o payload (A9b: 69% de confiança e ainda leu certo). A
redundância está certa; o que falta é **invariância** e **sincronismo**.

### 1.2 O que ainda não foi medido

JPEG (precisa de encoder real), reamostragem, screenshot, round-trip de WhatsApp/Instagram,
removedor por IA e taxa de falso positivo. É exatamente isso que a bancada de
[`01-bancada.md`](01-bancada.md) existe para cobrir. **Nenhum número deste plano sobre esses
ataques deve ser citado antes de existir** — é a regra do §5.1 do `PRODUCT.md`.

---

## 2. A consequência imediata: a landing promete o que o código não faz

A landing afirma resistência a recorte em três lugares:

| Onde | Texto |
|---|---|
| `index.html:296` | "…vota bit a bit — por isso **resiste a pequenos danos e ao recorte**." |
| `index.html:383` (credo) | "O selo aguenta **recorte** e edição leve." |
| `index.html:398` (FAQ) | "**resiste a recorte** e a pequenas edições" |

O `PRODUCT.md` §6 já sabia disso e escreveu certo — _"a extração assume alinhamento de fase
(recorte arbitrário quebra)"_ — e o §14 põe "sincronismo contra recorte real" no v2. **Quem
está errado é a landing, e é a landing que faz a promessa ao cliente.**

Isso é uma violação viva do princípio 1 (`PRODUCT.md` §5.1), e é mais grave do que o buraco
do removedor por IA, porque o removedor está marcado como argumento-não-medido e o recorte
está afirmado como fato.

**Duas saídas, e a segunda é melhor:**

- **(a) Tirar a alegação hoje.** Uma linha em cada um dos três lugares. Custo: minutos.
- **(b) Implementar a busca de offset (Fase 1) e a alegação vira verdadeira.** É barato: são
  2048 fases possíveis; testar todas é uma varredura linear. Depois disso o recorte que
  preserva pixels passa a funcionar de verdade.

**Recomendação: (a) agora, (b) na sequência.** A alegação não pode ficar de pé nem uma semana
esperando a implementação — o produto inteiro se vende como o lugar onde isso não acontece.

---

## 3. O modelo de ameaça, ordenado por probabilidade real

A pesquisa apontou o removedor por IA como a dor do mês, e ele entrou na landing. Mas quando
se lista o caminho que uma prévia percorre de fato até vazar, **o removedor não é o primeiro
adversário — é o quarto.**

| # | O que acontece com a prévia | Frequência no mundo real | O que faz com o selo LSB |
|---|---|---|---|
| 1 | Cliente tira **print** da tela / do WhatsApp Web | altíssima | **destrói** (reamostragem + reencode) |
| 2 | Cliente **reencaminha por WhatsApp**, que recomprime | altíssima | **destrói** (JPEG) |
| 3 | Cliente **posta no Instagram/Stories** | alta | **destrói** (JPEG + resize + crop) |
| 4 | Cliente roda **removedor de marca d'água por IA** | média, crescendo | depende do modo (ver §3.1) |
| 5 | Cliente **recorta** para caber no feed | alta | **destrói hoje** (§1.1), evitável (Fase 1) |
| 6 | Cliente repassa o **arquivo original intacto** | média | **sobrevive** ✅ |
| 7 | Cliente **ajusta brilho/filtro** antes de postar | média | moeda (§1.1) |

**A conclusão desconfortável: o único caminho em que o motor atual funciona é o 6 — o arquivo
passar de mão em mão sem ninguém tocar nele.** Todos os outros passam por reamostragem ou
recompressão, e o LSB não sobrevive a nenhuma das duas por construção.

Isso não invalida o produto — invalida o **cronograma**. O selo robusto não é o item que
"justifica a mensalidade" (como o `PLANOS.md` dizia antes) nem um upgrade do v2: **é o motor.
Sem ele existe uma demo, não um produto.**

### 3.1 Por que o removedor por IA é a pergunta menos interessante das cinco

Existem dois tipos, e eles se comportam de forma oposta:

- **Inpainting por região** (o modo comum: você marca o retângulo do logo, ele reconstrói só
  aquele pedaço). Toca 2–5% dos pixels. Com 1913 repetições do bloco e voto de maioria, o
  selo LSB provavelmente **sobrevive** — é o argumento estrutural que está na landing.
- **Regeneração da imagem inteira** (img2img / "enhance" / upscale por difusão). Reescreve
  todo pixel. O selo LSB **morre**, e nenhum selo em domínio de frequência sobrevive bem
  também. É o ataque mais forte da lista e o menos comum.

O detalhe que decide: **quase todo removedor web reencoda a saída em JPEG.** Então o ataque 4
quase sempre embute o ataque 2, e o resultado provável é "morreu — mas morreu pelo JPEG, não
pela IA". A bancada precisa **separar as duas causas** (§ `01-bancada.md` A7), senão o número
sai sem significado.

---

## 4. As fases

Ordem por dependência, não por vontade. Cada fase tem um portão que decide se a próxima faz
sentido.

### Fase 0 — Tornar o motor mensurável _(pré-requisito de tudo)_

O motor hoje mora dentro de `src/page.js`, acoplado ao DOM. Não dá para medir o que não dá
para importar.

1. **Extrair para `src/engine/lsb.js`** — `embed`, `extract`, `buildBlock`, `blockBits`, sem
   nenhuma referência a `document`. `page.js` passa a importar.
2. **Definir a interface que todo motor futuro implementa** (ver `02-motor-v2.md` §5), para
   que motor v1 e v2 sejam intercambiáveis na página e na bancada.
3. **Construir a bancada** conforme [`01-bancada.md`](01-bancada.md).
4. **Corrigir um bug achado no caminho:** `fileToImageData` (`src/page.js:340`) reduz toda
   imagem para ≤1400 px **inclusive no fluxo de rastreio**. Reamostrar destrói o LSB — então
   hoje, subir uma foto selada em resolução original para rastrear **falha por causa do nosso
   próprio código**, não do ataque. No rastreio a imagem tem que entrar em tamanho nativo.

**Portão 0:** a bancada roda ponta a ponta e reproduz os números da §1 sozinha.

### Fase 1 — Consertar o barato no motor atual

Coisas que não precisam de motor novo e mudam o resultado hoje:

| # | Mudança | Ganho |
|---|---|---|
| 1.1 | **Busca de offset de fase na extração** — testar as 2048 fases e ficar com a de maior consenso | torna a alegação de recorte verdadeira (para recorte sem reamostragem) |
| 1.2 | **Payload = só um trace ID opaco**, não o JSON com o nome do cliente | ver §4.1 — é privacidade *e* robustez |
| 1.3 | **Checksum/CRC no bloco** | derruba falso positivo; hoje só 2 bytes de magic separam "achou" de "não achou" |
| 1.4 | Rastreio em resolução nativa (bug da Fase 0.4) | para de perder selo por conta própria |
| 1.5 | **`seal_id` de 80 bits** no lugar do `newId()` de 16 bits | hoje uma galeria de 500 prévias tem ~85% de chance de colisão — e colisão é certificado com o nome errado |

**Portão 1:** recorte central de 50% volta a extrair ≥90% das vezes na bancada. Se passar, a
alegação de recorte pode voltar à landing — com o número junto.

#### 4.1 Por que o payload precisa encolher (a mudança mais subestimada da lista)

Hoje `src/page.js:355` embute `JSON.stringify(rec)` — **o nome do cliente, o canal, a etapa e
a data, em texto claro, dentro da foto.** Duas consequências:

- **Privacidade invertida.** No ICP de casamento, o adversário *é* o destinatário. Hoje a
  noiva pode extrair a própria marca, ler "Maria Silva" e saber que foi marcada. O selo
  denuncia a si mesmo para exatamente quem não deveria saber.
- **Robustez.** ~110 bytes de payload = 880 bits + cabeçalho. Um trace ID opaco de 96 bits
  cabe em **12 bytes**. Payload 9× menor = 9× mais repetições no mesmo espaço, ou o mesmo
  número de repetições com correção de erro em cima. **É o câmbio mais barato de robustez do
  plano inteiro.**

Os dados legíveis (cliente, canal, data) vivem no registro — que é justamente o que o v1 do
`PRODUCT.md` §7 já vai construir. O princípio 3 do §5 diz "grava identificador, nunca
código"; hoje o produto grava identificador **e** dados pessoais. Isto alinha o código ao
princípio.

**Fechado em 2026-08-27** — ver [`04-decisoes.md`](04-decisoes.md) D1 (payload) e D2 (chave).
A D2 traz um item que **não pode esperar a Fase 3**: o registro precisa nascer assinado e
datado na selagem, senão nenhum selo emitido até lá consegue provar que não foi fabricado
depois do vazamento.

### Fase 2 — Medir o adversário real

Com a bancada de pé e o motor consertado, rodar a escada inteira de ataques
([`01-bancada.md`](01-bancada.md) §3), incluindo os round-trips manuais de WhatsApp e
Instagram e os removedores por IA nos dois modos.

**Portão 2 — é aqui que o produto se decide:**

- Se o LSB corrigido sobreviver ao WhatsApp: improvável, mas mudaria tudo. Publicar o número.
- Se não sobreviver (esperado): **está provado que o motor v2 não é upgrade, é requisito**, e
  a Fase 3 vira a única prioridade de engenharia. O `PLANOS.md` e a landing passam a dizer
  isso com número em vez de com adjetivo.

### Fase 3 — O motor v2

Especificação inteira em [`02-motor-v2.md`](02-motor-v2.md). Resumo: marca por
**espalhamento espectral em DCT de blocos**, com chave, correção de erro e sincronismo.
Mesma interface da Fase 0.2, medida pela mesma bancada, comparada contra a mesma linha de
base.

**Portão 3:** os limiares pré-registrados de [`01-bancada.md`](01-bancada.md) §5. Se o v2 não
passar, ele não vai para a página — e nem para o preço.

---

## 5. O que cada resultado obriga a mudar na copy

Escrito **antes** de rodar, para não haver espaço de negociar depois. Esta tabela é o
compromisso do princípio 1 em forma executável.

| Resultado da bancada | O que muda na landing / no `PLANOS.md` |
|---|---|
| Recorte falha (**já medido**) | Sai "resiste a recorte" dos 3 lugares — hoje, antes de qualquer outra coisa |
| Recorte passa depois da Fase 1 | Volta a alegação, **com o número e o tipo de recorte** ("recorte sem reencode") |
| Removedor por região sobrevive | O parágrafo do credo troca "ainda não medimos" por o número + o nome da ferramenta |
| Removedor por região destrói | Sai a dobra do removedor da seção do problema. A pesquisa (`01-reposicionamento-icp.md` §6.3) já avisou que a posição precisaria de outro argumento |
| WhatsApp/Instagram destroem (esperado) | O credo passa a dizer **onde** o selo funciona, não só onde ele falha: "no arquivo entregue, antes de virar post" |
| Falso positivo > 0 na amostra | Emergência. Um selo que "acha" assinatura em foto nunca selada não é forense, é ruído — e derruba o certificado junto |

---

## 6. O que este plano deliberadamente não faz

- **Não bloqueia o v1 de produto.** Conta, registro na nuvem e certificado (`PRODUCT.md` §7)
  não dependem do motor e podem correr em paralelo. O certificado atesta *que houve uma
  entrega selada e quando* — isso vale mesmo com o motor atual.
- **Não persegue o estado da arte.** O alvo é sobreviver ao Instagram, não a um adversário
  com orçamento. `PRODUCT.md` §5.4 e a FAQ já dizem que ataque dirigido derruba qualquer
  marca; isso continua verdade e continua escrito.
- **Não usa ML.** O motor roda no navegador do fotógrafo, offline (§5.2). Isso exclui as
  abordagens aprendidas (HiDDeN, StegaStamp) por peso e por dependência, e é uma restrição
  aceita de propósito.
- **Não espera entrevista.** As duas perguntas em aberto do `PLANOS.md` continuam abertas,
  mas a §1 deste documento é bancada, não opinião — e não depende de falar com ninguém.

---

## 7. Ordem de execução, em uma linha

**Tirar a alegação de recorte → extrair o motor → construir a bancada → consertar o barato →
medir a escada inteira → construir o v2 → medir de novo com os mesmos limiares.**

O único item que não pode esperar é o primeiro.
