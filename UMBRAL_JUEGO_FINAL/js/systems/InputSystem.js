/**
 * InputSystem.js — Traduce teclas físicas a acciones del juego ("jump", "emp"...).
 *
 * Cada escena crea su propio objeto Controls. Las acciones combinan la tecla configurable
 * (guardada en Opciones) con teclas alternativas fijas (flechas, W, K, P), de forma que el
 * jugador siempre tenga una combinación cómoda aunque reasigne una tecla por error.
 */
UMBRAL.Controls = class Controls {
    constructor(scene) {
        this.scene = scene;
        this.keys = {};
        const kb = scene.input.keyboard;
        const map = UMBRAL.Save.getSettings().keys;
        const codes = Phaser.Input.Keyboard.KeyCodes;
        Object.keys(UMBRAL.CONFIG.DEFAULT_KEYS).forEach(action => {
            const names = [map[action]].concat(UMBRAL.CONFIG.ALT_KEYS[action] || []);
            this.keys[action] = names
                .filter(n => codes[n] !== undefined)
                .map(n => kb.addKey(codes[n], true, false));
        });
    }
    /** ¿Está pulsada la acción en este momento? */
    isDown(action) { return (this.keys[action] || []).some(k => k.isDown); }
    /** ¿Se acaba de pulsar en este fotograma? (un único disparo por pulsación) */
    justDown(action) { return (this.keys[action] || []).some(k => Phaser.Input.Keyboard.JustDown(k)); }

    /** Texto legible de la tecla principal de una acción (para mensajes del tutorial y del HUD). */
    static label(action) {
        const name = UMBRAL.Save.getSettings().keys[action] || UMBRAL.CONFIG.DEFAULT_KEYS[action];
        const pretty = { SPACE: 'ESPACIO', ESC: 'ESC', LEFT: '←', RIGHT: '→', UP: '↑', DOWN: '↓', SHIFT: 'SHIFT', ENTER: 'ENTER' };
        return pretty[name] || name;
    }
};
