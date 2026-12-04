/**
 * mindmap.js — Mapa Mental Gráfico UX/UI en SVG vectorial autocontenido
 * con interacción por ramas y exportación directa a .svg y .pdf.
 *
 * Basado en los fundamentos del curso Introducción teórica al Diseño UX/UI
 * (Fierro & Cañas) y la bibliografía de la Tarea 4 (UNAD 213030).
 */
window.UMBRAL_WEB = window.UMBRAL_WEB || {};

(function (app) {
    'use strict';

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const W = 1600;
    const H = 1080;
    const CX = 800;
    const CY = 535;

    /* ----------------------------------------------------------------------
       Datos curados de las 7 ramas del Mapa Mental Gráfico (diseño radial)
       ---------------------------------------------------------------------- */
    const BRANCHES = [
        {
            id: 'ux-planos',
            code: '01 · GARRETT / SAZA',
            shortAuthor: 'Garrett (2011) · Saza (2019)',
            titleLines: ['Experiencia de', 'Usuario (UX)'],
            color: '#3ff4ff',
            side: 'left',
            mainX: 492,
            mainY: 198,
            icon: 'layers',
            subnodes: [
                { y: 126, title: '5 Planos de Garrett', desc: 'Estrategia, alcance, estructura y piel' },
                { y: 198, title: 'De Runner a 5 Sectores', desc: 'Objetivos claros y cierre narrativo' },
                { y: 270, title: 'Propósito Centrado en ECO', desc: 'Demo directa + historia integrada' }
            ],
            webNote: 'Arquitectura organizada en 10 bloques progresivos desde el Hero hasta los créditos académicos, priorizando probar el juego y entender la propuesta en segundos.',
            gameNote: 'Transformación del prototipo runner_2d en una campaña de cinco sectores con introducción, terminales de lore, progresión y desenlace.'
        },
        {
            id: 'usabilidad-nav',
            code: '02 · KRUG / FIERRO',
            shortAuthor: 'Krug (2014) · Fierro & Cañas',
            titleLines: ['Usabilidad y', 'Navegación'],
            color: '#3dff9a',
            side: 'left',
            mainX: 492,
            mainY: 420,
            icon: 'compass',
            subnodes: [
                { y: 348, title: 'No Me Hagas Pensar', desc: 'Rutas evidentes y cero ambigüedad' },
                { y: 420, title: 'Menú Persistente Web', desc: 'ScrollSpy activo + barra de progreso' },
                { y: 492, title: 'Flujo Dual en Juego', desc: 'Teclado y ratón con foco marcado' }
            ],
            webNote: 'Cabecera fija con enlaces escaneables, indicador automático de sección activa, botón de salto accesible y acceso inmediato al visor jugable.',
            gameNote: 'Menú principal claro (Iniciar, Laboratorio, Archivo, Opciones) con cursores "▶ ◀" y navegación homogénea en todas las escenas.'
        },
        {
            id: 'jerarquia-ui',
            code: '03 · GRANT / LI ET AL.',
            shortAuthor: 'Grant (2022) · Li et al. (2021)',
            titleLines: ['Jerarquía Visual', 'e Interfaz (UI)'],
            color: '#ff3fd2',
            side: 'left',
            mainX: 492,
            mainY: 642,
            icon: 'eye',
            subnodes: [
                { y: 570, title: 'Punto Focal del Hero', desc: 'Logotipo UMBRAL + CTA principal' },
                { y: 642, title: 'HUD Dividido por Zonas', desc: 'Salud, objetivo y EMP sin obstruir' },
                { y: 714, title: 'Contraste Funcional', desc: 'Enemigos y peligros bien recortados' }
            ],
            webNote: 'Escala tipográfica marcada (Orbitron + Inter), tarjetas con jerarquía de lectura rápida y acentos cian/magenta únicamente en acciones clave.',
            gameNote: 'HUD superior organizado en tres módulos periféricos (estado, objetivo central y recursos/EMP) manteniendo libre el centro de acción.'
        },
        {
            id: 'interaccion-feedback',
            code: '04 · NORMAN',
            shortAuthor: 'Norman & Euchner (2023)',
            titleLines: ['Interacción y', 'Retroalimentación'],
            color: '#ffe14d',
            side: 'left',
            mainX: 492,
            mainY: 864,
            icon: 'pulse',
            subnodes: [
                { y: 792, title: 'Respuesta Multimodal', desc: 'Sonido, partículas, destello y HUD' },
                { y: 864, title: 'Estados Web Activos', desc: 'Hover, focus, onda EMP y copia' },
                { y: 936, title: 'Recuperación de Errores', desc: 'Puntos de control y Señal Perdida' }
            ],
            webNote: 'Cada componente responde al instante: simulador visual de onda EMP, cambio de paleta por sector, lightbox con teclado y confirmación al copiar.',
            gameNote: 'Avisos visuales previos en enemigos (destello naranja del guardia), onda EMP, audio OGG/MP3 y reintento sin congelamiento tras la derrota.'
        },
        {
            id: 'simplicidad',
            code: '05 · SULLIVAN / FULLERTON',
            shortAuthor: 'Sullivan (2000) · Fullerton (2018)',
            titleLines: ['Simplicidad y', 'Carga Cognitiva'],
            color: '#ff8a4d',
            side: 'right',
            mainX: 1108,
            mainY: 230,
            icon: 'diamond',
            subnodes: [
                { y: 152, title: 'Práctica de Simplicidad', desc: 'Una acción dominante por sección' },
                { y: 230, title: 'Tutorial Sin Pausa (v1.3)', desc: 'Un concepto cada ≥12 baldosas' },
                { y: 308, title: 'Contenido Modularizado', desc: 'Pestañas MDA y selector de niveles' }
            ],
            webNote: 'Agrupación de información densa (MDA, bestiario, bitácora y arquitectura) mediante pestañas y selectores interactivos que evitan muros de texto.',
            gameNote: 'Nivel 1 con ventanas no intrusivas que resaltan objeto + HUD simultáneamente, complementado con el Laboratorio opcional de 38 estaciones.'
        },
        {
            id: 'accesibilidad',
            code: '06 · GRANT / HEURÍSTICA',
            shortAuthor: 'Grant (2022) · Evaluación UNAD',
            titleLines: ['Accesibilidad', 'Inclusiva (AA)'],
            color: '#b46bff',
            side: 'right',
            mainX: 1108,
            mainY: 535,
            icon: 'shield',
            subnodes: [
                { y: 457, title: 'Contraste WCAG AA / AAA', desc: 'Modo Alto Contraste en cabecera' },
                { y: 535, title: 'Teclado y Remapeo Libre', desc: 'Foco visible + 8 teclas editables' },
                { y: 613, title: 'Doble Codificación', desc: 'Barras + cifras, alt y audio dual' }
            ],
            webNote: 'Botón persistente de Alto Contraste, enlace "Saltar al contenido", atributos alt en las 9 capturas, soporte completo por teclado y reduce-motion.',
            gameNote: 'Teclas alternativas fijas (flechas/W/K/P), remapeo sin conflictos en Opciones, volúmenes independientes y salud mostrada en barra y número.'
        },
        {
            id: 'responsivo-consistencia',
            code: '07 · THORNSBY / DÍAZ',
            shortAuthor: 'Thornsby (2016) · Díaz & Amadeo',
            titleLines: ['Responsivo y', 'Consistencia'],
            color: '#4da6ff',
            side: 'right',
            mainX: 1108,
            mainY: 840,
            icon: 'devices',
            subnodes: [
                { y: 762, title: 'Adaptativo desde 360 px', desc: 'CSS Grid fluido y visores 16:9' },
                { y: 840, title: 'Sistema Cromático Único', desc: 'Paleta de config.js unificada' },
                { y: 918, title: 'Validación Multi-Entorno', desc: 'Chrome, Edge, Firefox y móvil' }
            ],
            webNote: 'Rejillas fluidas con puntos de quiebre probados desde 360 px hasta pantallas amplias, manteniendo proporciones 16:9 en la demo y galería.',
            gameNote: 'Escalado automático del lienzo Phaser 960×540 preservando nitidez pixel art y compatibilidad tanto en servidor HTTP como en file://.'
        }
    ];

    /* ----------------------------------------------------------------------
       Helpers para crear nodos SVG limpios
       ---------------------------------------------------------------------- */
    function svgEl(tag, attrs, text) {
        const node = document.createElementNS(SVG_NS, tag);
        if (attrs) {
            Object.keys(attrs).forEach((k) => {
                if (attrs[k] !== undefined && attrs[k] !== null) {
                    node.setAttribute(k, String(attrs[k]));
                }
            });
        }
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function createIconPaths(iconName, color) {
        const g = svgEl('g', {
            fill: 'none',
            stroke: color,
            'stroke-width': '2.1',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round'
        });

        switch (iconName) {
            case 'layers':
                g.append(
                    svgEl('polygon', { points: '0,-10 11,-4 0,2 -11,-4' }),
                    svgEl('polyline', { points: '-11,2 0,8 11,2' }),
                    svgEl('polyline', { points: '-11,7 0,13 11,7' })
                );
                break;
            case 'compass':
                g.append(
                    svgEl('circle', { cx: 0, cy: 0, r: 11 }),
                    svgEl('polygon', { points: '4,-4 1,3 -4,4 -1,-3', fill: color, stroke: 'none' })
                );
                break;
            case 'eye':
                g.append(
                    svgEl('path', { d: 'M-12,0 C-7,-8 7,-8 12,0 C7,8 -7,8 -12,0 Z' }),
                    svgEl('circle', { cx: 0, cy: 0, r: 3.5, fill: color, stroke: 'none' })
                );
                break;
            case 'pulse':
                g.append(
                    svgEl('circle', { cx: 0, cy: 0, r: 3, fill: color, stroke: 'none' }),
                    svgEl('circle', { cx: 0, cy: 0, r: 7.5, 'stroke-opacity': '0.8' }),
                    svgEl('circle', { cx: 0, cy: 0, r: 12, 'stroke-dasharray': '4 3', 'stroke-opacity': '0.55' })
                );
                break;
            case 'diamond':
                g.append(
                    svgEl('polygon', { points: '0,-11 11,0 0,11 -11,0' }),
                    svgEl('circle', { cx: 0, cy: 0, r: 2.5, fill: color, stroke: 'none' })
                );
                break;
            case 'shield':
                g.append(
                    svgEl('path', { d: 'M0,-11 L10,-6 L10,1 C10,7 5,10 0,12 C-5,10 -10,7 -10,1 L-10,-6 Z' }),
                    svgEl('polyline', { points: '-4,0 -1,3 5,-3' })
                );
                break;
            case 'devices':
                g.append(
                    svgEl('rect', { x: -11, y: -8, width: 15, height: 11, rx: 2 }),
                    svgEl('line', { x1: -7, y1: 6, x2: -1, y2: 6 }),
                    svgEl('rect', { x: 4, y: -2, width: 7, height: 12, rx: 1.5, fill: '#060814' })
                );
                break;
        }
        return g;
    }

    /**
     * Construye una rama orgánica afilada (tapered Bézier) desde el anillo central
     * hasta el borde interior del nodo principal.
     */
    function buildOrganicBranchPath(x0, y0, x1, y1, side) {
        const dir = side === 'left' ? -1 : 1;
        const c1x = x0 + dir * 75;
        const c1y = y0 + (y1 - y0) * 0.12;
        const c2x = x1 - dir * 72;
        const c2y = y1;

        const wStart = 7;
        const wEnd = 2;

        return [
            `M ${x0} ${y0 - wStart}`,
            `C ${c1x} ${c1y - wStart * 0.6}, ${c2x} ${c2y - wEnd}, ${x1} ${y1 - wEnd}`,
            `L ${x1} ${y1 + wEnd}`,
            `C ${c2x} ${c2y + wEnd}, ${c1x} ${c1y + wStart * 0.6}, ${x0} ${y0 + wStart}`,
            'Z'
        ].join(' ');
    }

    function buildCenterSpinePath(x0, y0, x1, y1, side) {
        const dir = side === 'left' ? -1 : 1;
        const c1x = x0 + dir * 75;
        const c1y = y0 + (y1 - y0) * 0.12;
        const c2x = x1 - dir * 72;
        const c2y = y1;
        return `M ${x0} ${y0} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x1} ${y1}`;
    }

    function buildSubBranchPath(x0, y0, x1, y1, side) {
        const midX = (x0 + x1) / 2;
        return `M ${x0} ${y0} C ${midX} ${y0}, ${midX} ${y1}, ${x1} ${y1}`;
    }

    /* ----------------------------------------------------------------------
       Construcción completa del SVG editorial 1600×1080 autocontenido
       ---------------------------------------------------------------------- */
    function buildMindmapSVG() {
        const svg = svgEl('svg', {
            id: 'uxui-mindmap-svg',
            xmlns: SVG_NS,
            viewBox: `0 0 ${W} ${H}`,
            width: W,
            height: H,
            role: 'img',
            'aria-labelledby': 'mm-svg-title mm-svg-desc'
        });

        svg.append(
            svgEl('title', { id: 'mm-svg-title' }, 'Mapa Mental Gráfico de Diseño UX/UI aplicado a UMBRAL'),
            svgEl('desc', { id: 'mm-svg-desc' }, 'Diagrama radial de siete ramas principales sobre experiencia de usuario, usabilidad, jerarquía visual, interacción, simplicidad, accesibilidad y diseño responsivo.')
        );

        // Estilos internos para garantizar exportación SVG 100 % autocontenida
        const styleNode = svgEl('style', {}, `
            .mm-font-display { font-family: "Orbitron", "Segoe UI", "Trebuchet MS", Arial, sans-serif; }
            .mm-font-sans { font-family: "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif; }
            .mm-font-mono { font-family: "JetBrains Mono", Consolas, "Courier New", monospace; }
            .mm-branch-group { cursor: pointer; transition: opacity 180ms ease; }
            .mm-branch-group.is-dimmed { opacity: 0.3; }
            .mm-branch-group:focus { outline: none; }
            .mm-branch-group:focus-visible .mm-main-box { stroke-width: 3; }
        `);
        svg.appendChild(styleNode);

        // Definiciones: gradientes, patrón de retícula y resplandores
        const defs = svgEl('defs');

        const bgGrad = svgEl('radialGradient', { id: 'mm-bg-grad', cx: '50%', cy: '50%', r: '70%' });
        bgGrad.append(
            svgEl('stop', { offset: '0%', 'stop-color': '#10163b' }),
            svgEl('stop', { offset: '55%', 'stop-color': '#090c22' }),
            svgEl('stop', { offset: '100%', 'stop-color': '#050712' })
        );

        const coreGrad = svgEl('linearGradient', { id: 'mm-core-grad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
        coreGrad.append(
            svgEl('stop', { offset: '0%', 'stop-color': '#3ff4ff' }),
            svgEl('stop', { offset: '55%', 'stop-color': '#7a6bff' }),
            svgEl('stop', { offset: '100%', 'stop-color': '#ff3fd2' })
        );

        const gridPat = svgEl('pattern', { id: 'mm-grid', width: 40, height: 40, patternUnits: 'userSpaceOnUse' });
        gridPat.append(
            svgEl('path', { d: 'M 40 0 L 0 0 0 40', fill: 'none', stroke: '#19224d', 'stroke-width': '0.8', 'stroke-opacity': '0.55' }),
            svgEl('circle', { cx: 0, cy: 0, r: 1, fill: '#3ff4ff', 'fill-opacity': '0.2' })
        );

        const softGlow = svgEl('filter', { id: 'mm-glow', x: '-25%', y: '-25%', width: '150%', height: '150%' });
        softGlow.append(
            svgEl('feGaussianBlur', { stdDeviation: '5', result: 'blur' }),
            svgEl('feMerge')
        );
        softGlow.lastChild.append(
            svgEl('feMergeNode', { in: 'blur' }),
            svgEl('feMergeNode', { in: 'SourceGraphic' })
        );

        defs.append(bgGrad, coreGrad, gridPat, softGlow);
        svg.appendChild(defs);

        // Capa 1: Fondo, retícula y marco editorial
        const bgLayer = svgEl('g', { id: 'mm-layer-bg' });
        bgLayer.append(
            svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#mm-bg-grad)' }),
            svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#mm-grid)' }),
            // Marco exterior y esquinas tipo visor HUD
            svgEl('rect', { x: 24, y: 20, width: W - 48, height: H - 40, rx: 14, fill: 'none', stroke: '#23306b', 'stroke-width': '1.2' }),
            svgEl('path', { d: 'M 24 62 L 24 20 L 66 20', fill: 'none', stroke: '#3ff4ff', 'stroke-width': '2.5' }),
            svgEl('path', { d: `M ${W - 66} 20 L ${W - 24} 20 L ${W - 24} 62`, fill: 'none', stroke: '#ff3fd2', 'stroke-width': '2.5' }),
            svgEl('path', { d: `M 24 ${H - 62} L 24 ${H - 20} L 66 ${H - 20}`, fill: 'none', stroke: '#ff3fd2', 'stroke-width': '2.5' }),
            svgEl('path', { d: `M ${W - 66} ${H - 20} L ${W - 24} ${H - 20} L ${W - 24} ${H - 62}`, fill: 'none', stroke: '#3ff4ff', 'stroke-width': '2.5' })
        );

        // Anillos orbitales de composición radial
        bgLayer.append(
            svgEl('circle', { cx: CX, cy: CY, r: 300, fill: 'none', stroke: '#3ff4ff', 'stroke-opacity': '0.08', 'stroke-width': '1' }),
            svgEl('circle', { cx: CX, cy: CY, r: 174, fill: 'none', stroke: '#ff3fd2', 'stroke-opacity': '0.22', 'stroke-width': '1.2', 'stroke-dasharray': '5 7' }),
            svgEl('circle', { cx: CX, cy: CY, r: 136, fill: 'none', stroke: '#3ff4ff', 'stroke-opacity': '0.32', 'stroke-width': '1.2' })
        );
        svg.appendChild(bgLayer);

        // Capa 2: Cabecera y pie editorial
        const chromeLayer = svgEl('g', { id: 'mm-layer-chrome' });
        chromeLayer.append(
            svgEl('text', { x: 52, y: 54, class: 'mm-font-mono', 'font-size': '13', 'font-weight': '700', fill: '#3ff4ff', 'letter-spacing': '2' },
                'MAPA MENTAL CONCEPTUAL · FUNDAMENTOS DE DISEÑO UX/UI (TAREA 4)'),
            svgEl('text', { x: W - 52, y: 54, 'text-anchor': 'end', class: 'mm-font-mono', 'font-size': '13', fill: '#b8bdd9', 'letter-spacing': '1.2' },
                'PROYECTO UMBRAL · UNAD · CÓDIGO 213030'),
            svgEl('line', { x1: 52, y1: 72, x2: W - 52, y2: 72, stroke: '#23306b', 'stroke-width': '1' }),
            svgEl('line', { x1: 52, y1: 72, x2: 240, y2: 72, stroke: '#3ff4ff', 'stroke-width': '2.2' }),
            svgEl('line', { x1: W - 240, y1: 72, x2: W - 52, y2: 72, stroke: '#ff3fd2', 'stroke-width': '2.2' }),

            svgEl('line', { x1: 52, y1: 1004, x2: W - 52, y2: 1004, stroke: '#23306b', 'stroke-width': '1' }),
            svgEl('text', { x: 52, y: 1034, class: 'mm-font-mono', 'font-size': '11', fill: '#b8bdd9' },
                'UNAD 2026 · DIEGO FERNANDO AROCA ROMERO · CRISTIAN DAVID CRUZ GONZALES · GREEISY MISHEL GUILLEN SUSUNAGA'),
            svgEl('text', { x: W - 52, y: 1034, 'text-anchor': 'end', class: 'mm-font-mono', 'font-size': '11', fill: '#8e97c4' },
                'REFERENTES: FIERRO & CAÑAS · SAZA · GARRETT · KRUG · GRANT · SULLIVAN · THORNSBY')
        );
        svg.appendChild(chromeLayer);

        // Capa 3: Ramas principales y sub-nodos
        const branchesLayer = svgEl('g', { id: 'mm-layer-branches' });

        BRANCHES.forEach((b) => {
            const group = svgEl('g', {
                class: 'mm-branch-group',
                'data-branch-id': b.id,
                tabindex: '0',
                role: 'button',
                'aria-label': `${b.code}: ${b.titleLines.join(' ')}`
            });

            const mainW = 236;
            const mainH = 78;
            const mainLeft = b.mainX - mainW / 2;
            const mainTop = b.mainY - mainH / 2;
            const mainRight = b.mainX + mainW / 2;

            const isLeft = b.side === 'left';
            const rootAngle = Math.atan2(b.mainY - CY, b.mainX - CX);
            const rootX = Math.round(CX + Math.cos(rootAngle) * 108);
            const rootY = Math.round(CY + Math.sin(rootAngle) * 108);
            const branchEndX = isLeft ? mainRight : mainLeft;

            // Rama orgánica principal desde núcleo -> nodo principal
            group.append(
                svgEl('path', {
                    d: buildOrganicBranchPath(rootX, rootY, branchEndX, b.mainY, b.side),
                    fill: b.color,
                    'fill-opacity': '0.24'
                }),
                svgEl('path', {
                    d: buildCenterSpinePath(rootX, rootY, branchEndX, b.mainY, b.side),
                    fill: 'none',
                    stroke: b.color,
                    'stroke-width': '2.6'
                }),
                svgEl('circle', { cx: rootX, cy: rootY, r: 4.5, fill: b.color })
            );

            // Sub-ramas y tarjetas de sub-nodos
            const subW = 286;
            const subH = 52;
            const subX = isLeft ? 52 : W - 52 - subW;
            const subOriginX = isLeft ? mainLeft : mainRight;
            const subTargetX = isLeft ? subX + subW : subX;

            b.subnodes.forEach((sub) => {
                group.append(
                    svgEl('path', {
                        d: buildSubBranchPath(subOriginX, b.mainY, subTargetX, sub.y, b.side),
                        fill: 'none',
                        stroke: b.color,
                        'stroke-width': '1.8',
                        'stroke-opacity': '0.78'
                    }),
                    svgEl('circle', { cx: subTargetX, cy: sub.y, r: 3.5, fill: b.color })
                );

                // Tarjeta del sub-nodo
                const subTop = sub.y - subH / 2;
                group.append(
                    svgEl('rect', {
                        x: subX,
                        y: subTop,
                        width: subW,
                        height: subH,
                        rx: 8,
                        fill: '#0c112c',
                        stroke: b.color,
                        'stroke-opacity': '0.42',
                        'stroke-width': '1.2'
                    }),
                    svgEl('rect', {
                        x: isLeft ? subX : subX + subW - 4,
                        y: subTop + 6,
                        width: 4,
                        height: subH - 12,
                        rx: 2,
                        fill: b.color
                    }),
                    svgEl('text', {
                        x: subX + 16,
                        y: sub.y - 4,
                        class: 'mm-font-sans',
                        'font-size': '13',
                        'font-weight': '700',
                        fill: '#f4f6ff'
                    }, sub.title),
                    svgEl('text', {
                        x: subX + 16,
                        y: sub.y + 14,
                        class: 'mm-font-sans',
                        'font-size': '11.2',
                        fill: '#b8bdd9'
                    }, sub.desc)
                );
            });

            // Caja del nodo principal
            group.append(
                svgEl('rect', {
                    class: 'mm-main-box',
                    x: mainLeft,
                    y: mainTop,
                    width: mainW,
                    height: mainH,
                    rx: 12,
                    fill: '#0a0f29',
                    stroke: b.color,
                    'stroke-width': '2'
                }),
                svgEl('rect', {
                    x: mainLeft + 4,
                    y: mainTop + 4,
                    width: mainW - 8,
                    height: mainH - 8,
                    rx: 9,
                    fill: b.color,
                    'fill-opacity': '0.07'
                })
            );

            // Medallón de icono vectorial
            const iconCx = mainLeft + 34;
            const iconCy = b.mainY;
            const iconWrap = svgEl('g', { transform: `translate(${iconCx}, ${iconCy})` });
            iconWrap.append(
                svgEl('circle', { cx: 0, cy: 0, r: 21, fill: '#060814', stroke: b.color, 'stroke-width': '1.6' }),
                createIconPaths(b.icon, b.color)
            );
            group.appendChild(iconWrap);

            // Texto del nodo principal
            const textX = mainLeft + 62;
            group.append(
                svgEl('text', {
                    x: textX,
                    y: b.mainY - 17,
                    class: 'mm-font-mono',
                    'font-size': '9.5',
                    'font-weight': '700',
                    fill: b.color,
                    'letter-spacing': '0.35'
                }, b.code),
                svgEl('text', {
                    x: textX,
                    y: b.mainY + 2,
                    class: 'mm-font-display',
                    'font-size': '13.5',
                    'font-weight': '700',
                    fill: '#f4f6ff'
                }, b.titleLines[0]),
                svgEl('text', {
                    x: textX,
                    y: b.mainY + 20,
                    class: 'mm-font-display',
                    'font-size': '13.5',
                    'font-weight': '700',
                    fill: '#f4f6ff'
                }, b.titleLines[1])
            );

            branchesLayer.appendChild(group);
        });

        svg.appendChild(branchesLayer);

        // Capa 4: Núcleo central icónico
        const coreLayer = svgEl('g', { id: 'mm-layer-core', filter: 'url(#mm-glow)' });
        const hexPoints = [];
        for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 3) * i - Math.PI / 6;
            hexPoints.push(`${(CX + Math.cos(ang) * 112).toFixed(1)},${(CY + Math.sin(ang) * 112).toFixed(1)}`);
        }

        coreLayer.append(
            svgEl('polygon', {
                points: hexPoints.join(' '),
                fill: '#080c24',
                stroke: 'url(#mm-core-grad)',
                'stroke-width': '3.5'
            }),
            svgEl('circle', {
                cx: CX,
                cy: CY,
                r: 92,
                fill: '#0a102e',
                stroke: '#3ff4ff',
                'stroke-opacity': '0.35',
                'stroke-width': '1.2'
            }),
            svgEl('text', {
                x: CX,
                y: CY - 34,
                'text-anchor': 'middle',
                class: 'mm-font-mono',
                'font-size': '11.5',
                'font-weight': '700',
                fill: '#3ff4ff',
                'letter-spacing': '2.2'
            }, 'NÚCLEO CONCEPTUAL'),
            svgEl('text', {
                x: CX,
                y: CY - 2,
                'text-anchor': 'middle',
                class: 'mm-font-display',
                'font-size': '26',
                'font-weight': '900',
                fill: '#f4f6ff',
                'letter-spacing': '1.5'
            }, 'DISEÑO'),
            svgEl('text', {
                x: CX,
                y: CY + 28,
                'text-anchor': 'middle',
                class: 'mm-font-display',
                'font-size': '26',
                'font-weight': '900',
                fill: '#ff3fd2',
                'letter-spacing': '1.5'
            }, 'UX / UI'),
            svgEl('line', {
                x1: CX - 56,
                y1: CY + 41,
                x2: CX + 56,
                y2: CY + 41,
                stroke: '#3ff4ff',
                'stroke-opacity': '0.5',
                'stroke-width': '1.2'
            }),
            svgEl('text', {
                x: CX,
                y: CY + 60,
                'text-anchor': 'middle',
                class: 'mm-font-mono',
                'font-size': '11',
                'font-weight': '700',
                fill: '#3dff9a',
                'letter-spacing': '1.4'
            }, 'PROYECTO UMBRAL')
        );
        svg.appendChild(coreLayer);

        return svg;
    }

    /* ----------------------------------------------------------------------
       Exportadores directos a .svg y .pdf (sin dependencias externas)
       ---------------------------------------------------------------------- */
    function serializeCleanSvg(svgNode) {
        const clone = svgNode.cloneNode(true);
        clone.querySelectorAll('.is-dimmed').forEach((n) => n.classList.remove('is-dimmed'));
        clone.setAttribute('xmlns', SVG_NS);
        clone.setAttribute('width', String(W));
        clone.setAttribute('height', String(H));
        const xml = new XMLSerializer().serializeToString(clone);
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
    }

    function triggerDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    function downloadSvg(svgNode) {
        const svgSource = serializeCleanSvg(svgNode);
        const blob = new Blob([svgSource], { type: 'image/svg+xml;charset=utf-8' });
        triggerDownload(blob, 'mapa-mental-ux-ui-umbral.svg');
    }

    /**
     * Empaqueta una imagen JPEG en un documento PDF 1.4 binario válido en página
     * apaisada proporcional (800 × 540 pt) sin depender de librerías externas.
     */
    function buildBinaryPdfFromJpeg(jpegBytes, imgW, imgH) {
        const pageW = 800;
        const pageH = 540;
        const enc = new TextEncoder();
        const chunks = [];
        const offsets = [0];
        let cursor = 0;

        const pushBytes = (bytes) => {
            chunks.push(bytes);
            cursor += bytes.length;
        };
        const pushStr = (str) => pushBytes(enc.encode(str));

        pushStr('%PDF-1.4\n');
        pushBytes(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

        const startObj = (id) => {
            offsets[id] = cursor;
            pushStr(`${id} 0 obj\n`);
        };

        // 1: Catalog
        startObj(1);
        pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

        // 2: Pages
        startObj(2);
        pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

        // 3: Page
        startObj(3);
        pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);

        // 4: Image XObject (DCTDecode)
        startObj(4);
        pushStr(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
        pushBytes(jpegBytes);
        pushStr('\nendstream\nendobj\n');

        // 5: Content stream placing the image full-bleed on page
        const content = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
        startObj(5);
        pushStr(`<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

        // xref
        const xrefStart = cursor;
        pushStr('xref\n0 6\n0000000000 65535 f \n');
        for (let i = 1; i <= 5; i++) {
            pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
        }
        pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

        const total = new Uint8Array(cursor);
        let pos = 0;
        chunks.forEach((c) => {
            total.set(c, pos);
            pos += c.length;
        });
        return total;
    }

    function downloadPdf(svgNode, onDone, onFallback) {
        const svgSource = serializeCleanSvg(svgNode);
        const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgSource);
        const img = new Image();

        img.onload = () => {
            try {
                const scale = 2;
                const cw = W * scale;
                const ch = H * scale;
                const canvas = document.createElement('canvas');
                canvas.width = cw;
                canvas.height = ch;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#060814';
                ctx.fillRect(0, 0, cw, ch);
                ctx.drawImage(img, 0, 0, cw, ch);

                const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.94);
                const b64 = jpegDataUrl.split(',')[1];
                const raw = atob(b64);
                const jpegBytes = new Uint8Array(raw.length);
                for (let i = 0; i < raw.length; i++) {
                    jpegBytes[i] = raw.charCodeAt(i);
                }

                const pdfBytes = buildBinaryPdfFromJpeg(jpegBytes, cw, ch);
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                triggerDownload(blob, 'mapa-mental-ux-ui-umbral.pdf');
                if (onDone) onDone();
            } catch (_) {
                if (onFallback) onFallback();
                else window.print();
            }
        };

        img.onerror = () => {
            if (onFallback) onFallback();
            else window.print();
        };

        img.src = svgDataUrl;
    }

    /* ----------------------------------------------------------------------
       Inicialización en la página web
       ---------------------------------------------------------------------- */
    app.initVisualMindmap = function () {
        const canvasHost = document.getElementById('mindmap-svg-host');
        if (!canvasHost) return;

        const svg = buildMindmapSVG();
        canvasHost.innerHTML = '';
        canvasHost.appendChild(svg);

        const tagEl = document.getElementById('mm-tag');
        const titleEl = document.getElementById('mm-title');
        const authorEl = document.getElementById('mm-author');
        const webEl = document.getElementById('mm-web');
        const gameEl = document.getElementById('mm-game');
        const resetBtn = document.getElementById('btn-mm-reset');
        const statusEl = document.getElementById('mm-export-status');

        let activeBranchId = null;

        function setInspector(branch) {
            if (!tagEl || !titleEl) return;
            tagEl.textContent = branch.code;
            titleEl.textContent = branch.titleLines.join(' ');
            if (authorEl) authorEl.textContent = `Referente teórico: ${branch.shortAuthor}`;
            if (webEl) webEl.textContent = branch.webNote;
            if (gameEl) gameEl.textContent = branch.gameNote;
        }

        function highlightBranch(branchId) {
            activeBranchId = branchId;
            const groups = svg.querySelectorAll('.mm-branch-group');
            groups.forEach((g) => {
                const match = g.getAttribute('data-branch-id') === branchId;
                g.classList.toggle('is-dimmed', Boolean(branchId) && !match);
            });
            if (resetBtn) resetBtn.hidden = !branchId;
        }

        svg.querySelectorAll('.mm-branch-group').forEach((group) => {
            const id = group.getAttribute('data-branch-id');
            const branch = BRANCHES.find((b) => b.id === id);
            if (!branch) return;

            const activate = () => {
                if (activeBranchId === id) {
                    highlightBranch(null);
                } else {
                    highlightBranch(id);
                    setInspector(branch);
                }
            };

            group.addEventListener('click', activate);
            group.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activate();
                }
            });
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                highlightBranch(null);
            });
        }

        setInspector(BRANCHES[0]);

        // Botones de exportación SVG y PDF
        const btnSvg = document.getElementById('btn-download-mm-svg');
        const btnPdf = document.getElementById('btn-download-mm-pdf');
        const btnExpand = document.getElementById('btn-expand-mm');
        const stageWrap = document.getElementById('mindmap-stage-wrap');

        const notify = (msg) => {
            if (!statusEl) return;
            statusEl.textContent = msg;
            window.setTimeout(() => {
                if (statusEl.textContent === msg) statusEl.textContent = '';
            }, 3400);
        };

        if (btnSvg) {
            btnSvg.addEventListener('click', () => {
                downloadSvg(svg);
                notify('Descargado: mapa-mental-ux-ui-umbral.svg');
            });
        }

        if (btnPdf) {
            btnPdf.addEventListener('click', () => {
                notify('Generando PDF vectorial de alta resolución…');
                downloadPdf(
                    svg,
                    () => notify('Descargado: mapa-mental-ux-ui-umbral.pdf'),
                    () => {
                        notify('Abriendo vista de impresión para guardar PDF…');
                        window.print();
                    }
                );
            });
        }

        if (btnExpand && stageWrap) {
            btnExpand.addEventListener('click', () => {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                } else if (stageWrap.requestFullscreen) {
                    stageWrap.requestFullscreen().catch(() => {});
                }
            });
        }
    };
})(window.UMBRAL_WEB);
