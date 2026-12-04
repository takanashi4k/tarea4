/**
 * SaveSystem.js — Persistencia con LocalStorage.
 *
 * Guarda dos bloques independientes:
 *  - settings: volúmenes y asignación de teclas.
 *  - progress: niveles desbloqueados, estadísticas del personaje (nivel, XP, vida máxima, daño,
 *    velocidad), monedas acumuladas, pociones e historias ya vistas.
 *
 * Si LocalStorage no está disponible (modo privado estricto, por ejemplo) el juego sigue
 * funcionando con los datos en memoria: simplemente no se conservarán al cerrar la pestaña.
 */
UMBRAL.Save = (function () {
    const KEY_SETTINGS = 'umbral_settings_v1';
    const KEY_PROGRESS = 'umbral_progress_v1';
    let memory = {};

    function read(key) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return memory[key] || null;
        }
    }
    function write(key, value) {
        memory[key] = value;
        try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ }
    }

    /** Estado inicial de una partida nueva. */
    function newProgress() {
        return {
            unlocked: 1,          // nivel más alto desbloqueado (1..5)
            current: 1,           // nivel en el que continuar
            completed: [],        // niveles terminados
            finished: false,      // la historia se completó
            stats: { level: 1, xp: 0, maxHp: UMBRAL.CONFIG.PLAYER.baseHp, damage: UMBRAL.CONFIG.PLAYER.baseDamage, speedMul: 1 },
            coins: 0,
            potions: 1,
            storySeen: []         // identificadores de secuencias narrativas ya vistas (Archivo)
        };
    }

    return {
        getSettings() {
            const s = read(KEY_SETTINGS) || {};
            return {
                music: typeof s.music === 'number' ? s.music : 0.5,
                sfx: typeof s.sfx === 'number' ? s.sfx : 0.7,
                keys: Object.assign({}, UMBRAL.CONFIG.DEFAULT_KEYS, s.keys || {})
            };
        },
        saveSettings(s) { write(KEY_SETTINGS, s); },

        hasProgress() { return !!read(KEY_PROGRESS); },
        getProgress() {
            const p = read(KEY_PROGRESS);
            if (!p) return newProgress();
            // Se completan campos que no existieran en guardados antiguos.
            return Object.assign(newProgress(), p, { stats: Object.assign(newProgress().stats, p.stats || {}) });
        },
        saveProgress(p) { write(KEY_PROGRESS, p); },
        resetProgress() {
            memory[KEY_PROGRESS] = null;
            try { window.localStorage.removeItem(KEY_PROGRESS); } catch (e) { /* ignorar */ }
        },
        newProgress,

        /** Marca una secuencia narrativa como vista para que aparezca en el Archivo. */
        markStorySeen(id) {
            const p = this.getProgress();
            if (p.storySeen.indexOf(id) === -1) { p.storySeen.push(id); this.saveProgress(p); }
        }
    };
})();
