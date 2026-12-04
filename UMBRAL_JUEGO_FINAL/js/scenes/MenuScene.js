/**
 * MenuScene.js — Menú principal y sus submenús (iniciar/continuar, selección de nivel, Archivo
 * narrativo). La navegación entre pantallas del juego parte de aquí:
 *
 *   Menú → INICIAR → (sin partida) Introducción → Nivel 1
 *                  → (con partida) Continuar / Seleccionar nivel / Nueva partida
 *   Menú → LABORATORIO DE PRUEBAS → GameScene('lab')
 *   Menú → ARCHIVO → StoryScene (relectura de secuencias ya vistas)
 *   Menú → OPCIONES → OptionsScene
 *   Menú → SALIR → intenta cerrar la pestaña; si el navegador no lo permite, muestra un aviso.
 */
UMBRAL.MenuScene = class MenuScene extends Phaser.Scene {
    constructor() { super('Menu'); }

    create() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS;
        ['HUD', 'Pause', 'Result', 'Game'].forEach(k => { if (this.scene.isActive(k) || this.scene.isPaused(k)) this.scene.stop(k); });
        this.cameras.main.fadeIn(400, 0, 0, 0);
        const bg = UMBRAL.UI.cityBackground(this, 'bg2');
        this.tweens.add({ targets: bg, x: bg.x - 40, duration: 14000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

        // Título: logotipo recortado de las láminas de referencia, centrado y destacado.
        const logo = this.add.image(W / 2, 74, 'logo').setScale(1.6);
        this.tweens.add({ targets: logo, scale: 1.65, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.add.text(W / 2, 140, 'ESCAPE DE LA ÚLTIMA SEÑAL', UMBRAL.UI.text(24, C.text, { letterSpacing: 4 })).setOrigin(0.5);
        // Retrato de la protagonista a la izquierda
        this.add.image(120, H - 150, 'portrait').setScale(0.62).setAlpha(0.95);
        this.add.text(W / 2, H - 18, 'Flechas / W-S para elegir · ENTER o clic para confirmar', UMBRAL.UI.text(13, C.dim)).setOrigin(0.5);
        this.add.text(W - 10, H - 18, 'v1.0', UMBRAL.UI.text(12, C.dim)).setOrigin(1, 0.5);
        this.info = this.add.text(W / 2, 176, '', UMBRAL.UI.text(15, C.yellow, { align: 'center', wordWrap: { width: 600 } })).setOrigin(0.5);

        UMBRAL.Audio.playMusic('m_track');
        this.showMain();
    }

    clearMenu() { if (this.menu) this.menu.destroy(); this.menu = null; this.info.setText(''); if (this.notice) { this.notice.destroy(); this.notice = null; } }

    showMain() {
        this.clearMenu();
        this.menu = UMBRAL.UI.menu(this, UMBRAL.CONFIG.WIDTH / 2, 218, [
            { label: 'INICIAR', primary: true, onSelect: () => this.onStart() },
            { label: 'LABORATORIO DE PRUEBAS', onSelect: () => UMBRAL.UI.fadeTo(this, 'Game', { level: 'lab' }) },
            { label: 'ARCHIVO (HISTORIA)', onSelect: () => this.showArchive() },
            { label: 'OPCIONES', onSelect: () => { this.scene.launch('Options', { from: 'Menu' }); this.scene.pause(); } },
            { label: 'SALIR', onSelect: () => this.onExit() }
        ], { width: 340, height: 44, gap: 10 });
    }

    onStart() {
        const p = UMBRAL.Save.getProgress();
        if (!UMBRAL.Save.hasProgress()) return this.newGame();
        this.clearMenu();
        const cur = Math.min(p.current, 5);
        this.info.setText(p.finished ? '¡Historia completada! Puedes rejugar cualquier sector.' :
            'Partida guardada: sector ' + cur + ' (' + UMBRAL.LEVELS[cur - 1].name + ') · Nivel de personaje ' + p.stats.level);
        this.menu = UMBRAL.UI.menu(this, UMBRAL.CONFIG.WIDTH / 2, 218, [
            { label: 'CONTINUAR · SECTOR ' + cur, primary: true, onSelect: () => this.startLevel(cur) },
            { label: 'SELECCIONAR NIVEL', onSelect: () => this.showLevelSelect() },
            { label: 'NUEVA PARTIDA', onSelect: () => this.confirmNew() },
            { label: 'VOLVER', onSelect: () => this.showMain() }
        ], { width: 340, height: 44, gap: 10 });
    }

    confirmNew() {
        this.clearMenu();
        this.info.setText('¿Empezar de nuevo? Se borrará el progreso guardado (niveles, experiencia y monedas).');
        this.menu = UMBRAL.UI.menu(this, UMBRAL.CONFIG.WIDTH / 2, 230, [
            { label: 'SÍ, NUEVA PARTIDA', primary: true, onSelect: () => this.newGame() },
            { label: 'CANCELAR', onSelect: () => this.onStart() }
        ], { width: 340 });
    }

    newGame() {
        UMBRAL.Save.resetProgress();
        UMBRAL.Save.saveProgress(UMBRAL.Save.newProgress());
        UMBRAL.UI.fadeTo(this, 'Story', { seq: 'intro', next: { scene: 'Game', data: { level: 1 } } });
    }

    /**
     * Inicia un nivel mostrando antes su secuencia narrativa (se puede saltar con ESC o el botón
     * "SALTAR"). Así, al volver a entrar en un nivel, siempre se presenta su contexto.
     */
    startLevel(id) {
        const seq = UMBRAL.LEVELS[id - 1].story;
        if (seq) UMBRAL.UI.fadeTo(this, 'Story', { seq, next: { scene: 'Game', data: { level: id } } });
        else UMBRAL.UI.fadeTo(this, 'Game', { level: id });
    }

    showLevelSelect() {
        this.clearMenu();
        const p = UMBRAL.Save.getProgress();
        this.info.setText('Los sectores se desbloquean al completar el anterior.');
        const items = UMBRAL.LEVELS.map(L => ({
            label: (L.id <= p.unlocked ? '' : '[BLOQUEADO] ') + L.id + '. ' + L.name + (p.completed.indexOf(L.id) !== -1 ? '  ✔' : ''),
            disabled: L.id > p.unlocked,
            onSelect: () => this.startLevel(L.id)
        }));
        items.push({ label: 'VOLVER', onSelect: () => this.onStart() });
        this.menu = UMBRAL.UI.menu(this, UMBRAL.CONFIG.WIDTH / 2, 206, items, { width: 400, height: 38, gap: 8 });
    }

    /** Archivo: permite volver a leer las secuencias narrativas ya vistas. */
    showArchive() {
        this.clearMenu();
        const seen = UMBRAL.Save.getProgress().storySeen;
        this.info.setText('Vuelve a leer las secuencias narrativas que ya has descubierto.');
        const items = UMBRAL.STORY_ORDER.map(id => {
            const ok = seen.indexOf(id) !== -1;
            return {
                label: ok ? UMBRAL.STORY[id].title : '[BLOQUEADO] Secuencia no descubierta', disabled: !ok,
                onSelect: () => UMBRAL.UI.fadeTo(this, 'Story', { seq: id, next: { scene: 'Menu' } })
            };
        });
        items.push({ label: 'VOLVER', onSelect: () => this.showMain() });
        this.menu = UMBRAL.UI.menu(this, UMBRAL.CONFIG.WIDTH / 2, 206, items, { width: 500, height: 36, gap: 8 });
    }

    /** Salir: los navegadores solo permiten cerrar pestañas abiertas por script. */
    onExit() {
        try { window.close(); } catch (e) { /* ignorado */ }
        this.time.delayedCall(250, () => {
            if (this.notice) this.notice.destroy();
            const W = UMBRAL.CONFIG.WIDTH;
            this.notice = this.add.text(W / 2, 506, 'Tu navegador no permite que el juego cierre la pestaña.\nPuedes cerrarla manualmente (Ctrl+W / Cmd+W). ¡Gracias por jugar!',
                UMBRAL.UI.text(15, UMBRAL.CONFIG.COLORS.yellow, { align: 'center' })).setOrigin(0.5).setBackgroundColor('#0a0d24ee').setPadding(12, 8, 12, 8);
            this.time.delayedCall(5000, () => { if (this.notice) { this.notice.destroy(); this.notice = null; } });
        });
    }
};
