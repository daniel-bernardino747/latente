# Latente — Planos

Fonte da verdade dos planos de preço. A landing (`index.html`) reflete estes mesmos itens.
Legenda de status: ✅ já funciona no protótipo · 🔶 beta / parcial · 🔜 roadmap · 💬 comercial.

O eixo do produto é **verificação de licença**: a mesma foto é vendida a N compradores,
e o selo invisível responde _"esse uso é autorizado?"_ — não _"quem é essa pessoa?"_.
O selo é **por venda** (comprador + licença), não por foto.

---

## Autoral — R$ 0 / sempre
_Para o fotógrafo solo testando o fluxo._

| Benefício | O que é | Status |
|---|---|---|
| Selo invisível ilimitado | Sela quantas fotos quiser; a imagem sai idêntica (≤1 nível de cor por pixel). | ✅ |
| Verificação de licença **por imagem** | Sobe o arquivo suspeito → responde: vendido a quem / nunca vendido. | ✅ |
| Registro local de entregas | Histórico de quem-recebeu-o-quê salvo **no navegador** (privado, offline). Não sincroniza entre dispositivos. | ✅ |

**Papel:** aquisição. Fazer o fotógrafo sentir a mágica sem fricção.

---

## Estúdio — R$ 39 / mês  ⭐ mais escolhido
_Para quem entrega para clientes toda semana._

| Benefício | O que é | Status |
|---|---|---|
| Tudo do Autoral | — | — |
| Selo em lote por galeria | Sela uma galeria inteira de uma vez; cada foto/cliente ganha assinatura distinta automaticamente. | 🔜 |
| Selo **robusto a recompressão** | Marca em domínio de frequência (DCT) que sobrevive ao JPEG de rede social. **É o item que justifica a mensalidade.** | 🔶 beta |
| Verificação **por link** | Cola a URL do Instagram/rede → busca a imagem e verifica. Depende do servidor + do selo robusto. | 🔜 |
| Registro na nuvem + certificado | Registro sincronizado entre dispositivos + comprovante datado (prova utilizável em disputa). | 🔜 |

**Papel:** conversão. Sai do manual/frágil e passa a caber no volume real + resistir a rede social + virar prova.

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

- **por imagem** (Autoral, grátis) → **por link sob demanda** (Estúdio) → **monitor automático** (Agência).
- Cada plano remove uma dor que o anterior deixa doer de propósito:
  - Autoral → Estúdio: fim do manual/frágil; cabe no volume, resiste a rede social, vira prova.
  - Estúdio → Agência: fim da dependência de humano; automação + garantias B2B.

## Nota de honestidade (para a validação)

Hoje só o **Autoral está inteiro**. O item que sustenta cobrar — **selo robusto a recompressão** —
ainda é beta. Ao validar preço com fotógrafos, deixar claro **"disponível" vs "em breve"** para
não vender o que ainda não entrega. Ver roadmap em `HANDOFF.md`.

## Pergunta em aberto (afeta a copy do desfecho)

A licença típica permite o comprador **republicar** (uso próprio nas redes dele) ou é
**pessoal/proibido republicar**? Isso decide se "achou no Insta do próprio comprador" é
uso legítimo ou violação. A demo atual usa o contraste neutro: _venda válida_ vs _nunca vendido_.
