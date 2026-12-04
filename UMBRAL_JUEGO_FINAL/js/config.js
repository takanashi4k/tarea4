/**
 * config.js — Parámetros globales del juego.
 *
 * Todo el juego comparte el espacio de nombres global `UMBRAL` porque los scripts se cargan
 * como scripts clásicos (no módulos ES). Así el juego funciona incluso abriendo index.html
 * directamente desde el disco (protocolo file://), donde los navegadores bloquean los módulos.
 *
 * Los valores de física están ajustados para que el salto alcance ~3,8 baldosas de altura
 * y ~5,9 baldosas de distancia horizontal: los niveles se diseñan con huecos de 4 baldosas
 * como máximo y escalones de 3 baldosas como máximo.
 */
window.UMBRAL = window.UMBRAL || {};

UMBRAL.CONFIG = {
    WIDTH: 960,
    HEIGHT: 540,
    TILE: 32,
    GRAVITY: 1100,

    PLAYER: {
        speed: 200,           // velocidad horizontal máxima (px/s)
        accel: 1700,          // aceleración en el suelo
        airAccel: 1200,       // aceleración en el aire (control aéreo algo menor)
        drag: 2000,           // frenado en suelo normal
        iceDrag: 140,         // frenado sobre hielo (resbala)
        jump: 520,            // impulso vertical del salto
        coyoteMs: 110,        // margen para saltar justo después de abandonar un borde
        bufferMs: 130,        // margen para registrar un salto pulsado justo antes de aterrizar
        invulnMs: 1000,       // invulnerabilidad tras recibir daño
        empCooldownMs: 8000,  // recarga del dispositivo EMP
        empRadius: 190,       // radio del pulso EMP
        empStunMs: 3200,      // tiempo que los sistemas quedan aturdidos
        attackCooldownMs: 380,
        baseHp: 100,
        baseDamage: 1,
        maxPotions: 5,
        pitDamage: 20         // daño al caer al vacío (luego reaparece en el punto de control)
    },

    // Experiencia necesaria para pasar del nivel n al n+1 = XP_BASE * n
    XP_BASE: 120,
    XP: { coin: 2, energy: 12, memory: 25, xpOrb: 30, terminal: 10, generator: 30, datacore: 40 },

    // Teclas por defecto (nombres de Phaser.Input.Keyboard.KeyCodes). Son configurables en Opciones.
    DEFAULT_KEYS: {
        left: 'A', right: 'D', jump: 'SPACE', interact: 'E', emp: 'F', potion: 'Q', attack: 'J', pause: 'ESC'
    },
    // Teclas alternativas fijas (no se reasignan) para mayor accesibilidad.
    ALT_KEYS: {
        left: ['LEFT'], right: ['RIGHT'], jump: ['UP', 'W'], interact: [], emp: [], potion: [], attack: ['K'], pause: ['P']
    },
    ACTION_LABELS: {
        left: 'Moverse a la izquierda', right: 'Moverse a la derecha', jump: 'Saltar', interact: 'Interactuar',
        emp: 'Pulso EMP', potion: 'Usar poción', attack: 'Atacar', pause: 'Pausa'
    },

    FONT: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
    COLORS: {
        cyan: '#3ff4ff', magenta: '#ff3fd2', green: '#3dff9a', yellow: '#ffe14d', red: '#ff4d5e',
        text: '#f4f6ff', dim: '#b8bdd9', panel: 0x0a0d24, panelBorder: 0x3ff4ff
    }
};
