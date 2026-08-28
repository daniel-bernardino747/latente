# docs/ — engenharia do motor

Como construir o selo de verdade e como provar que ele funciona. Escrito em 2026-08-27, a
partir do teste que `pesquisa/01-reposicionamento-icp.md` §3 exigiu.

| Documento | O que decide |
|---|---|
| [`00-plano.md`](00-plano.md) | O plano. Estado medido hoje, modelo de ameaça ordenado por probabilidade real, fases e portões |
| [`01-bancada.md`](01-bancada.md) | Como medir: corpus, escada de ataques, métricas, limiares **pré-registrados** |
| [`02-motor-v2.md`](02-motor-v2.md) | O motor robusto: DCT por ladrilhos, chave, ECC, sincronismo escalonado |
| [`03-resultados.md`](03-resultados.md) | Onde os números vivem. Nada é alegado em lugar nenhum sem estar aqui |
| [`04-decisoes.md`](04-decisoes.md) | Decisões de arquitetura já fechadas, com data e consequências. Não se reabrem sem número novo |

Fora daqui: `PRODUCT.md` (o produto), `PLANOS.md` (preço), `pesquisa/` (mercado e ICP).

---

## As três coisas que já se sabe

**1. O recorte não funciona — 0%, medido.** A landing promete resistência a recorte em três
lugares (`index.html:296`, `:383`, `:398`) e o código não faz. Tirar 1 coluna já mata o selo.
Ação pendente em [`00-plano.md`](00-plano.md) §2.

**2. O removedor por IA não é o primeiro adversário — é o quarto.** Print de tela e
recompressão do WhatsApp são muito mais frequentes e destroem o selo LSB por construção. A
landing lidera com o removedor porque foi a dor do mês na pesquisa; a engenharia não pode
seguir a mesma ordem. [`00-plano.md`](00-plano.md) §3.

**3. O selo robusto não é upgrade, é o motor.** O único caminho em que o LSB atual sobrevive é
o arquivo passar de mão em mão intacto. Todos os outros passam por reamostragem ou
recompressão. Sem o v2 existe uma demonstração, não um produto — e isso reordena o roadmap do
`PRODUCT.md` §14.

## A regra que atravessa os quatro documentos

Os limiares de [`01-bancada.md`](01-bancada.md) §5.2 foram escritos **antes** de qualquer
medição e não se mexem depois de ver o resultado. É o princípio 1 do `PRODUCT.md`
("honestidade é o produto") em forma executável: sem pré-registro, todo teste de robustez
vira a busca do parâmetro que faz o produto parecer bom.
