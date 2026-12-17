const test = require('node:test');
const assert = require('node:assert/strict');
const capture = require('../capture-contract.js');

test('resolvePeerId accepts a code and normalizes it', () => {
    assert.equal(capture.resolvePeerId('abc12'), 'animeshare-ABC12');
});

test('resolvePeerId keeps a complete PeerJS id', () => {
    assert.equal(capture.resolvePeerId('ANIMESHARE-ABC12'), 'animeshare-abc12');
});

test('rejects an empty room code', () => {
    assert.throws(() => capture.resolvePeerId('  '), /obrigatório/);
});

test('quality contract returns 1080p by default', () => {
    assert.deepEqual(capture.getQuality(1080), {
        width: 1920,
        height: 1080,
        frameRate: 30
    });
});

test('only browser displaySurface is accepted by tab mode', () => {
    assert.equal(capture.isTabCaptureAllowed('browser'), true);
    assert.equal(capture.isTabCaptureAllowed('window'), false);
    assert.equal(capture.isTabCaptureAllowed('monitor'), false);
});
