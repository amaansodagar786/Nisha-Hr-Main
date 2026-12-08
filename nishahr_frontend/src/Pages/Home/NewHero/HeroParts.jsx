import React, { useEffect, useState } from "react";
import { FaStethoscope, FaArrowRight, FaUserPlus, FaHospital, FaCheckCircle } from "react-icons/fa";
import "./HeroParts.scss";

/* >>> Skyline images (Laxmi Vilas Palace, from the prompt): change these 2 file names to YOUR images <<< */
import skylineDesktop from "../../../assets/hero/hero-skyline-desktop.png";
import skylineMobile from "../../../assets/hero/hero-skyline-mobile.png";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */
export const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 10;
        window.scrollTo({ top: y, behavior: "smooth" });
    }
};

/* ------------------------------------------------------------------ */
/* background (glows + dots)                                           */
/* ------------------------------------------------------------------ */
export const HeroBg = () => (
    <div className="hp-bg" aria-hidden="true">
        <span className="hp-glow hp-glow--gold" />
        <span className="hp-glow hp-glow--blue" />
        <span className="hp-dots" />
    </div>
);

/* ------------------------------------------------------------------ */
/* badge                                                               */
/* ------------------------------------------------------------------ */
export const HeroBadge = ({ children = "Healthcare Recruitment Partner", delay = "0.1s" }) => (
    <span className="hp-badge hp-fade" style={{ "--d": delay }}>
        <i className="hp-badge__dot" />
        <FaStethoscope /> {children}
    </span>
);

/* ------------------------------------------------------------------ */
/* rotating word                                                       */
/* ------------------------------------------------------------------ */
const WORDS = ["Doctors", "Nurses", "Paramedics", "Lab Technicians", "Hospital Admins"];

export const RotatingWord = ({ words = WORDS, interval = 2400 }) => {
    const [i, setI] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setI((v) => (v + 1) % words.length), interval);
        return () => clearInterval(t);
    }, [words.length, interval]);

    return (
        <span className="hp-rw" aria-live="polite">
            <span key={i} className="hp-rw__word">
                {words[i]}
            </span>
        </span>
    );
};

/* ------------------------------------------------------------------ */
/* buttons                                                             */
/* ------------------------------------------------------------------ */
export const HeroActions = ({ onRegisterClick, center = false, delay = "0.9s" }) => (
    <div className={`hp-actions hp-fade ${center ? "hp-actions--center" : ""}`} style={{ "--d": delay }}>
        <button className="hp-btn hp-btn--gold" onClick={() => goTo("contact")}>
            Hire Medical Staff <FaArrowRight />
        </button>
        <button className="hp-btn hp-btn--ghost" onClick={onRegisterClick}>
            <FaUserPlus /> Register as Candidate
        </button>
    </div>
);

/* ------------------------------------------------------------------ */
/* stats (placeholder numbers - replace with client's real data)       */
/* ------------------------------------------------------------------ */
const STATS = [
    { end: 500, suffix: "+", label: "Successful Placements" },
    { end: 50, suffix: "+", label: "Hospital Partners" },
    { text: "30-60", label: "Days Replacement Period" },
];

const CountUp = ({ end, suffix = "", duration = 1800, delay = 900 }) => {
    const [val, setVal] = useState(0);
    useEffect(() => {
        let raf;
        let start;
        const timer = setTimeout(() => {
            const tick = (now) => {
                if (!start) start = now;
                const p = Math.min((now - start) / duration, 1);
                setVal(Math.floor((1 - Math.pow(1 - p, 3)) * end));
                if (p < 1) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
        }, delay);
        return () => {
            clearTimeout(timer);
            cancelAnimationFrame(raf);
        };
    }, [end, duration, delay]);
    return (
        <>
            {val}
            {suffix}
        </>
    );
};

export const HeroStats = ({ center = false, delay = "1.05s" }) => (
    <div className={`hp-stats hp-fade ${center ? "hp-stats--center" : ""}`} style={{ "--d": delay }}>
        {STATS.map((s, i) => (
            <div className="hp-stat" key={i}>
                <strong>{s.text ? s.text : <CountUp end={s.end} suffix={s.suffix} />}</strong>
                <span>{s.label}</span>
            </div>
        ))}
    </div>
);

/* ------------------------------------------------------------------ */
/* ECG heartbeat line                                                  */
/* ------------------------------------------------------------------ */
const ECG_PATH =
    "M0 110 H180 L200 110 L215 90 L230 110 H300 L320 120 L345 20 L375 190 L395 110 H470 L490 100 L510 110 " +
    "H760 L780 110 L795 88 L810 110 H880 L900 122 L925 30 L955 180 L975 110 H1050 L1070 100 L1090 110 H1440";

export const EcgLine = ({ className = "" }) => (
    <svg
        className={`hp-ecg ${className}`}
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
    >
        <defs>
            <linearGradient id="hpEcgGrad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#c9a227" stopOpacity="0" />
                <stop offset="0.2" stopColor="#e6c65a" />
                <stop offset="0.8" stopColor="#e6c65a" />
                <stop offset="1" stopColor="#c9a227" stopOpacity="0" />
            </linearGradient>
        </defs>
        <path d={ECG_PATH} className="hp-ecg__track" vectorEffect="non-scaling-stroke" />
        <path d={ECG_PATH} className="hp-ecg__line" pathLength="1" vectorEffect="non-scaling-stroke" stroke="url(#hpEcgGrad)" />
    </svg>
);

/* ------------------------------------------------------------------ */
/* Skyline image at the bottom (images are imported at the top)        */
/* ------------------------------------------------------------------ */

export const Skyline = () => (
    <div className="hp-skyline hp-skyline--img" aria-hidden="true">
        <picture>
            <source media="(max-width: 767px)" srcSet={skylineMobile} />
            <img src={skylineDesktop} alt="" />
        </picture>
    </div>
);

/* ------------------------------------------------------------------ */
/* Live matching board                                                 */
/* ------------------------------------------------------------------ */
const REQUESTS = [
    {
        role: "ICU Nurse",
        dept: "Critical Care",
        open: 3,
        cands: [
            { n: "Priya S.", m: "5 yrs • ICU", i: "PS" },
            { n: "Rahul M.", m: "7 yrs • Critical Care", i: "RM" },
            { n: "Anita P.", m: "3 yrs • ICU", i: "AP" },
        ],
        pick: 1,
    },
    {
        role: "Lab Technician",
        dept: "Pathology",
        open: 2,
        cands: [
            { n: "Kunal D.", m: "4 yrs • DMLT", i: "KD" },
            { n: "Sneha R.", m: "6 yrs • Pathology", i: "SR" },
            { n: "Imran K.", m: "2 yrs • DMLT", i: "IK" },
        ],
        pick: 1,
    },
    {
        role: "Emergency Physician",
        dept: "Emergency Care",
        open: 1,
        cands: [
            { n: "Dr. Mehta", m: "8 yrs • MBBS, MD", i: "DM" },
            { n: "Dr. Shah", m: "10 yrs • Emergency", i: "DS" },
            { n: "Dr. Iyer", m: "6 yrs • MBBS", i: "DI" },
        ],
        pick: 1,
    },
    {
        role: "Hospital Administrator",
        dept: "Administration",
        open: 1,
        cands: [
            { n: "Nikita J.", m: "5 yrs • MHA", i: "NJ" },
            { n: "Vivek T.", m: "9 yrs • Operations", i: "VT" },
            { n: "Pooja B.", m: "4 yrs • Admin", i: "PB" },
        ],
        pick: 1,
    },
];

export const MatchBoard = () => {
    const [idx, setIdx] = useState(0);
    const [step, setStep] = useState(0);

    useEffect(() => {
        setStep(0);
        const t = [
            setTimeout(() => setStep(1), 600),
            setTimeout(() => setStep(2), 1800),
            setTimeout(() => setStep(3), 3100),
            setTimeout(() => setIdx((v) => (v + 1) % REQUESTS.length), 5800),
        ];
        return () => t.forEach(clearTimeout);
    }, [idx]);

    const r = REQUESTS[idx];

    const status = (i) => {
        if (step < 2) return "Profile received";
        if (step === 2) return "Checking fit...";
        return i === r.pick ? "Matched" : "Shortlisted";
    };

    return (
        <div className="mb hp-fade" style={{ "--d": "0.5s" }}>
            <div className="mb__top">
                <span className="mb__live">
                    <i /> Live Matching
                </span>
                <span className="mb__dots">
                    {REQUESTS.map((_, i) => (
                        <b key={i} className={i === idx ? "is-on" : ""} />
                    ))}
                </span>
            </div>

            <div className="mb__grid" key={idx}>
                {/* requirement */}
                <div className="mb__req">
                    <span className="mb__reqIcon">
                        <FaHospital />
                    </span>
                    <small>Hospital Requirement</small>
                    <strong>{r.role}</strong>
                    <p>{r.dept}</p>
                    <span className="mb__chip">{r.open} positions open</span>
                </div>

                {/* connector */}
                <div className={`mb__link ${step >= 2 ? "is-on" : ""}`}>
                    <span />
                </div>

                {/* candidates */}
                <div className="mb__cands">
                    {r.cands.map((c, i) => {
                        const pick = step >= 3 && i === r.pick;
                        const dim = step >= 3 && i !== r.pick;
                        return (
                            <div
                                key={c.n}
                                className={`mb__cand ${step >= 1 ? "is-in" : ""} ${step === 2 ? "is-scan" : ""} ${pick ? "is-pick" : ""
                                    } ${dim ? "is-dim" : ""}`}
                                style={{ "--i": i }}
                            >
                                <span className="mb__avatar">{c.i}</span>
                                <div className="mb__info">
                                    <strong>{c.n}</strong>
                                    <small>{c.m}</small>
                                </div>
                                <span className="mb__status">
                                    {pick && <FaCheckCircle />} {status(i)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};