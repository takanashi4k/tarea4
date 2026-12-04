/**
 * main.js — Punto de entrada: configuración de Phaser y registro de escenas.
 *
 * Renderizador: al abrir el juego directamente desde el disco (file://) los navegadores no
 * permiten subir imágenes locales a WebGL, por lo que se usa el renderizador Canvas; servido
 * por HTTP se usa WebGL si está disponible. Por la misma razón, en file:// se usa HTML5 Audio
 * en lugar de Web Audio (que necesita descargar los sonidos con XHR).
 */
(function () {
    const isFile = window.location.protocol === 'file:';
    const config = {
        type: isFile ? Phaser.CANVAS : Phaser.AUTO,
        parent: 'game',
        width: UMBRAL.CONFIG.WIDTH,
        height: UMBRAL.CONFIG.HEIGHT,
        backgroundColor: '#05061a',
        pixelArt: true,             // escalado sin suavizado para el pixel art
        roundPixels: true,
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        physics: { default: 'arcade', arcade: { gravity: { y: UMBRAL.CONFIG.GRAVITY }, debug: false, tileBias: 24 } },
        audio: { disableWebAudio: isFile },
        loader: isFile ? { imageLoadType: 'HTMLImageElement' } : {},
        scene: [UMBRAL.BootScene, UMBRAL.MenuScene, UMBRAL.StoryScene, UMBRAL.GameScene, UMBRAL.HUDScene,
            UMBRAL.PauseScene, UMBRAL.OptionsScene, UMBRAL.ResultScene]
    };
    const game = new Phaser.Game(config);
    window.UMBRAL_GAME = game;

    /*
     * Escalado de la pantalla. El juego se dibuja a 960×540 y el navegador lo amplía a la ventana.
     * Con ampliación "pixelada" y un factor NO entero (p. ej. 1,37×) los píxeles se repiten de forma
     * desigual y los textos aparecen con manchas negras que cambian según el tamaño de la ventana.
     * Por eso solo se usa el modo pixelado cuando el factor es (casi) entero; en el resto de casos
     * se deja el suavizado normal del navegador, que mantiene los textos limpios.
     */
    function ajustarEscalado() {
        const c = game.canvas;
        if (!c) return;
        const factor = c.getBoundingClientRect().width / UMBRAL.CONFIG.WIDTH;
        const entero = Math.abs(factor - Math.round(factor)) < 0.02;
        c.style.imageRendering = entero ? 'pixelated' : 'auto';
    }
    game.events.once('ready', ajustarEscalado);
    game.scale.on('resize', ajustarEscalado);
    window.addEventListener('resize', () => setTimeout(ajustarEscalado, 60));

    /*
     * Red de seguridad: Phaser detiene todo el bucle de dibujo si ocurre una excepción en un
     * fotograma (la pantalla se queda congelada). Se envuelve la llamada del bucle para registrar
     * el error en la consola y seguir ejecutando el juego con el siguiente fotograma.
     */
    game.events.once('prestep', () => {
        const raf = game.loop && game.loop.raf;
        if (!raf || !raf.callback) return;
        const original = raf.callback;
        raf.callback = function (tiempo) {
            try { original(tiempo); } catch (e) { console.error('Error de fotograma (el juego continúa):', e); }
        };
    });
})();
