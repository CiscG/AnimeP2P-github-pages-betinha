# Auxiliar desktop (Windows)

Este diretório define o limite arquitetural necessário para compartilhar uma janela ou jogo com áudio isolado por processo.

O navegador não oferece API confiável para capturar áudio exclusivo de um processo. O modo Aba é suportado pela aplicação web com `getDisplayMedia()`. O modo Janela da interface web é bloqueado quando o isolamento não pode ser garantido.

## Responsabilidades futuras

- Enumerar janelas e PIDs no Windows.
- Capturar somente a janela selecionada por Windows Graphics Capture.
- Capturar uma sessão de áudio por PID ou processo usando o WASAPI/Process Loopback.
- Entregar uma `MediaStream` local a um WebRTC PeerJS ou LiveKit.
- Informar explicitamente erros quando o processo não expõe saída de áudio.
- Nunca habilitar microfone ou loopback do dispositivo inteiro como substituto.

## Contrato recomendado

IPC JSON e WebSocket local devem usar estes comandos:

```json
{ "method": "listSources" }
{ "method": "startSource", "sourceId": "window-id", "processId": 1234 }
{ "method": "stopSource", "sourceId": "window-id" }
```

Eventos:

```json
{ "event": "sources", "sources": [] }
{ "event": "sourceStarted", "sourceId": "window-id", "video": true, "audioIsolated": true }
{ "event": "sourceStopped", "sourceId": "window-id" }
{ "event": "captureError", "code": "PROCESS_AUDIO_UNAVAILABLE" }
```

## Implementação nativa mínima

O módulo nativo deve usar a API de Process Loopback do Windows ou uma implementação WASAPI equivalente. Windows Graphics Capture deve fornecer vídeo. A aplicação não deve aprovar `startSource` até que tanto vídeo quanto áudio isolado estejam confirmados.

Captura por processo não foi implementada neste diagnóstico e não está habilitada na interface web. Uma implementação baseada apenas em loopback do dispositivo seria incorreta para este requisito e não será usada como fallback silencioso.
