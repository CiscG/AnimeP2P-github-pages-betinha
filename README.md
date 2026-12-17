# AnimeP2P — GitHub Pages

Versão estática do AnimeP2P preparada para publicação no GitHub Pages. Não exige build ou Node.js para executar.

## Diagnóstico do repositório

- Stack atual: HTML, CSS e JavaScript puro.
- Dependência externa: PeerJS 1.5.1 carregado de `unpkg.com`.
- Comunicação: WebRTC com PeerJS como sinalização P2P.
- Rede: STUN público do Google; não há TURN, SFU, backend próprio ou autenticação.
- Modelo: um host cria um código PeerJS e cada espectador recebe uma chamada WebRTC separada.
- Interface: captura, prévia, reconexão básica, código curto e contagem de chamadas.
- Persistência: nenhuma.
- Testes automatizados: não existiam; foram adicionados testes sem dependências para o contrato de captura.
- Histórico: pequeno, iniciado com uma única implementação estática e aprimorado com reconexão de WebRTC.

## Arquitetura recomendada

Mantida a aplicação estática como camada principal, com esta evolução incremental:

1. Frontend web para compartilhamento de abas e transmissão P2P.
2. PeerJS para sinalização e WebRTC para mídia.
3. Contrato de captura que valida modo, superfície e qualidade antes de iniciar.
4. Auxiliar desktop Electron opcional no Windows para captura de janela e áudio por processo.
5. Backend de salas/SFU apenas quando necessário para substituir o modelo mesh atual e ampliar espectadores.

Esta opção preserva o GitHub Pages e evita adicionar Electron ou módulos nativos ao fluxo web. O modo de janela não é anunciado como funcional até existir um módulo nativo testado.

## Funcionalidades web

- Seleção explícita entre aba e janela.
- `getDisplayMedia()` com áudio solicitado e áudio do sistema excluído.
- Validação de que a captura foi feita da superfície `browser`.
- Qualidades 720p, 1080p e 1440p.
- Limite de bitrate configurável.
- Prévia do transmissor, indicador de áudio, volume, tela cheia e encerramento.
- Link compartilhável com parâmetro `host`.
- Reconexão de dados/WebRTC com heartbeat e backoff.

O microfone não é solicitado nem incluído no stream.

## Captura isolada de janela ou jogo

Não há API web que permita garantir captura de áudio exclusiva por processo. O modo janela da interface é bloqueado no navegador e exibirá uma orientação para usar o auxiliar desktop Windows.

A implementação correta exige:

- Windows Graphics Capture para vídeo da janela.
- WASAPI/Process Loopback ou API equivalente do Windows para áudio do PID/sessão selecionada.
- Validação nativa de que ambas as faixas existem antes de iniciar.
- WebRTC ou módulo auxiliar para entrega da mídia.

Detalhes em `desktop-helper/README.md`.

O projeto não declara nem usa loopback do dispositivo inteiro como substituto.

## Compatibilidade

| Navegador/sistema | Aba com vídeo | Aba com áudio |
|---|---|---|
| Chrome desktop | Suportado | Variável por versão e sistema; usuário deve confirmar no seletor |
| Edge desktop | Suportado | Variável por versão e sistema; usuário deve confirmar no seletor |
| Firefox desktop | Parcial; `getDisplayMedia` varia | Suporte limitado ou indisponível |
| Safari desktop | Parcial | Não deve ser considerado garantido |
| Mobile | Limitado ou indisponível | Geralmente indisponível |

Chrome/Edge são prioritários. HTTPS ou `localhost` é necessário. A funcionalidade depende de permissão explícita do usuário e das opções exibidas pelo navegador.

## Rede e segurança

- Links usam um código aleatório de cinco caracteres com prefixo.
- WebRTC é criptografado em trânsito.
- Não há servidor TURN configurado; redes com NAT/firewall restritivos podem não conectar.
- Não há controle de autorização para um código conhecido; o código não é uma credencial.
- Para uso pela internet com múltiplos espectadores, recomenda-se TURN + autenticação de sala + SFU.
- O modo atual é P2P em malha: o host atende uma conexão WebRTC por espectador.

## Publicação no GitHub Pages

1. Push da branch `main`.
2. Em **Settings → Pages**, use **GitHub Actions** como Source.
3. Acesse o endereço publicado e use HTTPS.

Este repositório não contém workflow próprio no momento. Preserve `.nojekyll` e confirme o diretório publicado nas configurações do Pages.

## Desenvolvimento local

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

## App desktop Windows/Linux

### Para o usuário final

Não é necessário instalar Node.js ou npm. Baixe o instalador da página de Releases:

- Windows: `AnimeP2P Setup.exe`
- Linux: `AnimeP2P.AppImage` ou `.deb`

O GitHub Actions gera esses arquivos automaticamente para tags `v*` e também permite iniciar o build manualmente.

### Para desenvolvimento

```bash
npm install
npm start
```

O app lista somente fontes de janela em Windows e Linux e permite selecionar uma janela por prévia. O modo desktop não usa loopback de sistema nem microfone.

Gere instaladores com:

```bash
npm run build:win
npm run build:linux
```

## Testes

Sem dependências externas:

```bash
npm test
```

Os testes cobrem normalização de código, qualidade e a regra de aceitar somente a superfície `browser`. Testes reais de captura exigem navegador interativo e recursos de mídia.
