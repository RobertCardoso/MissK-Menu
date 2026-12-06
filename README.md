# Miss K Sweets — Online Order

Site de pedidos online da Miss K Sweets (brigadeiros gourmet). O cliente faz o pedido em 5 passos:

1. **Details**: nome, telefone, data, horário, tema/cores da festa, entrega ou retirada (e o endereço, se for entrega) e pagamento (Zelle ou dinheiro).
2. **Quantity**: vendido de 100 em 100.
3. **Flavors**: cada 50 brigadeiros podem ser de um sabor. 100 dão até 2 sabores (50/50), 200 até 4 sabores, e assim por diante.
4. **Wrappers**: para cada cento, o cliente escolhe 2 cores de forminha de pétalas (50 + 50, ou a mesma cor nos 100) e 1 cor de forminha de papel. Com mais de um cento, um botão copia as cores do primeiro para os outros. A prévia mostra o cento escolhido e acompanha a tela enquanto ele rola.
5. **Review**: o cliente confere e envia o pedido pelo WhatsApp (botão principal), por SMS, ou copia e manda no Instagram.

O pedido chega no mesmo formato do invoice:

```
Name: Andressa
Phone: (512) 555-0123
Order: 200 brigadeiros — 50 Original, 50 Dark, 50 Nido with Nutella, 50 Ferrero Rocher
Box 1: Ferrero Rocher + Nido with Nutella — $115
Box 2: Original + Dark — $95
Wrappers & cups:
  Box 1: petals Bright Pink + Lilac (50/50), cup Light Pink
  Box 2: petals White (all 100), cup White
Date: Friday, December 11, 2026
Address: ...
Time: 3:00 PM
Theme party/color: Pink & gold
Delivery Option: Delivery $20 (North Austin)
Total: $230 (brigadeiros $210 + delivery $20)
Payment: Zelle
```

## Arquivos

- `index.html`: a página
- `styles.css`: cores e visual
- `app.js`: passos, regras e o texto do pedido
- `assets/`: logo e estampa de brigadeiros
- `google-apps-script.gs`: código que guarda os pedidos no Google Sheets (opcional)

## Como mudar sabores, telefone ou regras

Tudo fica no começo do `app.js`, nos blocos `CONFIG` e `MENU`:

- **Sabores e preços**: edite a lista `MENU`. O `price` é o valor da caixa de 100 daquela faixa. Uma caixa com sabores de faixas diferentes custa o preço da faixa mais cara.
- **Cores das forminhas**: listas `WRAP_GROUPS` (pétalas, separadas em Classic, Pastel e Neon) e `CUPS` (forminha de papel). Cada cor tem um nome e um código de cor (`hex`).
- **Telefone que recebe os pedidos**: `phone` (SMS) e `whatsapp` (código do país + número, só dígitos, ex.: `17372021106`).
- **Quantidade máxima online**: `maxQty`.
- **Taxa de entrega**: `deliveryFee`.

## Publicar no GitHub Pages (grátis)

1. Crie um repositório no GitHub (por exemplo `missk-order`) e envie todos estes arquivos.
2. No repositório, abra **Settings → Pages**.
3. Em **Source**, escolha **Deploy from a branch**, depois a branch `main` e a pasta `/ (root)`. Clique em **Save**.
4. Em um ou dois minutos o site fica no ar em `https://SEU-USUARIO.github.io/missk-order/`.
5. Coloque esse link na bio do Instagram.

## Guardar os pedidos no Google Sheets (opcional, grátis)

Cada pedido enviado vira uma linha na planilha, com número do pedido, data da festa, sabores, forminhas, total e uma coluna **Status**, para você marcar se já foi pago ou entregue. É só filtrar ou ordenar pela coluna **Event date** para ver a agenda.

1. Crie uma planilha nova no Google Sheets (por exemplo "Miss K — Pedidos").
2. No menu, abra **Extensions → Apps Script**.
3. Apague o que estiver lá, cole todo o conteúdo do arquivo `google-apps-script.gs` e clique em **Save**.
4. Clique em **Deploy → New deployment**. Na engrenagem, escolha **Web app**.
5. Em **Execute as**, escolha **Me**. Em **Who has access**, escolha **Anyone**. Clique em **Deploy** e autorize com a sua conta Google.
6. Copie o **Web app URL**, que termina em `/exec`.
7. No `app.js`, cole esse link em `sheetUrl`, entre as aspas: `sheetUrl: 'https://script.google.com/macros/s/.../exec',`
8. Suba o `app.js` atualizado no GitHub.

O pedido é salvo quando o cliente toca em WhatsApp, mensagem de texto, Copy order ou Instagram, uma vez só por pedido. Se ele voltar e mudar alguma coisa, o pedido ganha um número novo e entra como uma linha nova. O número do pedido (ex.: `MK-4F7K2A`) aparece também na mensagem, então dá para achar o pedido na planilha.

## Cartão do link (WhatsApp, Instagram, iMessage)

Quando você manda o link, aparece um cartão com a logo e "Order online". A imagem é `assets/share.jpg`. Se você mudar o endereço do site (por exemplo para Netlify ou um domínio próprio), troque o endereço nas linhas `og:url` e `og:image` do `index.html`.

## Depois de mudar o `app.js` ou o `styles.css`

No `index.html`, troque o número depois de `?v=` nas linhas do `styles.css` e do `app.js` (por exemplo `?v=20261207`). Assim o celular dos clientes baixa a versão nova na hora, em vez de usar a antiga guardada.
