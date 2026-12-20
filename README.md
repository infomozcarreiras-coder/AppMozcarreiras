# Moz Carreiras · Ferramentas

Aplicação web (PWA) de uso pessoal com quatro ferramentas, que funciona também sem internet:

- **Gerador de CV** (PDF em A4 e Word)
- **Gerador de Flyers de vagas** (PNG)
- **Redator de Vagas · Moçambique**
- **Redator de Vagas · Brasil**

Não há servidor nem processo de compilação. Os dados (CVs, flyers, histórico) ficam só no navegador de quem usa. Use "Cópia de segurança" no menu para exportar um `.json`.

## Estrutura

| Caminho | Função |
|---|---|
| `index.html` | Hub (página inicial) |
| `apps/` | Uma página por ferramenta, descarregada só ao abrir |
| `fonts/` | Plus Jakarta Sans e Bricolage Grotesque (licença OFL), sem Google Fonts |
| `vendor/` | html2canvas, qrcode-generator e pdf.js, sem CDN |
| `sw.js` | Modo offline e cache |
| `manifest.webmanifest`, `icon-*.png` | Instalação como aplicação |
| `_headers` | Regras de cache para Cloudflare Pages e Netlify (o GitHub Pages ignora este ficheiro) |
| `.nojekyll` | Impede o GitHub Pages de processar os ficheiros com Jekyll |

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (público, ou privado se o seu plano permitir Pages privado).
2. Envie **todo o conteúdo desta pasta** para a raiz do repositório (o `index.html` tem de ficar na raiz, não dentro de outra pasta).
3. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Aguarde cerca de um minuto. O endereço será `https://UTILIZADOR.github.io/REPOSITORIO/`.

O site funciona tanto na raiz (`UTILIZADOR.github.io`) como num subcaminho (`/REPOSITORIO/`), porque todos os caminhos são relativos.

## Atualizar

1. Substitua os ficheiros alterados.
2. Em `sw.js`, mude `VERSION` (por exemplo, de `v8` para `v9`).
3. Faça commit e push. Quem já usa a aplicação recebe a versão nova na visita seguinte (abrir, fechar e abrir de novo).

O GitHub Pages pode demorar alguns minutos a servir a versão nova.

## Atenção

- Mantenha o mesmo endereço do site anterior para conservar os dados guardados no navegador. Dados de outro endereço não aparecem aqui; exporte uma cópia no endereço antigo e importe no novo.
- Não funciona abrindo o `index.html` com duplo clique (`file://`). É preciso um servidor ou alojamento com HTTPS.
- Os redatores usam a API do Gemini. A chave é pedida a quem usa e fica guardada só no navegador. **Nunca coloque uma chave dentro dos ficheiros do repositório.** Restrinja a chave ao seu domínio na consola do Google.

## Licenças

As fontes têm licença OFL (ver `fonts/LICENSE-*.txt`). As bibliotecas em `vendor/` mantêm as licenças dos seus autores.

## Instalar como aplicação

Depois de publicado em HTTPS, abra o endereço uma vez com internet.

- **Android (Chrome):** toque no botão de instalar do site, ou em ⋮ → *Instalar aplicação*.
- **iPhone/iPad (Safari):** botão Partilhar → *Adicionar ao ecrã principal*.
- **Windows/Mac (Chrome ou Edge):** ícone de instalar na barra de endereço.

Depois de instalada, premir sem soltar o ícone no Android mostra atalhos directos para o CV, os Flyers e o Redator.

### Gerar um APK (opcional)

Em [pwabuilder.com](https://www.pwabuilder.com), cole o endereço do site e escolha *Package for stores → Android*. O PWABuilder gera o `.apk`/`.aab` a partir do `manifest.webmanifest`.
