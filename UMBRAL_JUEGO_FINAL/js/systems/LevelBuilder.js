/**
 * LevelBuilder.js — Convierte la lista de operaciones de un nivel (levels.js) en una cuadrícula
 * de caracteres y un mapa de propiedades por celda. GameScene recorre esa cuadrícula para crear
 * el tilemap (terreno) y las entidades (enemigos, objetos, amenazas...).
 */
UMBRAL.LevelBuilder = {
    ROWS: 17,
    SOLID: '#',

    build(level) {
        const R = this.ROWS, C = level.width;
        const grid = [];
        for (let r = 0; r < R; r++) grid.push(new Array(C).fill(' '));
        const props = {};
        const set = (c, r, ch) => { if (c >= 0 && c < C && r >= 0 && r < R) grid[r][c] = ch; };
        const fill = (c0, r0, c1, r1, ch) => {
            for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) set(c, r, ch);
        };
        level.ops.forEach(op => {
            const [k] = op;
            switch (k) {
                case 'floor': fill(op[1], op[3] === undefined ? 14 : op[3], op[2], R - 1, '#'); break;
                case 'block': fill(op[1], op[2], op[3], op[4], '#'); break;
                case 'ceil': fill(op[1], 0, op[2], op[3], '#'); break;
                case 'wall': fill(op[1], op[2], op[1], op[3], '#'); break;
                case 'plat': fill(op[1], op[2], op[1] + op[3] - 1, op[2], '-'); break;
                case 'ice': for (let c = op[1]; c <= op[2]; c++) if (grid[14][c] === '#') set(c, 14, 'I'); break;
                case 'put': set(op[2], op[3], op[1]); if (op[4]) props[op[2] + ',' + op[3]] = op[4]; break;
                case 'row': {
                    const step = op[5] || 1;
                    for (let i = 0; i < op[4]; i++) set(op[2] + i * step, op[3], op[1]);
                    break;
                }
                default: console.warn('Operación de nivel desconocida', k);
            }
        });
        return { grid, props, rows: R, cols: C };
    },

    /** ¿La celda es terreno macizo (bloque o hielo)? Se usa para medir rayos y columnas. */
    isSolid(grid, c, r) {
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return r >= grid.length;
        const ch = grid[r][c];
        return ch === '#' || ch === 'I';
    }
};
