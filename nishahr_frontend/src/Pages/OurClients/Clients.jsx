import React, { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "./Clients.scss";

import mayo from "../../assets/clients/mayo.png";
import cleveland from "../../assets/clients/cleveland.png";
import Johns from "../../assets/clients/Johns.png";
import uhn from "../../assets/clients/uhn.png";
import charite from "../../assets/clients/charite.png";
import karolinska from "../../assets/clients/karolinska.png";
import hopital from "../../assets/clients/hopital.png";
import mgh from "../../assets/clients/mgh.png";

/* ------------------------------------------------------------------ */
/* CLIENTS                                                             */
/* ------------------------------------------------------------------ */
const CLIENTS = [
    { name: "Mayo Clinic Rochester", logo: mayo },
    { name: "Cleveland Clinic", logo: cleveland },
    { name: "Toronto General", logo: uhn },
    { name: "The Johns Hopkins Hospital", logo: Johns },
    { name: "Massachusetts General Hospital", logo: mgh },
    { name: "Charité Universitätsmedizin", logo: charite },
    { name: "Karolinska Universitetssjukhuset", logo: karolinska },
    { name: "Hôpital Universitaire Pitié Salpêtrière", logo: hopital },
];

const DELAY = 4000;

const Clients = () => {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const startX = useRef(null);
    const total = CLIENTS.length;

    const move = (step) => setActive((p) => (p + step + total) % total);

    /* auto slide: pauses on hover / focus / touch */
    useEffect(() => {
        if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const t = setTimeout(() => move(1), DELAY);
        return () => clearTimeout(t);
    }, [active, paused]);

    /* shortest circular distance from the centre card */
    const offsetOf = (i) => {
        let o = (i - active + total) % total;
        if (o > total / 2) o -= total;
        return o;
    };

    const onPointerUp = (e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
        if (e.pointerType === "touch") setPaused(false);
    };

    return (
        <section className="cl" id="clients" aria-label="Our clients">
            <div className="cl__head">
                <p className="cl__tagline">Our Clients</p>
                <h2 className="cl__title">
                    Trusted by <em>Healthcare Teams</em>
                </h2>
            </div>

            <div
                className="cl__stage"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                onPointerDown={(e) => {
                    startX.current = e.clientX;
                    setPaused(true);
                }}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                    startX.current = null;
                    setPaused(false);
                }}
            >
                {/* heartbeat line */}
                <svg className="cl__ecg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
                    {["cl__ecgBase", "cl__ecgPulse"].map((c) => (
                        <path
                            key={c}
                            className={c}
                            pathLength="1000"
                            d="M0 60 H150 L168 60 L182 42 L196 60 H230 L244 72 L264 8 L288 108 L304 60 H520 L540 46 L560 60 H900 L914 72 L934 8 L958 108 L974 60 H1200"
                        />
                    ))}
                </svg>

                <ul className="cl__track">
                    {CLIENTS.map((c, i) => {
                        const o = offsetOf(i);
                        return (
                            <li
                                key={c.name}
                                className={`cl__card ${o === 0 ? "is-active" : ""} ${Math.abs(o) > 2 ? "is-hidden" : ""} ${Math.abs(o) === 2 ? "is-far" : ""}`}
                                style={{ "--o": o }}
                                aria-hidden={Math.abs(o) > 2}
                                onClick={() => setActive(i)}
                            >
                                <span className="cl__logo">
                                    <img src={c.logo} alt={`${c.name} logo`} draggable="false" />
                                </span>
                                <span className="cl__name">{c.name}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className="cl__nav">
                <button type="button" className="cl__arrow" onClick={() => move(-1)} aria-label="Previous client">
                    <FaChevronLeft />
                </button>
                <div className="cl__dots">
                    {CLIENTS.map((c, i) => (
                        <button
                            type="button"
                            key={c.name}
                            className={i === active ? "is-on" : ""}
                            onClick={() => setActive(i)}
                            aria-label={`Show ${c.name}`}
                        />
                    ))}
                </div>
                <button type="button" className="cl__arrow" onClick={() => move(1)} aria-label="Next client">
                    <FaChevronRight />
                </button>
            </div>
        </section>
    );
};

export default Clients;