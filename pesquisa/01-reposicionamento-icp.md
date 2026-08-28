# 01 — Reposicionamento do ICP

_Derivado da pesquisa de 2026-08-27 (`~/Documents/Last30Days/photographers-photo-theft-unauthorized-license-use-raw-v3.md`)._
_Decide: o §4 do `PRODUCT.md` e o eixo declarado no `PLANOS.md`._

---

## 1. A descoberta que reordena tudo

**A landing já lidera com a dor certa. Os documentos, não.**

O `index.html`, na seção "Para quem", ordena assim:

| # | Segmento | Copy atual |
|---|---|---|
| **01** | **Casamento & retrato** | "Prévias liberadas com selo por cliente. **Se a foto vira post antes do pagamento, você sabe de quem partiu.**" |
| 02 | Banco de imagens | "Cada licenciamento sai com uma assinatura distinta. Uso fora do contrato deixa de ser palavra contra palavra." |
| 03 | Fotojornalismo | procedência / autoria |
| 04 | Agência & estúdio | vazamento de material embargado |

O item **01** descreve exatamente o vazamento **pré-pagamento** — que é a dor alta e
recorrente nos últimos 30 dias. O `PRODUCT.md` §4, porém, declara:

> **ICP primário:** fotógrafo autoral / de banco de imagens no Brasil que **vende a mesma
> imagem para mais de um comprador** e já teve uso fora do combinado.

Isso é o item **02** da própria landing. E o `PLANOS.md` reforça o mesmo eixo logo no topo
("a mesma foto é vendida a N compradores"). **A copy e a doutrina apontam para segmentos
diferentes** — e é a doutrina que vai dirigir o escopo do v1.

## 2. Por que a evidência favorece o 01, não o 02

| Sinal | O que diz |
|---|---|
| Volume da conversa | O que aparece é "cliente removeu minha marca d'água com IA e não comprou a final" (fórum Adobe; @timdillardphotography no TikTok). "Vendi para N compradores e um extrapolou a licença" quase não aparece. |
| Tamanho do segmento | Autoral/banco com licença formal multi-comprador é o recorte mais raro do mercado brasileiro. Casamento e retrato é o mais numeroso. |
| Pressuposto de licença | O §15 pergunta "a licença típica permite republicar?". A evidência sugere resposta pior: **a maioria não tem licença formal nenhuma** — tem um cliente e uma galeria. Um produto cujo eixo é _verificação de licença_ pressupõe um artefato que o ICP não possui. |
| Momento do vazamento | Pré-entrega. A Latente sela **na** entrega. Para atender o 01, o selo precisa ir na **prévia**, não só na final. |

## 3. Consequência de produto (não só de copy)

Se o ICP vira "casamento & retrato / vazamento de prévia", muda o fluxo mínimo:

- **Selar a prévia, não a final.** Cada prévia liberada leva o selo do destinatário. Hoje o
  fluxo da demo assume entrega final.
- **O adversário muda.** Deixa de ser "comprador que extrapola licença" e passa a ser
  "cliente que roda um removedor de marca d'água por IA". Isso é um teste técnico concreto:
  **o selo LSB sobrevive a um passe de removedor de marca d'água por IA?** Precisa ser
  medido — é uma pergunta empírica, não retórica, e o resultado decide se essa posição é
  defensável.
- **O desfecho da demo simplifica.** "Vazou antes do pagamento, e foi do cliente X" não
  depende de resolver a pergunta de licença do §15.

## 4. §4 proposto (substituição)

> **ICP primário:** fotógrafo de casamento e retrato no Brasil que libera **prévias** para
> cliente e fornecedores antes do pagamento final, e já viu foto circular antes da hora.
> A pergunta que dói é _"de qual prévia isso vazou?"_ — e ela tem resposta binária, sem
> depender de contrato escrito.
>
> **Adjacentes (mesmo motor, copy diferente):** banco de imagens e licenciamento
> multi-comprador (onde a pergunta vira verificação de licença), fotojornalismo
> (procedência), agência (material embargado).
>
> **Não é para:** quem quer esconder mensagem em imagem (`../stego-chat`) nem marca d'água
> ostensiva de marketing.

## 5. Auditoria da copy atual

| Trecho | Veredito |
|---|---|
| Hero: "A foto sai limpa — o rastro fica dentro dela." | **Mantém.** Neutro ao ICP, funciona nos dois. |
| "O problema": marca visível arruína a composição | **Mantém.** Confirmado por contribuidores de banco de imagens ("watermarking is ugly and takes away from the item"). |
| Três passos: "selar, entregar, rastrear" | **Mantém**, mas trocar "entregar" por linguagem de prévia no exemplo. |
| "Para quem" 01 casamento | **Promover.** Já está certo, só precisa virar o eixo declarado. |
| `PLANOS.md` abertura: "a mesma foto é vendida a N compradores" | **Reescrever.** É a tese do adjacente, não do primário. |
| — | **Buraco: não há uma linha sobre remoção de marca d'água por IA**, que é a dor mais alta do mês. |
| — | **Buraco: nada sobre procedência anti-IA / C2PA**, o vento de cauda de 2026 (Canon EOS R1/R5 II, C2PA v2.4 virando requisito comercial). |

## 6. O que fazer com isto

1. Não reescrever nada ainda. Este documento é uma **hipótese**, e o `02-roteiro-entrevista.md`
   existe para testá-la contra fotógrafos reais.
2. Se as entrevistas confirmarem: aplicar o §4 proposto, reescrever a abertura do `PLANOS.md`,
   e adicionar a dobra sobre removedor de IA na landing.
3. Antes disso, rodar o teste técnico do §3: **selo LSB vs removedor de marca d'água por IA.**
   Se ele não sobreviver, a posição "01 casamento" precisa ser defendida por outro argumento
   (o selo está na imagem inteira, não numa região — um removedor de marca d'água mira região).
