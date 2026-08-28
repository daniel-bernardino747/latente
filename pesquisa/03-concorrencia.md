# 03 — Concorrência: onde a Latente cabe

_Levantado em 2026-08-27. Fontes na íntegra em `~/Documents/Last30Days/photographers-photo-theft-unauthorized-license-use-raw-v3.md`._

---

## Veredito curto

**A Latente não tem concorrente direto no seu recorte — e isso é ambíguo, não bom.** O
mercado se partiu em duas metades que não se falam: **selo forense caro para agência** e
**caça-uso barato para indivíduo**. Ninguém vende selo forense com preço de pessoa física
para o fotógrafo brasileiro. Ou é um espaço em aberto, ou é um espaço vazio por um motivo.

---

## O mapa

| | **Latente** | **Signili** | **Pixsy / Copytrack** | **IMATAG / Digimarc / Steg.AI** |
|---|---|---|---|---|
| O que faz | Sela invisível por entrega, verifica por imagem | Sela invisível | Busca reversa + cobrança | Sela invisível em escala + monitoramento |
| Momento | Na entrega (antes do vazamento) | Na entrega | Depois do vazamento | Na ingestão do catálogo |
| Cliente | Fotógrafo solo BR | Criador individual | Fotógrafo e agência | Agência de imagem, corporação |
| Preço | R$ 0 / R$ 39 mês | Grátis até 20 img/mês · €9,99 (50) a €74,99 (500) | % do valor recuperado + planos | Sob consulta, on-premise |
| Prova de mercado | — | — | Base grande, satisfação baixa | dpa Picture Alliance (mai/2026) |
| Roda local | **Sim, no navegador** | Não | N/A | Não |
| Resiste a JPEG de rede | **Não (LSB) — v2** | Alega que sim | N/A | Sim (é o produto) |

## Leitura de cada um

**Signili** é o comparável mais direto de preço, e é a única evidência pública de quanto um
indivíduo paga nessa categoria: de graça até 20 imagens, €74,99 no topo. **Isso valida o teto
de R$ 39/mês** — está confortavelmente dentro da faixa. Também significa que o teto existe:
não dá para subir muito sem virar produto de agência.

**Pixsy e Copytrack** são a lição mais útil da pesquisa. Eles já resolveram detecção há anos
— e as reclamações no Trustpilot e nas reviews **não são sobre não achar**. São: reivindicações
paradas há mais de um ano sem retorno, milhares de falsos positivos, suporte lento, takedown
impossível se o crawler não pegou primeiro, ROI questionável depois que a Copytrack pôs
hospedagem paga. **O passo quebrado do mercado é receber, não detectar.**

Consequência dura para a Latente: seu produto entrega **prova melhor**, que fica a montante
de um passo que os usuários descrevem como quebrado. Prova melhor não conserta cobrança
travada. Se o pitch for "prova mais forte", a pergunta natural do fotógrafo é "e aí eu faço o
quê com ela?" — e você precisa de uma resposta que não seja "contrata um advogado".

**IMATAG / Digimarc / Steg.AI** são a prova de que a tecnologia tem valor real: a dpa Picture
Alliance, maior agência de imagem da Alemanha, adotou a IMATAG em maio de 2026 para selar o
catálogo inteiro. Mas preço é sob consulta, há opção on-premise, e a categoria de leak
detection é vendida para times corporativos. **Ninguém desse grupo desce para o solo.**

## Onde a Latente realmente se diferencia

Em ordem de força, honestamente:

1. **Roda no navegador, a foto não sobe.** Nenhum dos quatro faz isso. É defensável, é
   verificável pelo usuário, e é uma objeção de privacidade que os outros carregam. O §8 do
   `PRODUCT.md` já protege isso ao definir o que cruza a rede no v1 — não estrague.
2. **Selo por venda, não por foto.** Distinção conceitual que o Signili não faz. Só vale se o
   ICP tiver de fato múltiplos destinatários — ver `01-reposicionamento-icp.md`.
3. **Português e realidade jurídica brasileira.** Pixsy é reportadamente bom "para
   corporações em alguns países selecionados como Reino Unido e Holanda". O Brasil tem Súmula
   403 do STJ (indenização sem prova de prejuízo) e ninguém está atendendo esse mercado com
   ferramenta em português.
4. **Auditável / sem caixa-preta.** Diferencial real mas fraco comercialmente: fotógrafo não
   compra por isso.

**O que não é diferencial:** selar invisível. Isso é commodity desde a Signili até a Digimarc.

## O buraco que a concorrência expõe

O item que a Latente **não tem** e todo mundo que cobra tem: **resistência a recompressão.**
O `PLANOS.md` já diz isso na cara ("é o item que justifica a mensalidade", status 🔶 beta).
A pesquisa confirma que é o eixo de compra da categoria — a IMATAG vende exatamente
"sobrevive a redimensionamento, recorte, conversão de formato e re-encoding".

Enquanto o v2 não sair, a Latente não compete com Signili/IMATAG em robustez. Compete em
privacidade, preço e idioma. **Isso precisa estar explícito no pitch, não implícito.**

## O que esta análise não sabe

- **Signili é vivo?** Preço e proposta vieram de uma review, não do site. Verificar antes de
  usar como âncora de preço.
- **Existe concorrente brasileiro?** Não pesquisado. Deveria ser.
- **Qual a taxa da Pixsy no Brasil**, e se ela sequer opera aqui.
- **Nenhum dado de X/Twitter** entrou nesta rodada (sem login) — a conversa de fotógrafo
  sobre ferramentas vive muito lá.

Para fechar esses buracos: `/last30days Signili vs Pixsy vs IMATAG` com login do X ativo.
