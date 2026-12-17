const PREFIX = 'animeshare-';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const Peer = window.AnimeP2PDesktop.Peer;

const elements = {
    refresh: document.querySelector('#refresh'),
    start: document.querySelector('#start'),
    stop: document.querySelector('#stop'),
    sources: document.querySelector('#sources'),
    preview: document.querySelector('#preview'),
    status: document.querySelector('#status'),
    platform: document.querySelector('#platform'),
    code: document.querySelector('#room-code'),
    copy: document.querySelector('#copy'),
    input: document.querySelector('#room-input'),
    join: document.querySelector('#join'),
    viewers: document.querySelector('#viewers')
};

let selectedSource = null;
let stream = null;
let peer = null;
let role = null;
let roomCode = '';
const calls = new Set();

elements.platform.textContent = `Sistema: ${window.AnimeP2PDesktop.platform}`;

function setStatus(text, active = false) {
    elements.status.textContent = text;
    elements.status.style.color = active ? '#34d399' : '#fbbf24';
}

function generateCode() {
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    return Array.from(bytes, value => ALPHABET[value % ALPHABET.length]).join('');
}

function peerId(code) {
    return PREFIX + code.trim().toUpperCase();
}

async function refreshSources() {
    setStatus('Enumerando janelas...');
    const sources = await window.AnimeP2PDesktop.listSources();
    elements.sources.replaceChildren();
    selectedSource = null;
    elements.start.disabled = true;

    const windowSources = sources.filter(source => source.id.startsWith('window:'));
    for (const source of windowSources) {
        const card = document.createElement('button');
        card.className = 'source';
        card.type = 'button';
        const image = document.createElement('img');
        image.alt = '';
        image.src = source.thumbnail;
        const name = document.createElement('span');
        name.title = source.name;
        name.textContent = source.name;
        card.appendChild(image);
        card.appendChild(name);
        card.addEventListener('click', () => {
            document.querySelectorAll('.source.selected').forEach(item => item.classList.remove('selected'));
            card.classList.add('selected');
            selectedSource = source;
            elements.start.disabled = false;
        });
        elements.sources.appendChild(card);
    }
    setStatus(`${windowSources.length} janela(s) encontrada(s)`);
}

async function startCapture() {
    if (!selectedSource) return;
    if (selectedSource.id.startsWith('screen:')) {
        setStatus('Selecione uma janela específica, não uma tela inteira.', false);
        return;
    }

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
                mandatory: {
                    chromeMediaSource: 'desktop',
                    chromeMediaSourceId: selectedSource.id,
                    minFrameRate: 30,
                    maxFrameRate: 30
                }
            }
        });
    } catch (error) {
        setStatus(`Falha na captura: ${error.name || error.message}`, false);
        return;
    }

    elements.preview.srcObject = stream;
    role = 'host';
    elements.start.disabled = true;
    elements.stop.disabled = false;
    stream.getVideoTracks()[0].addEventListener('ended', stopCapture);
    setStatus(`Transmitindo vídeo isolado: ${selectedSource.name}`, true);
}

function stopCapture() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    calls.forEach(call => call.close());
    calls.clear();
    elements.preview.srcObject = null;
    elements.start.disabled = !selectedSource;
    elements.stop.disabled = true;
    role = null;
    elements.viewers.textContent = 'Espectadores: 0';
    setStatus('Transmissão encerrada');
}

function initializePeer() {
    roomCode = generateCode();
    peer = new Peer(peerId(roomCode), {
        config: {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        }
    });

    peer.on('open', () => {
        elements.code.textContent = roomCode;
        elements.copy.disabled = false;
    });

    peer.on('call', call => {
        if (!stream) {
            call.close();
            return;
        }
        call.answer(stream);
        calls.add(call);
        elements.viewers.textContent = `Espectadores: ${calls.size}`;
        const remove = () => {
            calls.delete(call);
            elements.viewers.textContent = `Espectadores: ${calls.size}`;
        };
        call.on('close', remove);
        call.on('error', remove);
    });
}

elements.refresh.addEventListener('click', refreshSources);
elements.start.addEventListener('click', startCapture);
elements.stop.addEventListener('click', stopCapture);
elements.join.addEventListener('click', () => {
    const code = elements.input.value.trim();
    if (!code) return setStatus('Digite o código do transmissor');
    role = 'viewer';
    const call = peer.call(peerId(code), new MediaStream());
    call.on('stream', remoteStream => {
        elements.preview.srcObject = remoteStream;
        setStatus('Assistindo transmissão', true);
    });
    call.on('error', error => setStatus(`Erro ao assistir: ${error.type || error.message}`));
});
elements.copy.addEventListener('click', async () => {
    const link = `${location.href}?host=${roomCode}`;
    await navigator.clipboard.writeText(link).catch(() => {});
    setStatus(`Código ${roomCode} copiado`);
});

refreshSources();
if (typeof Peer === 'undefined') {
    setStatus('PeerJS não foi carregado');
} else {
    initializePeer();
}
