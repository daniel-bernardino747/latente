# 04 — O certificado sozinho é vendável antes do resto do v1?

_Avalia o item 6 do `PRODUCT.md` §7 como produto autônomo, e não como o sexto degrau de uma
escada de sete._

---

## Veredito

**Sim — e é provavelmente o melhor primeiro produto pago da Latente.** Mas por um motivo
diferente do que o `PRODUCT.md` supõe, e com uma ressalva que precisa ser dita antes de
cobrar.

---

## Por que ele se sustenta sozinho

**1. É o único item do v1 que produz um artefato que sai da Latente.**
Conta, registro na nuvem, selagem autenticada e verificação são infraestrutura — melhoram o
produto, mas o fotógrafo não consegue segurar nenhum deles na mão nem mandar para ninguém. O
certificado é uma página datada e conferível por link. **Ele existe fora do app.** É a única
coisa da lista que se anexa a uma cobrança ou se manda para um advogado.

**2. A economia brasileira fecha nele, e só nele.**
A Súmula 403 do STJ dispensa prova de prejuízo para indenização por publicação não
autorizada, e o STJ já firmou que estar achável na internet não afasta o direito autoral. Os
casos concretos giram em torno de **R$ 5 mil de danos morais**. Um documento datado que
sustenta uma cobrança de R$ 5 mil justifica facilmente R$ 39 — ou uma compra avulsa de valor
bem maior. Nenhum outro item do v1 tem um número desses atrás.

**3. Ele resolve a lacuna que a concorrência deixou aberta.**
Ver `03-concorrencia.md`: o passo quebrado do mercado é **receber**, não detectar. Pixsy e
Copytrack acumulam reivindicações paradas há mais de um ano. O certificado é a única peça da
Latente que empurra o fotógrafo **para dentro** do passo de cobrança em vez de parar antes
dele.

**4. Não depende do v2.**
Selo robusto, verificação por link e monitor automático são todos bloqueados pelo domínio de
frequência. O certificado não. Ele depende de registro datado — que é software comum.

## A ressalva que precisa ser dita antes de cobrar

Um certificado auto-declarado **não é prova pericial**. É uma declaração da própria parte
interessada, com data. Isso resolve a maioria das disputas extrajudiciais — a maioria morre no
primeiro e-mail bem fundamentado — mas não é o mesmo que carimbo de tempo confiável.

O `PRODUCT.md` §15 item 4 já identifica isso corretamente ("começar simples e dizer exatamente
o que é"). O princípio 1 do §5 obriga: **o rótulo tem que dizer o que o documento é e o que ele
não é, em corpo 24, não no rodapé.** Vender "prova jurídica" e entregar declaração datada
quebra o único princípio inegociável do produto.

Caminho de evolução, se a demanda justificar: carimbo de tempo de terceiro (ICP-Brasil ou
serviço RFC 3161). Não no primeiro corte.

## Escopo mínimo para vender

Do §7, o certificado precisa **destes** e mais nada:

| Item §7 | Precisa? | Por quê |
|---|---|---|
| 1. Conta | **Sim** | O certificado precisa ter dono e o link público precisa ser estável |
| 2. Registro na nuvem | **Sim** | O local não sobrevive à troca de dispositivo; um certificado que some não é documento |
| 3. Selagem autenticada | **Sim** | É o que gera o trace ID e o hash que o certificado atesta |
| 4. Export do arquivo selado | **Sim** | Sem entrega real não há o que certificar |
| 5. Verificação autenticada | Não | Bom ter, mas o certificado atesta a entrega, não a descoberta |
| **6. Certificado** | **Sim** | É o produto |
| 7. Lote por galeria | Não | Escala, não valor |

Ou seja: **1→2→3→4→6**. O item 5 sai do caminho crítico e o 7 vira depois. Isso encurta o v1
sem mudar a arquitetura.

Falta um item que o §7 não lista e o certificado exige:

- **Página pública `/verificar/:id`** — o §9 já a prevê, mas ela é dependência do certificado,
  não um extra. Um certificado que o terceiro não consegue conferir sozinho não vale nada.

## O que isso faz com o `PLANOS.md`

O `PLANOS.md` hoje coloca "Registro na nuvem + certificado" como um item entre cinco do
Estúdio, e declara que **o selo robusto é "o item que justifica a mensalidade"**. Esta análise
discorda: o selo robusto justifica a mensalidade **para quem já foi vazado no Instagram**. O
certificado justifica **para quem quer cobrar**. O segundo grupo é maior e não precisa esperar
o v2.

Duas opções para o preço, ligadas à decisão em aberto nº 3:

- **A — Estúdio mais barato agora.** Nasce em R$ 19–25 com lote + certificado + nuvem, e sobe
  para R$ 39 quando o selo robusto entrar. Honesto, e o aumento é justificável porque o item
  novo é nomeado.
- **B — Certificado avulso.** Grátis continua grátis; certificado custa por unidade (R$ 29–49).
  Casa com a natureza do gasto: ninguém emite certificado toda semana, emite quando precisa
  cobrar. Ver o item 8 do `02-roteiro-entrevista.md` — se o fotógrafo disser "eu pagaria se
  gerasse um documento que meu advogado aceita", a opção B é a resposta direta.

**Recomendação: B para validar, A para escalar.** A compra avulsa mede intenção real sem
pedir compromisso mensal a um público que a própria pesquisa mostrou ansioso com dinheiro
("How do photographers make money?", 230 pontos em r/AskPhotography no mês).

## Antes de construir

Este documento assume que o fotógrafo brasileiro **quer cobrar**. A pergunta 3 do
`02-roteiro-entrevista.md` testa exatamente isso, e a evidência de 30 dias sugere o contrário:
o mecanismo de cobrança real observado foi **exposição pública**, não documento (o infrator do
caso Jason Lanier apagou tudo depois do vídeo — *"everything got changed and even 404 errors"*).

**Se as entrevistas mostrarem que ninguém cobra, o certificado perde a tese inteira** — e o
produto pago passa a ser outra coisa. Rode as entrevistas antes de escrever a primeira
migração.
