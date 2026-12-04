/**
 * Progression.js — Sistema de experiencia y subida de nivel del personaje.
 *
 * Cada subida de nivel restaura la salud y otorga una mejora en rotación:
 *   nivel par    → +20 de salud máxima
 *   nivel impar  → +1 de daño de ataque
 *   cada 3 nivel → +8 % de velocidad (se suma a la anterior)
 * Las estadísticas se guardan al completar cada nivel. En el Laboratorio se trabaja sobre una
 * copia para no alterar la progresión de la historia.
 */
UMBRAL.Progression = {
    xpToNext(level) { return UMBRAL.CONFIG.XP_BASE * level; },

    /**
     * Añade experiencia a `stats` y devuelve la lista de mejoras obtenidas (puede haber varias
     * subidas seguidas si se gana mucha XP de golpe).
     */
    addXp(stats, amount) {
        const gains = [];
        stats.xp += amount;
        while (stats.xp >= this.xpToNext(stats.level)) {
            stats.xp -= this.xpToNext(stats.level);
            stats.level += 1;
            const g = { level: stats.level, parts: [] };
            if (stats.level % 2 === 0) { stats.maxHp += 20; g.parts.push({ icon: 'up_health', text: '+20 SALUD MÁX.' }); }
            else { stats.damage += 1; g.parts.push({ icon: 'up_damage', text: '+1 DAÑO' }); }
            if (stats.level % 3 === 0) {
                stats.speedMul = Math.round((stats.speedMul + 0.08) * 100) / 100;
                g.parts.push({ icon: 'up_speed', text: '+8% VELOCIDAD' });
            }
            gains.push(g);
        }
        return gains;
    }
};
