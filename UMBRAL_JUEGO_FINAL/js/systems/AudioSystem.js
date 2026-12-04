/**
 * AudioSystem.js — Música y efectos con volúmenes independientes.
 *
 * - Toda la reproducción pasa por aquí, de modo que los volúmenes de Opciones se aplican siempre.
 * - Los navegadores bloquean el audio hasta la primera interacción del usuario. Phaser desbloquea
 *   el contexto de audio automáticamente con el primer clic/tecla; si se pide música antes, se
 *   recuerda la petición y se inicia en cuanto el audio queda desbloqueado. El juego es jugable
 *   aunque el audio nunca llegue a desbloquearse.
 * - Cada efecto sonoro importante tiene además una señal visual en el juego (accesibilidad).
 */
UMBRAL.Audio = {
    game: null,
    current: null,      // pista de música actual
    currentKey: null,
    pendingKey: null,

    // Alias de efectos → clave de archivo cargado en BootScene.
    SFX: {
        jump: 'orig_jump', land: 'k_land', coin: 'k_coin', fragment: 'k_gem', hurt: 'k_hurt', hit: 'k_hit',
        kill: 'k_kill', explode: 'k_big_kill', heal: 'k_revive', levelup: 'k_level_up', ui: 'k_ui',
        confirm: 'k_confirm', shoot: 's_laser', emp: 's_emp', alarm: 's_alarm', door: 's_door',
        generator: 's_generator', victory: 's_victory', defeat: 's_defeat', death: 'orig_death',
        attack: 'k_dash', impact: 'k_impact', boss: 'k_boss'
    },

    init(game) {
        this.game = game;
        const sound = game.sound;
        // Cuando el navegador desbloquea el audio, se arranca la música pendiente.
        sound.on('unlocked', () => {
            if (this.pendingKey) { const k = this.pendingKey; this.pendingKey = null; this.playMusic(k, true); }
        });
    },

    settings() { return UMBRAL.Save.getSettings(); },

    /** Reproduce un efecto por alias. `opts` permite variar tono (detune) o volumen relativo. */
    play(alias, opts) {
        if (!this.game) return;
        const key = this.SFX[alias] || alias;
        const vol = this.settings().sfx * ((opts && opts.volume) || 1);
        if (vol <= 0 || !this.game.cache.audio.exists(key)) return;
        try {
            this.game.sound.play(key, { volume: vol, detune: (opts && opts.detune) || 0 });
        } catch (e) { /* audio no disponible: el juego continúa */ }
    },

    /** Cambia la música en bucle. Si ya suena la misma pista no la reinicia. */
    playMusic(key, force) {
        if (!this.game) return;
        if (this.currentKey === key && this.current && this.current.isPlaying && !force) return;
        this.stopMusic();
        this.currentKey = key;
        if (this.game.sound.locked) { this.pendingKey = key; return; }
        if (!this.game.cache.audio.exists(key)) return;
        try {
            this.current = this.game.sound.add(key, { loop: true, volume: this.settings().music });
            this.current.play();
        } catch (e) { this.current = null; }
    },

    stopMusic() {
        if (this.current) { try { this.current.stop(); this.current.destroy(); } catch (e) { /* */ } }
        this.current = null;
        this.currentKey = null;
    },

    /** Aplica un nuevo volumen de música a la pista que está sonando. */
    applyMusicVolume() {
        if (this.current && this.current.setVolume) this.current.setVolume(this.settings().music);
    }
};
