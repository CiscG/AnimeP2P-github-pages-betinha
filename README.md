# AnimeP2P — GitHub Pages

Versão estática do AnimeP2P preparada para publicação no GitHub Pages. Não precisa de Node.js, Electron ou etapa de build.

## Publicar no GitHub Pages

1. Copie o conteúdo desta pasta para a raiz do repositório `CiscG/AnimeP2P` (incluindo `.github/workflows/deploy-pages.yml` e `.nojekyll`).
2. Faça commit e push para a branch `main`.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment → Source**, selecione **GitHub Actions**.
5. Abra a aba **Actions** e aguarde o workflow **Deploy AnimeP2P to GitHub Pages** concluir.
6. O endereço esperado para o repositório `CiscG/AnimeP2P` é `https://ciscg.github.io/AnimeP2P/`.

O workflow também pode ser iniciado manualmente em **Actions → Deploy AnimeP2P to GitHub Pages → Run workflow**.

## Como funciona

- O site é servido como arquivos estáticos por HTTPS.
- O navegador usa `getDisplayMedia()` para o usuário selecionar uma aba, janela ou tela. Selecione uma aba e habilite o áudio no seletor quando essa opção estiver disponível.
- O PeerJS (carregado de unpkg) usa a infraestrutura pública padrão para sinalização. Depois de estabelecida a conexão, o áudio/vídeo é enviado diretamente entre os navegadores via WebRTC quando a rede permite.
- Não há backend próprio nem dependência do servidor Electron nesta versão Pages.

## Limitações importantes

- O navegador e o sistema operacional controlam quais fontes e faixas de áudio podem ser compartilhadas. A aplicação solicita áudio, mas não consegue obrigar o navegador a fornecê-lo.
- A conexão P2P pode falhar em redes com NAT/firewall restritivos. Esta configuração usa servidores STUN públicos, mas não configura um servidor TURN de relay.
- O carregamento da biblioteca PeerJS depende de acesso a `https://unpkg.com/`.
- A extensão Chromium e o servidor local do projeto Electron são uma solução separada; não são executados pelo GitHub Pages.

## Desenvolvimento local

Abra `index.html` por um servidor HTTP local (por exemplo, `python3 -m http.server 8000`) e acesse `http://localhost:8000`. Para captura de mídia, use um navegador compatível e conceda as permissões solicitadas.
