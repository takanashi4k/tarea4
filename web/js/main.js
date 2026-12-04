/**
 * main.js — Controladores interactivos del sitio web de UMBRAL.
 * Script clásico sin dependencias externas; compatible con servidor HTTP y protocolo file://.
 */
(function (app) {
    'use strict';

    document.documentElement.classList.add('js-ready');

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GAME_URL = '../UMBRAL_JUEGO_FINAL/index.html';

    /* ----------------------------------------------------------------------
       Utilidades DOM seguras
       ---------------------------------------------------------------------- */
    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    /* ----------------------------------------------------------------------
       1. Navegación móvil, barra de progreso y ScrollSpy
       ---------------------------------------------------------------------- */
    function initNavigation() {
        const navToggle = $('#nav-toggle');
        const mainNav = $('#main-nav');
        const progressBar = $('#scroll-progress-bar');
        const navLinks = $$('.nav-link', mainNav);

        if (navToggle && mainNav) {
            navToggle.addEventListener('click', () => {
                const isOpen = mainNav.classList.toggle('is-open');
                navToggle.setAttribute('aria-expanded', String(isOpen));
            });

            navLinks.forEach((link) => {
                link.addEventListener('click', () => {
                    mainNav.classList.remove('is-open');
                    navToggle.setAttribute('aria-expanded', 'false');
                });
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
                    mainNav.classList.remove('is-open');
                    navToggle.setAttribute('aria-expanded', 'false');
                    navToggle.focus();
                }
            });
        }

        // Progreso de lectura
        const updateProgress = () => {
            if (!progressBar) return;
            const doc = document.documentElement;
            const scrollable = doc.scrollHeight - window.innerHeight;
            const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
            progressBar.style.width = `${pct.toFixed(2)}%`;
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();

        // ScrollSpy para marcar enlace activo según la sección visible
        const sectionIds = navLinks.map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('#'));
        const sections = sectionIds.map((id) => $(id)).filter(Boolean);

        if ('IntersectionObserver' in window && sections.length) {
            const spy = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const targetHref = `#${entry.target.id}`;
                    navLinks.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === targetHref);
                    });
                });
            }, { rootMargin: '-35% 0px -55% 0px' });

            sections.forEach((sec) => spy.observe(sec));
        }
    }

    /* ----------------------------------------------------------------------
       2. Modo de Alto Contraste accesible (persistente en LocalStorage)
       ---------------------------------------------------------------------- */
    function initContrastToggle() {
        const btn = $('#contrast-toggle');
        if (!btn) return;
        const STORAGE_KEY = 'umbral_web_high_contrast';

        const applyState = (enabled) => {
            document.body.classList.toggle('high-contrast', enabled);
            btn.setAttribute('aria-pressed', String(enabled));
            try { localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0'); } catch (_) {}
        };

        try {
            if (localStorage.getItem(STORAGE_KEY) === '1') applyState(true);
        } catch (_) {}

        btn.addEventListener('click', () => {
            applyState(!document.body.classList.contains('high-contrast'));
        });
    }

    /* ----------------------------------------------------------------------
       3. Hero: Fondo de señal en Canvas, rotación de citas y sprite ECO
       ---------------------------------------------------------------------- */
    function initHeroCanvas() {
        const canvas = $('#signal-canvas');
        if (!canvas || prefersReducedMotion) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0;
        let height = 0;
        const particles = [];
        const COUNT = 38;

        const resize = () => {
            const rect = canvas.parentElement.getBoundingClientRect();
            width = canvas.width = Math.max(300, Math.floor(rect.width));
            height = canvas.height = Math.max(300, Math.floor(rect.height));
        };
        resize();
        window.addEventListener('resize', resize, { passive: true });

        for (let i = 0; i < COUNT; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 2 + 1.2,
                color: i % 3 === 0 ? 'rgba(255, 63, 210, 0.55)' : 'rgba(63, 244, 255, 0.55)'
            });
        }

        function tick() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dist = Math.hypot(p.x - q.x, p.y - q.y);
                    if (dist < 130) {
                        ctx.strokeStyle = `rgba(63, 244, 255, ${(1 - dist / 130) * 0.16})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            }
            window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
    }

    function initSignalFeed() {
        const speakerEl = $('#signal-speaker');
        const quoteEl = $('#signal-quote');
        if (!speakerEl || !quoteEl || !app.SIGNALS.length) return;

        let idx = 0;
        if (prefersReducedMotion) return;

        window.setInterval(() => {
            idx = (idx + 1) % app.SIGNALS.length;
            speakerEl.textContent = app.SIGNALS[idx].speaker;
            quoteEl.textContent = app.SIGNALS[idx].text;
        }, 6200);
    }

    /* Animador de sprite pixel art usando player.png (96x80 escalado 1.75x = 168x140 por cuadro) */
    let currentEcoAnim = 'run';
    let ecoFrameTimer = null;

    function setEcoAnimation(mode) {
        const stage = $('#hero-eco-sprite');
        if (!stage) return;

        const anims = {
            idle: { frames: [0, 1], ms: 340 },
            run: { frames: [4, 5, 6, 7, 8], ms: 100 },
            emp: { frames: [29, 30], ms: 190 }
        };
        const chosen = anims[mode] || anims.run;
        currentEcoAnim = mode;

        $$('[data-eco-anim]').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.ecoAnim === mode);
        });

        if (ecoFrameTimer) window.clearInterval(ecoFrameTimer);

        let step = 0;
        const draw = () => {
            const frame = chosen.frames[step % chosen.frames.length];
            stage.style.backgroundPosition = `-${frame * 168}px 0px`;
            step++;
        };
        draw();

        if (!prefersReducedMotion) {
            ecoFrameTimer = window.setInterval(draw, chosen.ms);
        }
    }

    function initEcoSprite() {
        setEcoAnimation('run');
        $$('[data-eco-anim]').forEach((btn) => {
            btn.addEventListener('click', () => setEcoAnimation(btn.dataset.ecoAnim));
        });
    }

    /* ----------------------------------------------------------------------
       4. Visor interactivo del juego (Demo embebida bajo demanda)
       ---------------------------------------------------------------------- */
    function initGameLauncher() {
        const poster = $('#arcade-poster');
        const frame = $('#game-frame');
        const viewport = $('#arcade-viewport');
        const btnLoad = $('#btn-load-game');
        const btnPoster = $('#btn-poster-launch');
        const btnFull = $('#btn-fullscreen-game');
        const btnUnload = $('#btn-unload-game');
        const statusLed = $('#demo-led');
        const statusText = $('#demo-status-text');
        const heroPlayBtn = $('#hero-play-btn');

        if (!frame || !poster) return;

        function launchGame() {
            poster.hidden = true;
            frame.hidden = false;
            if (!frame.getAttribute('src')) {
                frame.setAttribute('src', GAME_URL);
            }
            if (btnFull) btnFull.disabled = false;
            if (btnUnload) btnUnload.hidden = false;
            if (btnLoad) btnLoad.textContent = '↻ Reiniciar Demo';
            if (statusLed) statusLed.classList.add('is-live');
            if (statusText) statusText.textContent = 'UMBRAL ejecutándose en el navegador (Phaser 3.90.0)';

            frame.addEventListener('load', () => {
                try { frame.focus(); } catch (_) {}
            }, { once: true });
        }

        function unloadGame() {
            frame.removeAttribute('src');
            frame.hidden = true;
            poster.hidden = false;
            if (btnFull) btnFull.disabled = true;
            if (btnUnload) btnUnload.hidden = true;
            if (btnLoad) btnLoad.textContent = '▶ Iniciar Juego';
            if (statusLed) statusLed.classList.remove('is-live');
            if (statusText) statusText.textContent = 'Visor en espera — Haz clic para cargar el motor Phaser 3.90.0';
        }

        if (btnPoster) btnPoster.addEventListener('click', launchGame);
        if (btnLoad) {
            btnLoad.addEventListener('click', () => {
                if (frame.hidden) launchGame();
                else frame.setAttribute('src', GAME_URL);
            });
        }
        if (btnUnload) btnUnload.addEventListener('click', unloadGame);

        if (btnFull && viewport) {
            btnFull.addEventListener('click', () => {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                } else if (viewport.requestFullscreen) {
                    viewport.requestFullscreen().catch(() => {});
                }
            });
        }

        if (heroPlayBtn) {
            heroPlayBtn.addEventListener('click', () => {
                window.setTimeout(launchGame, 420);
            });
        }
        $$('[data-launch-scroll]').forEach((cta) => {
            cta.addEventListener('click', () => {
                window.setTimeout(launchGame, 420);
            });
        });
    }

    /* ----------------------------------------------------------------------
       5. Sistema genérico de pestañas accesibles (ARIA tablist)
       ---------------------------------------------------------------------- */
    function initTabs() {
        $$('[data-tabs]').forEach((wrapper) => {
            const tabs = $$('.tab-btn', wrapper);
            const panels = $$('.tab-panel', wrapper);

            tabs.forEach((tab, index) => {
                tab.addEventListener('click', () => {
                    const targetId = tab.getAttribute('aria-controls');
                    tabs.forEach((t) => {
                        const active = t === tab;
                        t.classList.toggle('active', active);
                        t.setAttribute('aria-selected', String(active));
                    });
                    panels.forEach((p) => {
                        const match = p.id === targetId;
                        p.classList.toggle('active', match);
                        p.hidden = !match;
                    });
                });

                tab.addEventListener('keydown', (e) => {
                    let next = null;
                    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
                    if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
                    if (next !== null) {
                        e.preventDefault();
                        tabs[next].focus();
                        tabs[next].click();
                    }
                });
            });
        });
    }

    /* ----------------------------------------------------------------------
       6. Renderizado de MDA, Mecánicas, Bestiario y Amenazas
       ---------------------------------------------------------------------- */
    function renderGameDetails() {
        const mdaBox = $('#mda-container');
        if (mdaBox) {
            app.MDA.forEach((row) => {
                const rowEl = el('div', 'mda-row');
                const c1 = el('div', 'mda-cell');
                c1.append(el('span', '', 'Mecánicas (Mechanics)'), el('p', '', row.mechanics));
                const c2 = el('div', 'mda-cell is-dynamics');
                c2.append(el('span', '', 'Dinámicas (Dynamics)'), el('p', '', row.dynamics));
                const c3 = el('div', 'mda-cell is-aesthetics');
                c3.append(el('span', '', 'Estéticas (Aesthetics)'), el('p', '', row.aesthetics));
                rowEl.append(c1, c2, c3);
                mdaBox.appendChild(rowEl);
            });
        }

        const mechBox = $('#mechanics-container');
        if (mechBox) {
            app.MECHANICS.forEach((item) => {
                const card = el('article', 'feature-card');
                const head = el('div', 'feature-head');
                const sbox = el('div', 'sprite-box');
                const img = el('img', 'pixel-art');
                img.src = item.sprite;
                img.alt = item.title;
                sbox.appendChild(img);

                const titles = el('div');
                titles.append(el('h4', '', item.title), el('small', '', item.tag));
                head.append(sbox, titles);
                card.append(head, el('p', '', item.desc));
                mechBox.appendChild(card);
            });
        }

        const bestiaryBox = $('#bestiary-container');
        if (bestiaryBox) {
            app.BESTIARY.forEach((enemy) => {
                const card = el('article', `enemy-card${enemy.isBoss ? ' is-boss' : ''}`);
                const top = el('div', 'enemy-top');
                const swrap = el('div', 'enemy-sprite-wrap');
                const img = el('img', 'pixel-art');
                img.src = enemy.sprite;
                img.alt = `Sprite de ${enemy.name}`;
                swrap.appendChild(img);

                const meta = el('div');
                meta.append(el('h4', '', enemy.name), el('div', 'enemy-stats', enemy.stats));
                top.append(swrap, meta);

                const tactic = el('div', 'enemy-tactic');
                tactic.append(el('strong', '', 'Contraestrategia: '), document.createTextNode(enemy.tactic));

                card.append(top, el('p', '', enemy.behavior), tactic);
                bestiaryBox.appendChild(card);
            });
        }

        const hazardsBox = $('#hazards-container');
        if (hazardsBox) {
            app.HAZARDS.forEach((hz) => {
                const card = el('article', 'hazard-card');
                if (hz.sprite) {
                    const img = el('img', 'pixel-art');
                    img.src = hz.sprite;
                    img.alt = hz.name;
                    card.appendChild(img);
                } else {
                    const badge = el('div', 'sprite-box');
                    badge.style.width = '38px';
                    badge.style.height = '38px';
                    badge.style.borderColor = hz.color;
                    const tag = el('span', 'mono', hz.badge);
                    tag.style.fontSize = '0.58rem';
                    tag.style.fontWeight = '700';
                    tag.style.color = hz.color;
                    badge.appendChild(tag);
                    card.appendChild(badge);
                }
                const info = el('div');
                info.append(el('h4', '', hz.name), el('p', '', hz.desc));
                card.appendChild(info);
                hazardsBox.appendChild(card);
            });
        }
    }

    /* ----------------------------------------------------------------------
       7. Explorador Interactivo de los 5 Sectores + Laboratorio
       ---------------------------------------------------------------------- */
    function initSectorExplorer() {
        const tabsBox = $('#sector-tabs');
        const explorer = $('#sector-explorer');
        if (!tabsBox || !explorer || !app.SECTORS.length) return;

        const bgEl = $('#sector-bg');
        const badgeEl = $('#sector-badge');
        const nameEl = $('#sector-name');
        const subEl = $('#sector-subtitle');
        const ctxEl = $('#sector-context');
        const objEl = $('#sector-objective');
        const learnEl = $('#sector-learning');
        const elemsEl = $('#sector-elements');
        const diffEl = $('#sector-difficulty');
        const capImgEl = $('#sector-capture-img');
        const capCapEl = $('#sector-capture-caption');
        const thumbBtn = $('#sector-thumb-btn');

        let activeSector = app.SECTORS[0];

        function selectSector(sector) {
            activeSector = sector;
            explorer.style.setProperty('--sector-accent', sector.accent);

            $$('.sector-tab', tabsBox).forEach((b) => {
                const isAct = b.dataset.sectorId === String(sector.id);
                b.classList.toggle('active', isAct);
                b.setAttribute('aria-selected', String(isAct));
            });

            bgEl.src = sector.bg;
            badgeEl.textContent = sector.badge;
            nameEl.textContent = sector.name;
            subEl.textContent = sector.subtitle;
            ctxEl.textContent = sector.context;
            objEl.textContent = sector.objective;
            learnEl.textContent = sector.learning;

            elemsEl.innerHTML = '';
            sector.elements.forEach((txt) => elemsEl.appendChild(el('li', '', txt)));

            diffEl.innerHTML = '';
            const metrics = [
                ['Vida Enemigos', sector.difficulty.hp],
                ['Velocidad', sector.difficulty.speed],
                ['Cadencia Disparo', sector.difficulty.fire],
                ['Daño de Contacto', sector.difficulty.contact]
            ];
            metrics.forEach(([label, val]) => {
                const row = el('div', 'diff-row');
                const top = el('div', 'diff-row-top');
                top.append(el('span', '', label), el('span', '', `×${val.toFixed(2)}`));
                const track = el('div', 'diff-track');
                const fill = el('span', 'diff-fill');
                fill.style.width = `${Math.min(100, Math.round((val / 1.6) * 100))}%`;
                track.appendChild(fill);
                row.append(top, track);
                diffEl.appendChild(row);
            });

            capImgEl.src = sector.capture;
            capImgEl.alt = `Captura del sector ${sector.name}`;
            capCapEl.textContent = sector.captureCaption;
        }

        app.SECTORS.forEach((sec) => {
            const btn = el('button', 'sector-tab');
            btn.type = 'button';
            btn.role = 'tab';
            btn.dataset.sectorId = String(sec.id);
            btn.append(el('span', '', sec.badge), el('strong', '', sec.short));
            btn.addEventListener('click', () => selectSector(sec));
            tabsBox.appendChild(btn);
        });

        if (thumbBtn) {
            thumbBtn.addEventListener('click', () => {
                const idx = app.GALLERY.findIndex((g) => g.src === activeSector.capture);
                if (idx >= 0) openLightbox(idx);
            });
        }

        selectSector(app.SECTORS[0]);
    }

    /* ----------------------------------------------------------------------
       8. Controles Interactivos, Prueba de Teclado y Demo Visual de Onda EMP
       ---------------------------------------------------------------------- */
    function initControls() {
        const grid = $('#keys-grid');
        const kbdEl = $('#key-detail-kbd');
        const actEl = $('#key-detail-action');
        const altEl = $('#key-detail-alt');
        const descEl = $('#key-detail-desc');
        const empWave = $('#emp-wave');
        const btnEmp = $('#btn-trigger-emp');
        const btnLive = $('#btn-live-keys');
        if (!grid) return;

        let liveMode = false;

        function triggerEmpVisual() {
            if (!empWave) return;
            empWave.classList.remove('pulse');
            void empWave.offsetWidth; // Reinicia animación CSS
            empWave.classList.add('pulse');
            setEcoAnimation('emp');
        }

        function selectControl(ctrl) {
            $$('.key-btn', grid).forEach((b) => b.classList.toggle('active', b.dataset.ctrlId === ctrl.id));
            kbdEl.textContent = ctrl.key;
            actEl.textContent = ctrl.action;
            altEl.textContent = ctrl.alt;
            descEl.textContent = ctrl.desc;
            if (ctrl.triggersEmp) triggerEmpVisual();
        }

        app.CONTROLS.forEach((ctrl) => {
            const btn = el('button', 'key-btn');
            btn.type = 'button';
            btn.dataset.ctrlId = ctrl.id;
            btn.append(el('span', 'key-cap', ctrl.key), el('span', 'key-label', ctrl.action));
            btn.addEventListener('click', () => selectControl(ctrl));
            grid.appendChild(btn);
        });

        if (btnEmp) {
            btnEmp.addEventListener('click', () => {
                const empCtrl = app.CONTROLS.find((c) => c.id === 'emp');
                if (empCtrl) selectControl(empCtrl);
                triggerEmpVisual();
            });
        }

        if (btnLive) {
            btnLive.addEventListener('click', () => {
                liveMode = !liveMode;
                btnLive.setAttribute('aria-pressed', String(liveMode));
                btnLive.textContent = liveMode ? 'Probar con mi teclado: ACTIVO' : 'Probar con mi teclado: DESACTIVADO';
                btnLive.classList.toggle('btn-primary', liveMode);
                btnLive.classList.toggle('btn-outline', !liveMode);
            });
        }

        document.addEventListener('keydown', (e) => {
            if (!liveMode) return;
            const k = e.key.toLowerCase();
            const found = app.CONTROLS.find((c) => c.matchKeys.includes(k));
            if (found) {
                if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
                selectControl(found);
            }
        });

        const defaultCtrl = app.CONTROLS.find((c) => c.id === 'emp') || app.CONTROLS[0];
        selectControl(defaultCtrl);
    }

    /* ----------------------------------------------------------------------
       9. Galería Filtrable + Modal Lightbox Accesible
       ---------------------------------------------------------------------- */
    let currentLightboxIndex = 0;

    function openLightbox(index) {
        const lb = $('#lightbox');
        if (!lb || !app.GALLERY[index]) return;
        currentLightboxIndex = index;
        updateLightbox();
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        const closeBtn = $('#lb-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
        const lb = $('#lightbox');
        if (!lb) return;
        lb.hidden = true;
        document.body.style.overflow = '';
    }

    function updateLightbox() {
        const item = app.GALLERY[currentLightboxIndex];
        if (!item) return;
        $('#lb-counter').textContent = `${currentLightboxIndex + 1} / ${app.GALLERY.length}`;
        $('#lb-title').textContent = item.title;
        const img = $('#lb-img');
        img.src = item.src;
        img.alt = item.alt;
        $('#lb-caption').textContent = item.caption;
    }

    function initGallery() {
        const grid = $('#gallery-grid');
        const filters = $('#gallery-filters');
        if (!grid) return;

        function renderCards(filter) {
            grid.innerHTML = '';
            app.GALLERY.forEach((item, realIndex) => {
                if (filter !== 'all' && item.category !== filter) return;
                const card = el('article', 'gallery-item');
                const btn = el('button', 'gallery-trigger');
                btn.type = 'button';
                btn.setAttribute('aria-label', `Ampliar: ${item.title}`);
                const img = el('img');
                img.src = item.src;
                img.alt = item.alt;
                img.loading = 'lazy';
                btn.appendChild(img);
                btn.addEventListener('click', () => openLightbox(realIndex));

                const meta = el('div', 'gallery-meta');
                meta.append(
                    el('span', 'gallery-cat', item.catLabel),
                    el('h3', '', item.title),
                    el('p', '', item.caption)
                );
                card.append(btn, meta);
                grid.appendChild(card);
            });
        }

        if (filters) {
            $$('.filter-chip', filters).forEach((chip) => {
                chip.addEventListener('click', () => {
                    $$('.filter-chip', filters).forEach((c) => c.classList.toggle('active', c === chip));
                    renderCards(chip.dataset.filter);
                });
            });
        }

        renderCards('all');

        // Eventos Lightbox
        const lb = $('#lightbox');
        if (!lb) return;
        $$('[data-lb-close]', lb).forEach((elClose) => elClose.addEventListener('click', closeLightbox));
        $('#lb-close').addEventListener('click', closeLightbox);
        $('#lb-prev').addEventListener('click', () => {
            currentLightboxIndex = (currentLightboxIndex - 1 + app.GALLERY.length) % app.GALLERY.length;
            updateLightbox();
        });
        $('#lb-next').addEventListener('click', () => {
            currentLightboxIndex = (currentLightboxIndex + 1) % app.GALLERY.length;
            updateLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (lb.hidden) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') {
                currentLightboxIndex = (currentLightboxIndex - 1 + app.GALLERY.length) % app.GALLERY.length;
                updateLightbox();
            }
            if (e.key === 'ArrowRight') {
                currentLightboxIndex = (currentLightboxIndex + 1) % app.GALLERY.length;
                updateLightbox();
            }
        });
    }

    /* ----------------------------------------------------------------------
       10. Proceso de Desarrollo: Mapa Mental UX/UI, Evolución, Celeste y Arch
       ---------------------------------------------------------------------- */
    function initProcess() {
        // Mapa Mental Gráfico UX/UI (generado en js/mindmap.js)
        if (typeof app.initVisualMindmap === 'function') {
            app.initVisualMindmap();
        }

        // Evolución
        const evoBody = $('#evolution-table-body');
        if (evoBody) {
            app.EVOLUTION.forEach((row) => {
                const tr = el('tr');
                tr.append(el('td', '', row.before), el('td', '', row.after), el('td', '', row.impact));
                evoBody.appendChild(tr);
            });
        }

        const timeline = $('#version-timeline');
        if (timeline) {
            app.TIMELINE.forEach((item) => {
                const li = el('li');
                li.append(el('strong', '', item.version), el('p', '', item.text));
                timeline.appendChild(li);
            });
        }

        // Referente Celeste y Protocolo
        const celBody = $('#celeste-table-body');
        if (celBody) {
            app.CELESTE.forEach((row) => {
                const tr = el('tr');
                tr.append(el('td', '', row.problem), el('td', '', row.celeste), el('td', '', row.lesson));
                celBody.appendChild(tr);
            });
        }

        const protList = $('#protocol-list');
        if (protList) {
            app.PROTOCOL.forEach((p) => {
                const li = el('li');
                li.append(el('strong', '', p.title), document.createTextNode(p.text));
                protList.appendChild(li);
            });
        }

        // Arquitectura
        const archBox = $('#arch-container');
        if (archBox) {
            app.ARCHITECTURE.forEach((item) => {
                const card = el('article', 'arch-card');
                card.append(el('code', '', item.path), el('h4', '', item.title), el('p', '', item.desc));
                archBox.appendChild(card);
            });
        }
    }

    /* ----------------------------------------------------------------------
       11. Equipo, Créditos, Lista QA y Referencias APA
       ---------------------------------------------------------------------- */
    function initTeamAndResources() {
        const teamGrid = $('#team-grid');
        if (teamGrid) {
            app.TEAM.forEach((member, idx) => {
                const card = el('article', 'team-card');
                const head = el('div', 'team-head');
                const avatar = el('div', 'avatar-hex', member.initials);
                avatar.setAttribute('aria-hidden', 'true');
                const info = el('div');
                info.append(el('h3', '', member.name), el('span', '', member.program));
                head.append(avatar, info);

                const role = el('p', 'team-role', member.role);
                const panelId = `reflection-${idx}`;
                const panel = el('div', 'reflection-panel', member.reflection);
                panel.id = panelId;
                panel.hidden = true;

                const toggle = el('button', 'btn btn-outline btn-sm reflection-toggle', 'Leer reflexión individual');
                toggle.type = 'button';
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-controls', panelId);
                toggle.addEventListener('click', () => {
                    const open = panel.hidden;
                    panel.hidden = !open;
                    toggle.setAttribute('aria-expanded', String(open));
                    toggle.textContent = open ? 'Ocultar reflexión' : 'Leer reflexión individual';
                });

                card.append(head, role, toggle, panel);
                teamGrid.appendChild(card);
            });
        }

        const credBody = $('#credits-table-body');
        if (credBody) {
            app.CREDITS.forEach((c) => {
                const tr = el('tr');
                tr.append(el('td', '', c.resource), el('td', '', c.author), el('td', '', c.license), el('td', '', c.use));
                credBody.appendChild(tr);
            });
        }

        const qaBox = $('#qa-checklist');
        if (qaBox) {
            const QA_KEY = 'umbral_web_qa_v1';
            let saved = {};
            try { saved = JSON.parse(localStorage.getItem(QA_KEY) || '{}'); } catch (_) {}

            app.QA_ITEMS.forEach((item) => {
                const li = el('li', 'qa-item');
                const label = el('label');
                const input = el('input');
                input.type = 'checkbox';
                input.checked = !!saved[item.id];
                input.addEventListener('change', () => {
                    saved[item.id] = input.checked;
                    try { localStorage.setItem(QA_KEY, JSON.stringify(saved)); } catch (_) {}
                });
                label.append(input, el('span', '', item.text));
                li.appendChild(label);
                qaBox.appendChild(li);
            });
        }

        const apaList = $('#apa-list');
        if (apaList) {
            app.APA_REFS.forEach((ref) => apaList.appendChild(el('li', '', ref)));
        }
    }

    /* ----------------------------------------------------------------------
       13. Revelado progresivo al hacer scroll
       ---------------------------------------------------------------------- */
    function initScrollReveal() {
        const items = $$('.reveal');
        if (!items.length) return;

        if (!('IntersectionObserver' in window) || prefersReducedMotion) {
            items.forEach((i) => i.classList.add('is-visible'));
            return;
        }

        const obs = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        items.forEach((i) => obs.observe(i));
    }

    /* ----------------------------------------------------------------------
       Inicialización general
       ---------------------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', () => {
        initNavigation();
        initContrastToggle();
        initHeroCanvas();
        initSignalFeed();
        initEcoSprite();
        initGameLauncher();
        initTabs();
        renderGameDetails();
        initSectorExplorer();
        initControls();
        initGallery();
        initProcess();
        initTeamAndResources();
        initScrollReveal();
    });
})(window.UMBRAL_WEB);
