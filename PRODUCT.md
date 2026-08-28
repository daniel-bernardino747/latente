# Latente — Produto

> **Projeto pausado em 2026-08-28.** A landing (`index.html`) virou peça de portfólio e
> apresenta a Latente como produto acabado — ela **não** reflete mais este documento.
> Este arquivo continua sendo a verdade. Ver [`ESTADO.md`](ESTADO.md).

Fonte da verdade do **o quê** e do **porquê**. Preços e o conteúdo de cada plano moram em
`PLANOS.md`; linguagem visual e de interface, em `DESIGN.md`; estado técnico e histórico,
em `HANDOFF.md`.

_Última atualização: 2026-08-26 · estágio: protótipo público (v0) → MVP com conta (v1)_

---

## 1. Uma frase

**A Latente sela cada entrega de foto com uma assinatura invisível e única, para que a
própria imagem responda depois: "esse uso é autorizado?"**

## 2. O problema

O fotógrafo tem duas opções ruins hoje:

- **Marca d'água visível** — protege destruindo a imagem. O cliente pede a versão limpa
  e a proteção acaba ali.
- **Nada** — entrega limpa e torce. Quando a foto reaparece fora do combinado, não há
  como provar de onde vazou, e cobrar vira palavra contra palavra.

Falta a terceira: uma imagem que **sai idêntica** e mesmo assim carrega, dentro dela, o
registro de para quem foi vendida e sob qual licença.

## 3. O modelo mental (o que a Latente responde)

Este é o eixo do produto e a decisão que mais molda copy, telas e preço:

> O rastreio **não é descoberta de identidade** ("de quem é essa foto?" — geralmente
> óbvio). É **verificação de licença**: a mesma foto é vendida a N compradores, e a
> pergunta que dói é _"esse uso específico é autorizado?"_.

Consequências diretas:

- **O selo é por VENDA, não por foto.** Cada compra gera uma assinatura distinta
  (comprador + canal + licença + data).
- **A verificação devolve um de três estados**, cruzando o selo com o registro
  automaticamente — sem o usuário abrir lista nenhuma:

  | Estado | O que a imagem diz | Leitura |
  |---|---|---|
  | **Autorizado** | selo de um comprador ativo, uso dentro da licença | tudo certo |
  | **Nunca vendido** | sem selo, ou selo desconhecido | pirataria direta |
  | **Vazou do comprador Y** | selo de Y, uso fora da licença de Y | o vazamento tem nome |

- **A escada de verificação é o produto:** por imagem (grátis) → por link sob demanda
  (Estúdio) → monitor automático (Agência). Cada degrau remove uma dor que o anterior
  deixa doer de propósito.

## 4. Para quem

**ICP primário:** fotógrafo de casamento e retrato no Brasil que libera **prévias** para
cliente e fornecedores antes do pagamento final, e já viu foto circular antes da hora.
A pergunta que dói é _"de qual prévia isso vazou?"_ — e ela tem resposta binária, sem
depender de contrato escrito.

O adversário concreto deste ICP não é o comprador que extrapola licença: é o cliente que
roda um **removedor de marca d'água por IA** na prévia e posta. Isso torna a pergunta
"o selo LSB sobrevive a um passe de removedor por IA?" um teste de bancada obrigatório —
ver `pesquisa/01-reposicionamento-icp.md` §3.

**Adjacentes (mesmo motor, copy diferente):** banco de imagens e licenciamento
multi-comprador (onde a pergunta vira verificação de licença), fotojornalismo
(procedência), agência e estúdio com volume (pipeline e equipe).

**Não é para:** quem quer esconder mensagem/segredo em imagem (isso é `../stego-chat`,
outro produto) nem para quem quer marca d'água ostensiva de marketing.

## 5. Princípios (inegociáveis)

1. **Honestidade é o produto.** O limite técnico é dito em corpo 24, não escondido no
   rodapé: o selo LSB atual resiste a recorte e edição leve e **degrada sob recompressão
   pesada de rede social**. Nunca vender o que ainda não entrega — rótulo _disponível_
   vs _em breve_ em toda a superfície.
2. **A foto não sobe.** Selagem e verificação por imagem rodam no navegador. Ver §8 para
   exatamente o que cruza a rede quando entra conta.
3. **Grava identificador, nunca código.** É o que separa a Latente do stegomalware, e
   precisa estar dito na primeira dobra do FAQ, sempre.
4. **Auditável.** O selo pode ser inspecionado por qualquer ferramenta forense de fora.
   Nada de "confie em nós".

## 6. Onde estamos (v0 — o que já funciona)

- Selagem LSB redundante: bloco de 256 B (`LT` + versão + tamanho + JSON de entrega),
  repetido por toda a imagem; extração por **voto de maioria** bit a bit, com % de
  confiança. Sobrevive à perda de ~45% dos dados. Round-trip validado.
- Delta visual ≤ 1 nível por canal; visualizador da diferença ×60.
- Registro de entregas em `localStorage` (`latente_ledger`), por dispositivo.
- Landing (proposta, 3 passos, planos, FAQ) + demo funcional Selar/Rastrear na mesma
  página. Vite, offline, client-side.

**Buracos conhecidos:** nada sincroniza entre dispositivos; não há export confiável do
arquivo selado em todo ambiente; a extração assume alinhamento de fase (recorte
arbitrário quebra); o selo não sobrevive ao JPEG do Instagram.

## 7. MVP v1 — conta e registro que sobrevive ao dispositivo

**A tese do v1:** o registro local é o que impede a Latente de virar prova. Um selo sem
registro sincronizado e datado é curiosidade; com ele, vira documento. Conta existe para
**isso**, não para "ter login".

Escopo mínimo, em ordem de dependência:

1. **Conta** — e-mail + link mágico (sem senha). Perfil mínimo: nome, e-mail, plano.
2. **Registro na nuvem** — a entrega (trace ID, comprador, canal, licença, data, hash da
   imagem selada) sobe e sincroniza. O registro local vira cache, não a verdade.
3. **Selagem autenticada** — mesma engine no navegador; ao concluir, grava no registro.
   Sem conta, continua funcionando com registro local (o grátis não regride).
4. **Export do arquivo selado** — download confiável do PNG/JPG selado. Sem isso não há
   fluxo real de entrega.
5. **Verificação por imagem, autenticada** — cruza com o registro da conta e devolve um
   dos três estados de §3, com o comprador nomeado.
6. **Certificado de entrega** — PDF/página datada, conferível por link público, com
   trace ID, hash e dados da licença. É o artefato que se anexa a uma cobrança.
7. **Selagem em lote por galeria** — N fotos × 1 comprador, ou 1 foto × N compradores,
   cada uma com assinatura distinta.

**Fora do v1 (explicitamente):** verificação por link (depende do selo robusto), monitor
automático, API pública, equipe/multiusuário, pagamento recorrente in-app (cobrar
manualmente enquanto o público for pequeno).

## 8. O que cruza a rede (decisão de privacidade)

A promessa "nada sobe pra servidor" não pode virar mentira quando entra conta. A regra:

| Dado | Sobe? | Observação |
|---|---|---|
| Pixels da foto | **Não** | selagem e extração continuam no navegador |
| Consulta de `seal_id` na verificação | Sim | **96 bits**, não a foto. É o que o selo opaco passou a exigir (`docs/04-decisoes.md` D1) |
| Trace ID, comprador, canal, licença, data | Sim | é o registro; é o que vira prova |
| Hash (SHA-256) do arquivo selado | Sim | prova a identidade do arquivo sem guardá-lo |
| Miniatura da foto | **Opcional, desligada por padrão** | só se o usuário ligar, para reconhecer a entrega na lista |
| Imagem buscada na verificação por link | Sim (v3) | é uma imagem **pública** que o servidor baixa, não um arquivo do usuário |
| Chave de uma entrega, quando revelada em disputa | Sim, **só por ação explícita do dono** | libera aquela entrega e nenhuma outra (`docs/04-decisoes.md` D2) |

Toda tela que envolva rede precisa dizer, na própria tela, o que está saindo do
dispositivo. A copy do FAQ e do rodapé precisa ser atualizada junto com o v1 — hoje ela
afirma zero-servidor sem ressalva.

## 9. Superfícies

- **Landing pública** (`/`) — proposta, 3 passos, demo, planos, FAQ. Continua sendo a
  porta de entrada, e a demo continua funcionando **sem conta**.
- **App autenticado** (`/app`) — entregas, selar, verificar, registro, conta.
- **Verificador público** (`/verificar/:id` ou upload) — página leve, sem conta, para o
  terceiro que recebeu um certificado conferir que ele é real.

## 10. Modelo de dados (esboço do v1)

```
User        id, email, nome, plano, criado_em
Delivery    id, user_id, trace_id, seal_id, comprador, canal, licenca,
            entregue_em, hash_arquivo, thumb_url?, origem(local|nuvem), revogado_em?,
            selado_em, assinatura, chave_revelada_em?
Check       id, user_id?, delivery_id?, resultado(autorizado|nao_vendido|fora_de_licenca),
            confianca, criado_em, fonte(imagem|link)
Certificate id, delivery_id, emitido_em, url_publica
```

**Dois identificadores, porque os requisitos brigam** (`docs/04-decisoes.md` D1):

- `trace_id` — curto e legível (`A1F3`), aparece no certificado e em conversa com cliente.
  Único **por conta**.
- `seal_id` — **é o que vai dentro da imagem**: 80 bits aleatórios, único **globalmente**,
  opaco e não-enumerável. Nunca é mostrado.

⚠️ O `newId()` de hoje (`src/page.js:327`) dá 16 bits — numa galeria de 500 prévias a chance
de colisão é ~85%, e colisão aqui é certificado datado com o nome errado. Corrigir na Fase 1
(`docs/00-plano.md` §4).

`selado_em` + `assinatura` **não são opcionais e não dá para acrescentar depois**: são o que
prova que o registro é anterior ao vazamento, e portanto que a chave revelada em disputa não
foi escolhida depois de ver a foto (`docs/04-decisoes.md` D2).

## 11. Planos e gating

Detalhe em `PLANOS.md`. Resumo do gate no v1:

- **Autoral (grátis):** selagem ilimitada, verificação por imagem, registro — local, ou
  na nuvem com conta grátis. Papel: aquisição, sentir a mágica sem fricção.
- **Estúdio (R$ 39/mês):** lote, certificado, registro sincronizado, e — quando existir —
  selo robusto e verificação por link. Papel: conversão. **A mensalidade só se justifica
  inteira quando o selo robusto entregar.** Até lá, cobrar por lote + certificado e dizer
  isso na cara.
- **Agência (sob medida):** API, monitor automático, SLA.

## 12. Métricas

- **Ativação:** % de visitantes que selam uma foto na demo (v0) · % de contas que fazem a
  primeira entrega real com export (v1).
- **O momento de valor:** a primeira verificação que devolve um estado **conclusivo**
  (autorizado ou vazou) sobre uma entrega real. É o que faz a pessoa contar para outra.
- **Retenção:** entregas seladas por conta por semana.
- **Conversão:** grátis → Estúdio, e qual item foi pedido antes do upgrade (instrumentar
  o clique em recurso bloqueado — diz qual degrau da escada dói de verdade).

## 13. Não-objetivos

- Não é ferramenta de mensagem secreta nem de anti-forense.
- Não é blockchain/registro público — registro permanente e público é o oposto do que
  este produto precisa.
- Não é DRM: a Latente não impede cópia, ela **atribui** cópia.
- Não prometemos indestrutibilidade. Adversário dirigido ataca qualquer marca d'água.

## 14. Roadmap

| Fase | Entrega | Destrava |
|---|---|---|
| **v1** | conta, registro na nuvem, export, certificado, lote | cobrar do Estúdio com honestidade |
| **v2** | **selo robusto a recompressão (DCT / espalhamento espectral)** | sobreviver ao Instagram — é o diferencial de mercado em aberto |
| **v2** | sincronismo contra recorte real (busca de offset) | rastrear crops verdadeiros |
| **v3** | verificação por link (servidor busca a URL) | o degrau do meio da escada |
| **v4** | API + monitor automático por busca reversa | plano Agência |

Fora da linha de código, e antes do v2: **testar a proposta com fotógrafos reais**. A
robustez é cara; validar que verificação de licença é a dor certa vem antes.

## 15. Decisões em aberto

_Decisões já fechadas, com data e consequências, em `docs/04-decisoes.md`._

1. **A licença típica permite o comprador republicar?** Decide se "achou no Insta do
   próprio comprador" é uso legítimo ou violação — e portanto qual é o desfecho da demo e
   da copy. Perguntar a fotógrafos, não deduzir.
2. **Backend do v1.** Proposta: um BaaS gerenciado (Postgres + auth por link mágico +
   storage) para não construir infraestrutura antes de ter usuário. Confirmar antes de
   escrever a primeira migração.
3. **Preço do Estúdio antes do selo robusto.** R$ 39 se sustenta só com lote +
   certificado + registro na nuvem? Ou o Estúdio nasce mais barato e sobe quando o selo
   robusto entrar?
4. **Escopo do certificado.** Documento com valor de prova pede carimbo de tempo
   confiável; auto-declarado datado já resolve a maioria das disputas. Começar simples e
   dizer exatamente o que é.
