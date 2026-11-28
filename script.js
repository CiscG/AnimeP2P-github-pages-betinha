
async function iniciarTransmissao() {
    try {
        meuStream = await navigator.mediaDevices.getDisplayMedia({
            video: {
                frameRate: { ideal: 30 },
                width: { ideal: 1920 }
            },
            audio: {
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: false
            },
            preferCurrentTab: true,
            selfBrowserSurface: 'include', // Corrigido: permite selecionar a própria aba
            surfaceSwitching: 'include',
            systemAudio: 'include'
        });
    } catch (err) {
        console.error('[AnimeP2P] Erro ao iniciar captura:', err);
        console.error('Nome:', err.name);
        console.error('Mensagem:', err.message);

        setStatus(
            `Falha na captura: ${err.name} - ${err.message}`,
            'erro'
        );

        meuStream = null;
        return;
    }

    papel = 'host';
    el.video.srcObject = meuStream;
    el.video.muted = true;
    meuStream.getVideoTracks()[0].addEventListener('ended', pararTransmissao);

    const temAudio = meuStream.getAudioTracks().length > 0;
    const displaySurface = meuStream.getVideoTracks()[0].getSettings().displaySurface;
    const fonte = displaySurface === 'browser'
        ? 'aba do navegador'
        : displaySurface === 'window'
            ? 'janela'
            : 'tela';

    setStatus(
        temAudio
            ? `Transmitindo ${fonte} com áudio! Envie o código ${meuCodigo}.`
            : `Transmitindo ${fonte} SEM áudio. Código: ${meuCodigo}`,
        temAudio ? 'ok' : ''
    );

    transmitir({ tipo: 'iniciada' });
    atualizarUI();
}
