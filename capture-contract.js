(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.AnimeP2PCapture = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const PREFIX = 'animeshare-';
    const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    function generateCode(size = 5) {
        if (!Number.isInteger(size) || size < 1 || size > 32) {
            throw new RangeError('O tamanho do código deve estar entre 1 e 32.');
        }
        const bytes = crypto.getRandomValues(new Uint8Array(size));
        let code = '';
        for (const value of bytes) code += ALPHABET[value % ALPHABET.length];
        return code;
    }

    function resolvePeerId(input) {
        const cleaned = String(input || '').trim();
        if (!cleaned) throw new Error('O código da sala é obrigatório.');
        if (cleaned.toLowerCase().startsWith(PREFIX)) return cleaned.toLowerCase();
        return PREFIX + cleaned.toUpperCase();
    }

    function getQuality(height) {
        const values = {
            720: { width: 1280, height: 720, frameRate: 30 },
            1080: { width: 1920, height: 1080, frameRate: 30 },
            1440: { width: 2560, height: 1440, frameRate: 30 }
        };
        return values[height] || values[1080];
    }

    function isTabCaptureAllowed(displaySurface) {
        return displaySurface === 'browser';
    }

    function browserSupport(mediaDevices) {
        return Boolean(mediaDevices && typeof mediaDevices.getDisplayMedia === 'function');
    }

    function filterWindowSources(sources) {
        if (!Array.isArray(sources)) return [];
        return sources.filter(source => {
            if (!source || typeof source.id !== 'string') return false;
            return source.id.startsWith('window:');
        });
    }

    return {
        PREFIX,
        generateCode,
        resolvePeerId,
        getQuality,
        isTabCaptureAllowed,
        browserSupport,
        filterWindowSources
    };
});
