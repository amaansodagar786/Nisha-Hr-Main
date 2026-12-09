"use client";

/**
 * Fracture Hero (JSX + SCSS)
 * A hero whose backdrop is one poster cut into tiles. The tiles fly in from
 * scattered 3D space and lock together in a centre-out ripple, then scroll
 * drives them back apart and off screen.
 *
 * MIT License. Troy Lorents / AutomateFlows.
 * Dependencies: React. Styles live in fracture-hero.scss.
 */

import * as React from "react";
import "./FractureHero.scss";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rand = (seed) => {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};
const span = (seed, amount) => (rand(seed) * 2 - 1) * amount;

/** cubic-bezier(0.42, 0, 0.3, 1): quick start, long glide into place. */
function easeLand(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const x1 = 0.42, y1 = 0, x2 = 0.3, y2 = 1;
    let u = t;
    for (let i = 0; i < 6; i++) {
        const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
        const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
        if (Math.abs(dx) < 1e-5) break;
        u = clamp(u - x / dx);
    }
    return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

function buildTiles(rows, cols) {
    const tiles = [];
    const mr = (rows - 1) / 2;
    const mc = (cols - 1) / 2;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const s = r * 31 + c * 17 + 1;
            const dy = r - mr;
            const dx = c - mc;
            const centre = Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01;
            const angle = (centre ? rand(s + 9) * Math.PI * 2 : Math.atan2(dy, dx)) + span(s + 10, 0.8);
            const dist = 0.72 + rand(s + 11) * 0.3;
            tiles.push({
                r, c,
                ring: Math.abs(dy) + Math.abs(dx),
                sx: span(s + 1, 0.36), sy: span(s + 2, 0.36), sz: -210 + rand(s + 3) * 700,
                srx: span(s + 4, 180), sry: span(s + 5, 180), srz: span(s + 6, 180),
                ex: Math.cos(angle) * dist, ey: Math.sin(angle) * dist, ez: 80 + rand(s + 12) * 260,
                erx: span(s + 13, 150), ery: span(s + 14, 150), erz: span(s + 15, 150),
            });
        }
    }
    return tiles;
}

export function FractureHero({
    brand = "AUTOMATEFLOWS",
    brandHref = "#",
    nav = [],
    eyebrow = "Introducing",
    title = "From chaos to form",
    subtitle,
    primaryAction,
    secondaryAction,
    image,
    accent = "var(--color-primary, #3b6cff)",
    rows = 5,
    cols = 5,
    spread = 1,
    rippleDelay = 0.13,
    tileDuration = 1.15,
    scrollLength = 220,
    replayLabel = "Replay",
    scrollHint = "Scroll to scatter",
    fontFamily,
    className,
}) {
    const R = Math.round(clamp(rows, 2, 10));
    const C = Math.round(clamp(cols, 2, 10));
    const tiles = React.useMemo(() => buildTiles(R, C), [R, C]);

    const rootRef = React.useRef(null);
    const stageRef = React.useRef(null);
    const gridRef = React.useRef(null);
    const uiRef = React.useRef(null);
    const tileRefs = React.useRef([]);
    const shadeRefs = React.useRef([]);
    const [run, setRun] = React.useState(0);
    const [reduced, setReduced] = React.useState(false);

    const live = React.useRef({ spread, rippleDelay, tileDuration });
    live.current = { spread, rippleDelay, tileDuration };

    React.useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const sync = () => setReduced(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, []);

    const scatterOn = !reduced && scrollLength > 100;

    React.useEffect(() => {
        const root = rootRef.current;
        const stage = stageRef.current;
        const grid = gridRef.current;
        const ui = uiRef.current;
        if (!root || !stage || !grid || !ui) return;

        let raf = 0;
        let visible = true;
        let smooth = -1;
        const start = performance.now();
        const maxRing = tiles.reduce((m, t) => Math.max(m, t.ring), 0);

        const io = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible && !raf) raf = requestAnimationFrame(frame);
        });
        io.observe(root);

        function frame(now) {
            raf = 0;
            const { spread: sp, rippleDelay: rd, tileDuration: td } = live.current;
            const dur = Math.max(0.2, td);
            const t = (now - start) / 1000;
            const W = stage.clientWidth;
            const H = stage.clientHeight;

            const rect = root.getBoundingClientRect();
            const travel = rect.height - H;
            const target = scatterOn && travel > 1 ? clamp(-rect.top / travel) : 0;
            smooth = smooth < 0 ? target : smooth + (target - smooth) * 0.14;
            if (Math.abs(target - smooth) < 0.0004) smooth = target;
            const p = smooth;

            const far = Math.hypot(W, H);
            for (let i = 0; i < tiles.length; i++) {
                const el = tileRefs.current[i];
                if (!el) continue;
                const tile = tiles[i];
                const delay = tile.ring * rd;
                const lin = reduced ? 1 : clamp((t - delay) / dur);
                const tin = easeLand(lin);
                const rest = 1 - tin;

                // Small damped rock as the tile clicks into its slot.
                const since = t - delay - dur * 0.82;
                const rock = reduced || since < 0 ? 0 : 2.5 * Math.exp(-since * 5.5) * Math.sin(since * 17);

                // Scroll scatter: centre leaves first, accelerating outward.
                const lead = maxRing ? (tile.ring / maxRing) * 0.2 : 0;
                const eLin = clamp((p - 0.14 - lead) / 0.5);
                const e = eLin * eLin * eLin;

                const x = tile.sx * W * sp * rest + tile.ex * far * e;
                const y = tile.sy * H * sp * rest + tile.ey * far * e;
                const z = tile.sz * sp * rest + tile.ez * e;
                const rx = tile.srx * rest + tile.erx * e + rock;
                const ry = tile.sry * rest + tile.ery * e;
                const rz = tile.srz * rest + tile.erz * e;

                el.style.opacity = String(Math.min(1, lin * 2.5));
                el.style.transform =
                    `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;

                const shade = shadeRefs.current[i];
                if (shade) {
                    const tilt = Math.abs(Math.sin((rx * Math.PI) / 180)) + Math.abs(Math.sin((ry * Math.PI) / 180));
                    shade.style.opacity = (Math.min(1, tilt) * 0.42).toFixed(3);
                }
            }

            grid.style.transform = `scale(${(1 + 0.03 * clamp(p / 0.14)).toFixed(4)})`;

            const landed = maxRing * rd + dur;
            const cIn = reduced ? 1 : clamp((t - landed * 0.62) / 0.7);
            const cOut = clamp(p / 0.13);
            const show = cIn * cIn * (3 - 2 * cIn);
            ui.style.opacity = (show * (1 - cOut)).toFixed(3);
            ui.style.transform = `translate3d(0,${((1 - show) * 18 - cOut * 44).toFixed(1)}px,0)`;
            ui.style.visibility = cOut >= 1 ? "hidden" : "visible";

            const settling = t < landed + 1.6 || Math.abs(target - smooth) > 0;
            if (visible && settling) raf = requestAnimationFrame(frame);
        }

        const kick = () => {
            if (!raf && visible) raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
        window.addEventListener("scroll", kick, { passive: true });
        window.addEventListener("resize", kick);
        return () => {
            cancelAnimationFrame(raf);
            io.disconnect();
            window.removeEventListener("scroll", kick);
            window.removeEventListener("resize", kick);
        };
    }, [tiles, run, reduced, scatterOn]);

    const poster = [
        `radial-gradient(125% 150% at 62% 168%, color-mix(in oklab, var(--fxh-accent) 26%, transparent) 0%, color-mix(in oklab, var(--fxh-accent) 12%, transparent) 55%, color-mix(in oklab, var(--fxh-accent) 34%, transparent) 63.4%, color-mix(in oklab, var(--fxh-accent) 62%, var(--fxh-fg)) 64.5%, color-mix(in oklab, var(--fxh-accent) 30%, transparent) 65.6%, color-mix(in oklab, var(--fxh-accent) 10%, transparent) 72%, transparent 88%)`,
        `radial-gradient(70% 70% at 12% 0%, color-mix(in oklab, var(--fxh-fg) 9%, transparent), transparent 70%)`,
        image
            ? `linear-gradient(color-mix(in srgb, var(--fxh-bg) 62%, transparent), color-mix(in srgb, var(--fxh-bg) 62%, transparent))`
            : `linear-gradient(165deg, color-mix(in oklab, var(--fxh-accent) 20%, var(--fxh-bg)), color-mix(in oklab, var(--fxh-accent) 5%, var(--fxh-bg)) 70%)`,
        ...(image ? [`url("${image}")`] : []),
    ].join(",");

    const style = {
        "--fxh-accent": accent,
        ...(fontFamily ? { "--fxh-font": fontFamily } : {}),
        height: scatterOn ? `${Math.max(100, scrollLength)}vh` : undefined,
    };

    return (
        <section ref={rootRef} className={`fxh${className ? ` ${className}` : ""}`} style={style}>
            <div ref={stageRef} className="fxh-stage">
                <div ref={gridRef} className="fxh-grid" aria-hidden="true">
                    {tiles.map((tile, i) => (
                        <div
                            key={`${R}x${C}-${i}`}
                            ref={(el) => { tileRefs.current[i] = el; }}
                            className="fxh-tile"
                            style={{
                                left: `${(tile.c / C) * 100}%`,
                                top: `${(tile.r / R) * 100}%`,
                                width: `calc(${100 / C}% + .6px)`,
                                height: `calc(${100 / R}% + .6px)`,
                            }}
                        >
                            <div
                                className="fxh-art"
                                style={{
                                    width: `${C * 100}%`,
                                    height: `${R * 100}%`,
                                    left: `${-tile.c * 100}%`,
                                    top: `${-tile.r * 100}%`,
                                    backgroundImage: poster,
                                }}
                            />
                            <div className="fxh-seam" />
                            <div ref={(el) => { shadeRefs.current[i] = el; }} className="fxh-shade" />
                        </div>
                    ))}
                </div>

                <div ref={uiRef} className="fxh-ui" style={{ opacity: 0 }}>
                    <header className="fxh-head">
                        <a className="fxh-brand" href={brandHref}>{brand}</a>
                        {nav.length > 0 && (
                            <nav aria-label="Primary">
                                <ul className="fxh-nav">
                                    {nav.map((item) => (
                                        <li key={item.label}><a href={item.href}>{item.label}</a></li>
                                    ))}
                                </ul>
                            </nav>
                        )}
                    </header>

                    <div className="fxh-body">
                        {eyebrow && <p className="fxh-eyebrow">{eyebrow}</p>}
                        <h1 className="fxh-title">{title}</h1>
                        {subtitle && <p className="fxh-sub">{subtitle}</p>}
                        {(primaryAction || secondaryAction) && (
                            <div className="fxh-actions">
                                {primaryAction && <a className="fxh-btn fxh-btn-pri" href={primaryAction.href}>{primaryAction.label}</a>}
                                {secondaryAction && <a className="fxh-btn fxh-btn-sec" href={secondaryAction.href}>{secondaryAction.label}</a>}
                            </div>
                        )}
                    </div>

                    <div className="fxh-foot">
                        <span>{scatterOn ? scrollHint : ""}</span>
                        {replayLabel && !reduced && (
                            <button type="button" className="fxh-replay" onClick={() => setRun((n) => n + 1)}>
                                {replayLabel}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default FractureHero;