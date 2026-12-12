import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaUserPlus, FaHandshake } from "react-icons/fa";
import "./Navbar.scss";
import logo from "../../assets/logo/logo.png";

const LINKS = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "services", label: "Services" },
    { id: "why-us", label: "Why Us" },
    { id: "contact", label: "Contact" },
];

const Navbar = ({ onRegisterClick }) => {
    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [active, setActive] = useState("home");
    const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

    const listRef = useRef(null);
    const linkRefs = useRef({});
    const lastY = useRef(0);

    const navigate = useNavigate();


    const goTo = useCallback((id) => {
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.scrollY - 10;
            window.scrollTo({ top: y, behavior: "smooth" });
        } else {
            navigate("/");   // on the 404 page: just go to home
        }
        setMenuOpen(false);
    }, [navigate]);

    /* ---------- scroll: shrink + hide on scroll down, show on scroll up ---------- */
    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY;
            setScrolled(y > 40);
            if (!menuOpen) {
                if (y > lastY.current && y > 220) setHidden(true);
                else setHidden(false);
            }
            lastY.current = y;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, [menuOpen]);

    /* ---------- scroll spy ---------- */
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActive(entry.target.id);
                });
            },
            { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
        );
        LINKS.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, []);

    /* ---------- sliding gold indicator ---------- */
    const updateIndicator = useCallback(() => {
        const el = linkRefs.current[active];
        const list = listRef.current;
        if (el && list) {
            const l = el.getBoundingClientRect();
            const p = list.getBoundingClientRect();
            setIndicator({ left: l.left - p.left, width: l.width, ready: true });
        }
    }, [active]);

    useLayoutEffect(() => {
        updateIndicator();
    }, [updateIndicator]);

    useEffect(() => {
        window.addEventListener("resize", updateIndicator);
        return () => window.removeEventListener("resize", updateIndicator);
    }, [updateIndicator]);

    /* the pill changes width when it shrinks, so re-measure once that animation is done */
    useEffect(() => {
        const t = setTimeout(updateIndicator, 600);
        return () => clearTimeout(t);
    }, [scrolled, updateIndicator]);

    /* ---------- mobile menu: lock body scroll + Esc to close ---------- */
    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";
        const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKey);
        };
    }, [menuOpen]);

    const handleRegister = () => {
        setMenuOpen(false);
        if (onRegisterClick) onRegisterClick();
    };

    return (
        <>
            {/* ---------- top info strip (desktop only) ---------- */}
            <div className={`nv-strip ${scrolled ? "nv-strip--gone" : ""}`}>
                <div className="nv-strip__inner">
                    <span className="nv-strip__item nv-strip__loc">
                        <FaMapMarkerAlt /> Ahmedabad, Gujarat
                    </span>
                    <span className="nv-strip__tag">Right People. Right Opportunity. Right Growth.</span>
                    <div className="nv-strip__right">
                        <a href="tel:+918980007848" className="nv-strip__item">
                            <FaPhoneAlt /> +91 8980007848
                        </a>
                        <a href="mailto:nishaenterprise1991@gmail.com" className="nv-strip__item">
                            <FaEnvelope /> nishaenterprise1991@gmail.com
                        </a>
                    </div>
                </div>
            </div>

            {/* ---------- floating pill nav ---------- */}
            <header
                className={`nv ${scrolled ? "nv--scrolled" : ""} ${hidden ? "nv--hidden" : ""} ${menuOpen ? "nv--open" : ""
                    }`}
            >
                <nav className="nv__pill" aria-label="Main navigation">
                    {/* Logo */}
                    <button className="nv__logo" onClick={() => goTo("home")} aria-label="Nisha HR Solutions home">
                        <img src={logo} alt="Nisha HR Solutions" className="nv__logoImg" />
                    </button>

                    {/* Desktop links */}
                    <ul className="nv__links" ref={listRef}>
                        <span
                            className={`nv__indicator ${indicator.ready ? "is-ready" : ""}`}
                            style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
                        />
                        {LINKS.map(({ id, label }) => (
                            <li key={id}>
                                <button
                                    ref={(el) => (linkRefs.current[id] = el)}
                                    className={`nv__link ${active === id ? "is-active" : ""}`}
                                    onClick={() => goTo(id)}
                                >
                                    {label}
                                </button>
                            </li>
                        ))}
                    </ul>

                    {/* Desktop CTAs */}
                    <div className="nv__cta">
                        <button className="nv__btn nv__btn--ghost" onClick={() => goTo("contact")}>
                            <FaHandshake /> Hire Staff
                        </button>
                        <button className="nv__btn nv__btn--gold" onClick={handleRegister}>
                            <FaUserPlus /> Register as Candidate
                        </button>
                    </div>

                    {/* Hamburger */}
                    <button
                        className={`nv__burger ${menuOpen ? "is-open" : ""}`}
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                </nav>
            </header>

            {/* ---------- mobile full-screen menu ---------- */}
            <div className={`nv-mobile ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
                <div className="nv-mobile__glow" />
                <ul className="nv-mobile__list">
                    {LINKS.map(({ id, label }, i) => (
                        <li key={id} style={{ "--i": i }}>
                            <button
                                className={`nv-mobile__link ${active === id ? "is-active" : ""}`}
                                onClick={() => goTo(id)}
                                tabIndex={menuOpen ? 0 : -1}
                            >
                                {label}
                            </button>
                        </li>
                    ))}
                </ul>

                <div className="nv-mobile__bottom" style={{ "--i": LINKS.length }}>
                    <button className="nv__btn nv__btn--gold nv-mobile__btn" onClick={handleRegister} tabIndex={menuOpen ? 0 : -1}>
                        <FaUserPlus /> Register as Candidate
                    </button>
                    <button
                        className="nv__btn nv__btn--ghost nv-mobile__btn"
                        onClick={() => goTo("contact")}
                        tabIndex={menuOpen ? 0 : -1}
                    >
                        <FaHandshake /> Hire Staff
                    </button>

                    <div className="nv-mobile__info">
                        <a href="tel:+919876543210">
                            <FaPhoneAlt /> +91 8980007848
                        </a>
                        <a href="mailto:info@nishahrsolutions.in">
                            <FaEnvelope /> info@nishahrsolutions.in
                        </a>
                        <span>
                            <FaMapMarkerAlt /> Vadodara, Gujarat
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;