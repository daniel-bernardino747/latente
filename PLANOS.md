# Latente — Planos

> **Projeto pausado em 2026-08-28.** A landing (`index.html`) virou peça de portfólio e
> apresenta a Latente como produto acabado — ela **não** reflete mais este documento.
> Este arquivo continua sendo a verdade. Ver [`ESTADO.md`](ESTADO.md).

Fonte da verdade dos planos de preço. A landing **não** reflete mais estes status desde a
pausa — ver o aviso acima.
Legenda de status: ✅ já funciona no protótipo · 🔶 beta / parcial · 🔜 roadmap · 💬 comercial.

O eixo do produto é **rastreio de prévia**: a mesma prévia vai para a noiva, a mãe da noiva
e o cerimonial antes do pagamento, e o selo invisível responde _"de qual entrega essa foto
saiu?"_ — não _"esse uso é autorizado?"_ e não _"quem é essa pessoa?"_. O selo é **por
destinatário**, não por foto, e não pressupõe contrato escrito nenhum — que é justamente o
que o ICP não tem.

Verificação de licença continua sendo o mesmo motor com outra copy, para o adjacente de
banco de imagens. Ver `pesquisa/01-reposicionamento-icp.md`.

---

## Autoral — R$ 0 / sempre
_Para o fotógrafo solo testando o fluxo._

| Benefício | O que é | Status |
|---|---|---|
| Selo invisível ilimitado | Sela quantas prévias quiser; a imagem sai idêntica (≤1 nível de cor por pixel). Uma assinatura por destinatário. | ✅ |
| Verificação **por imagem** | Sobe o arquivo que apareceu por aí → responde: de qual entrega saiu, para quem, quando. | ✅ |
| Registro local de entregas | Histórico de quem-recebeu-o-quê salvo **no navegador** (privado, offline). Não sincroniza entre dispositivos. | ✅ |

**Papel:** aquisição. Fazer o fotógrafo sentir a mágica sem fricção.

---

## Estúdio — R$ 39 / mês  ⭐ mais escolhido
_Para quem entrega prévia toda semana — e quer poder cobrar quando vaza._

| Benefício | O que é | Status |
|---|---|---|
| **Certificado de entrega** | Página datada com hash e link público de conferência, para anexar a uma cobrança. **É o item que justifica a mensalidade.** | 🔜 |
| Registro na nuvem | Registro sincronizado entre dispositivos. Dependência dura do certificado: registro local não sobrevive à troca de aparelho, e certificado que some não é documento. | 🔜 |
| Selo em lote por galeria | Sela uma galeria inteira de uma vez; cada prévia/destinatário ganha assinatura distinta automaticamente. | 🔜 |
| Selo **robusto a recompressão** | Marca em domínio de frequência (DCT) que sobrevive ao JPEG de rede social. Bloqueado pelo v2. | 🔶 beta |
| Verificação **por link** | Cola a URL do Instagram/rede → busca a imagem e verifica. Depende do servidor + do selo robusto. | 🔜 |
| Tudo do Autoral | — | — |

**Papel:** conversão. O certificado é o único item do v1 que produz um artefato que **sai da
Latente** — o fotógrafo consegue mandar para um advogado ou anexar a uma cobrança. Nenhum dos
outros ele consegue segurar na mão.

**Por que o certificado no topo, e não o selo robusto:** o selo robusto justifica a
mensalidade para quem **já foi vazado no Instagram**; o certificado justifica para quem
**quer cobrar**. O segundo grupo é maior e não depende do v2. Ver
`pesquisa/04-certificado-como-produto.md`.

**O rótulo é inegociável:** certificado auto-declarado é declaração datada da parte
interessada, **não laudo pericial**. Isso resolve a maioria das disputas extrajudiciais e
não pode ser vendido como mais do que é (§5.1 do `PRODUCT.md`). Carimbo de tempo de terceiro
(ICP-Brasil / RFC 3161) é evolução, não primeiro corte.

**Caminho crítico do v1:** conta → registro na nuvem → selagem autenticada → export do
arquivo selado → certificado, mais a página pública `/verificar/:id`. Verificação
autenticada e lote saem do caminho crítico.

---

## Agência — sob medida
_Volume, equipe e integração no pipeline._

| Benefício | O que é | Status |
|---|---|---|
| Tudo do Estúdio | — | — |
| API de selagem e varredura | Integra a Latente no sistema: toda foto sai selada, toda imagem pode ser verificada por código. | 🔜 |
| Monitor **automático** na web (busca reversa) | Robô varre a internet sozinho procurando as fotos seladas e avisa quando aparecem fora do combinado. | 🔜 |
| Suporte e SLA | Atendimento prioritário + compromisso contratual de disponibilidade/resposta. | 💬 |

**Papel:** deixa de depender de humano (automatiza selagem e vigilância) e ganha garantias corporativas.

---

## A escada (por que cada degrau existe)

- **descobrir** (Autoral, grátis) → **documentar e cobrar** (Estúdio) → **automatizar** (Agência).
- Cada plano remove uma dor que o anterior deixa doer de propósito:
  - Autoral → Estúdio: o fotógrafo descobre quem vazou e **não tem o que fazer com isso**. O
    certificado é a resposta a "e aí eu faço o quê com essa informação?" — é o passo que a
    Pixsy/Copytrack deixam quebrado (`pesquisa/03-concorrencia.md`). De quebra, cabe no volume
    real e resiste à rede social.
  - Estúdio → Agência: fim da dependência de humano; automação + garantias B2B.

## Nota de honestidade (para a validação)

Hoje só o **Autoral está inteiro**. Todo o Estúdio é roadmap — inclusive o certificado, que é o
item que sustenta cobrar. Enquanto o projeto esteve em validação, a landing marcava isso item
por item (`em breve` / `em obras`) e o botão do Estúdio dizia "entrar na lista de espera".
**Na versão de portfólio essas marcas foram removidas** e a ressalva vive só no rodapé; se o
projeto voltar a ser vendido, elas voltam primeiro.

Duas regras que não podem cair na hora de vender:

1. **Certificado é declaração datada, não laudo pericial** — e isso é dito no corpo do item, não
   em asterisco.
2. **Resistência a removedor de IA é argumento, não número.** Enquanto não houver bancada, a
   copy diz exatamente isso. Ver roadmap em `HANDOFF.md`.

## Perguntas em aberto

**1. O selo LSB sobrevive a um removedor de marca d'água por IA?** Pergunta empírica, não
retórica. O argumento estrutural é bom (o removedor mira uma região; o selo está na imagem
inteira), mas é argumento, não medição. Não
transformar em garantia antes de existir número. **Este é o teste que decide se o
reposicionamento é defensável.**

**2. O fotógrafo brasileiro quer cobrar?** A tese do certificado inteira depende disso. A
evidência de 30 dias sugere que o mecanismo de cobrança real observado é **exposição
pública**, não documento. Se ninguém cobra, o certificado perde a tese e o produto pago
passa a ser outra coisa. Item 3 do `pesquisa/02-roteiro-entrevista.md`.

**3. (adjacente) A licença típica permite o comprador republicar?** Só afeta o segmento de
banco de imagens. A demo usa o contraste neutro: _entrega encontrada_ vs _sem selo legível_.
