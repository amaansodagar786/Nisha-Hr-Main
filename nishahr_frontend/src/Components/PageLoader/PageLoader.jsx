import React, { useEffect, useState } from "react";
import "./PageLoader.scss";
import logo from "../../assets/logo/logo.png";

/* ------------------------------------------------------------------ */
/* SETTINGS                                                            */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = "nisha_loader_last_shown";
const GAP_MS = 30 * 30 * 1000; /* show again only after 30 Min */

const REDUCED =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PLAY_MS = REDUCED ? 700 : 2200; /* how long the intro plays */
const EXIT_MS = REDUCED ? 450 : 1100; /* how long the split-open takes */

/* ------------------------------------------------------------------ */
/* Decide ONCE per page load (outside React, so StrictMode's double    */
/* effect run in dev can never make it skip itself).                   */
/*   - never shown before, or last shown over 1 hour ago -> show       */
/*   - shown less than 1 hour ago -> skip                              */
/*   - ?loader=1 in the URL -> always show (for testing)               */
/*   - storage blocked -> skip, so nobody gets stuck                   */
/* ------------------------------------------------------------------ */
const decideShow = () => {
    if (typeof window === "undefined") return false;
    try {
        const force = new URLSearchParams(window.location.search).get("loader") === "1";
        const now = Date.now();
        const last = Number(window.localStorage.getItem(STORAGE_KEY));
        const expired = !last || last > now || now - last > GAP_MS;

        if (force || expired) {
            window.localStorage.setItem(STORAGE_KEY, String(now));
            return true;
        }
        return false;
    } catch (e) {
        return false;
    }
};

const SHOW_LOADER = decideShow();

/* ------------------------------------------------------------------ */
/* The artwork. It is drawn twice (top half + bottom half) so the      */
/* screen can split in two through the middle of the logo.             */
/* ------------------------------------------------------------------ */
const Stage = () => (
    <div className="pl__stage">
        <span className="pl__glow" />

        <svg className="pl__ecg" viewBox="0 0 1000 200" aria-hidden="true">
            <path
                pathLength="1"
                d="M0 100 H150 L165 100 L178 88 L192 100 H215 L228 108 L248 52 L270 146 L286 100 H320 L336 94 L350 100 H650 L664 100 L678 88 L692 100 H715 L728 108 L748 52 L770 146 L786 100 H820 L836 94 L850 100 H1000"
            />
        </svg>

        <span className="pl__ring" />
        <span className="pl__ring pl__ring--2" />

        <div className="pl__plate">
            <img className="pl__logo" src={logo} alt="" draggable="false" />
        </div>

        <div className="pl__info">
            <p className="pl__tagline">Right People. Right Opportunity. Right Growth.</p>
            <span className="pl__bar">
                <i />
            </span>
        </div>
    </div>
);

/* ------------------------------------------------------------------ */
const PageLoader = () => {
    const [phase, setPhase] = useState(SHOW_LOADER ? "play" : "done"); /* play -> exit -> done */
    const [ready, setReady] = useState(false);
    const active = phase !== "done";

    /* wait for the logo + fonts, so the intro never starts with a missing logo (max 1.5s) */
    useEffect(() => {
        if (!SHOW_LOADER) return undefined;
        let alive = true;

        const logoReady = new Promise((res) => {
            const img = new Image();
            img.onload = res;
            img.onerror = res;
            img.src = logo;
        });
        const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
        const cap = new Promise((res) => setTimeout(res, 1500));

        Promise.race([Promise.all([logoReady, fontsReady]), cap]).then(() => alive && setReady(true));

        return () => {
            alive = false;
        };
    }, []);

    /* lock page scroll (and pause Lenis) while the loader is on screen */
    useEffect(() => {
        if (!active) return undefined;

        const html = document.documentElement;
        const prev = html.style.overflow;
        html.style.overflow = "hidden";

        const stopLenis = () => window.lenis && window.lenis.stop();
        stopLenis();
        const raf = requestAnimationFrame(stopLenis); /* Lenis may be created just after this runs */
        const t = setTimeout(stopLenis, 120);

        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(t);
            html.style.overflow = prev;
            if (window.lenis) window.lenis.start();
        };
    }, [active]);

    /* timeline: play -> split open -> remove */
    useEffect(() => {
        if (!ready) return undefined;

        const t1 = setTimeout(() => setPhase("exit"), PLAY_MS);
        const t2 = setTimeout(() => {
            setPhase("done");
            window.dispatchEvent(new Event("loader:done"));
        }, PLAY_MS + EXIT_MS);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [ready]);

    if (phase === "done") return null;

    return (
        <div
            className={`pl ${ready ? "is-play" : ""} ${phase === "exit" ? "is-exit" : ""}`}
            data-lenis-prevent
            aria-hidden="true"
        >
            <div className="pl__half pl__half--top">
                <Stage />
            </div>
            <div className="pl__half pl__half--bottom">
                <Stage />
            </div>
            <span className="pl__cut" />
        </div>
    );
};

export default PageLoader;