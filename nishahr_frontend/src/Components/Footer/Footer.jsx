import React, { useEffect, useState } from "react";
import {
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaClock,
    FaLinkedinIn,
    FaFacebookF,
    FaInstagram,
    FaWhatsapp,
    FaArrowUp,
    FaHospital,
    FaUserPlus,
    FaAngleRight,
} from "react-icons/fa";
import { RiHeartPulseFill } from "react-icons/ri";
import "./Footer.scss";

/* >>> Skyline images: same files as the hero. Change names/paths if yours are different <<< */
import skylineDesktop from "../../assets/hero/hero-skyline-desktop.png";
import skylineMobile from "../../assets/hero/hero-skyline-mobile.png";

/* ------------------------------------------------------------------ */
/* CONTENT                                                             */
/* ------------------------------------------------------------------ */
const LINKS = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "services", label: "Services" },
    { id: "why-us", label: "Why Us" },
    { id: "contact", label: "Contact" },
];

const SERVICES = [
    "Recruitment",
    "HR Consultancy",
    "HR Outsourcing",
    "Training & Development",
    "Manpower Solutions",
];

/* social links: replace with the client's real pages */
const SOCIALS = [
    { icon: <FaLinkedinIn />, label: "LinkedIn", href: "https://www.linkedin.com/" },
    { icon: <FaFacebookF />, label: "Facebook", href: "https://www.facebook.com/" },
    { icon: <FaInstagram />, label: "Instagram", href: "https://www.instagram.com/" },
    { icon: <FaWhatsapp />, label: "WhatsApp", href: "https://wa.me/918980007848" },
];

const INFO = {
    address: "314, K P Land Mark, Vasna Bhayali Road, Vadodara",
    phoneShow: "+91 89800 07848",
    phoneTel: "+918980007848",
    timing: "Mon – Sat, 9:30 AM – 6:00 PM",
};
const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(INFO.address)}`;

const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: "smooth" });
};

/* ------------------------------------------------------------------ */
const Footer = ({ onRegisterClick }) => {
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 700);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const jump = (e, id) => {
        e.preventDefault();
        goTo(id);
    };

    return (
        <footer className="ft">
            {/* ================= CTA BAND (half on white, half on navy) ================= */}
            <div className="ft__ctaWrap">
                <div className="ft__cta">
                    <svg className="ft__ctaEcg" viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true">
                        <path
                            d="M0 55 H220 L235 55 L248 40 L262 55 H330 L345 62 L368 6 L395 94 L412 55 H800"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>

                    <div className="ft__ctaText">
                        <h2>Ready to Build Your Team?</h2>
                        <p>Tell us what you need and we will take it from there.</p>
                    </div>

                    <div className="ft__ctaBtns">
                        <button className="ft__btn ft__btn--navy" onClick={() => goTo("contact")}>
                            <FaHospital /> Hire Medical Staff
                        </button>
                        <button className="ft__btn ft__btn--line" onClick={onRegisterClick}>
                            <FaUserPlus /> Register as Candidate
                        </button>
                    </div>
                </div>
            </div>

            {/* ================= MAIN FOOTER ================= */}
            <div className="ft__main">
                <span className="ft__ring" aria-hidden="true" />

                <div className="ft__wrap">
                    <div className="ft__grid">
                        {/* brand */}
                        <div className="ft__brand">
                            <a href="#home" className="ft__logo" onClick={(e) => jump(e, "home")} aria-label="Nisha HR Solutions">
                                <span className="ft__logoMark">
                                    <RiHeartPulseFill />
                                </span>
                                <span className="ft__logoText">
                                    <strong>NISHA</strong>
                                    <small>HR Solutions</small>
                                </span>
                            </a>

                            <p className="ft__tagline">Right People. Right Opportunity. Right Growth.</p>
                            <p className="ft__about">
                                A recruitment and HR consultancy in Vadodara, helping hospitals and organisations find & hire
                                right people.
                            </p>

                            <div className="ft__social">
                                {SOCIALS.map((s) => (
                                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                                        {s.icon}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* quick links */}
                        <nav className="ft__col ft__col--links" aria-label="Quick links">
                            <h4>Quick Links</h4>
                            <ul>
                                {LINKS.map((l) => (
                                    <li key={l.id}>
                                        <a href={`#${l.id}`} onClick={(e) => jump(e, l.id)}>
                                            <FaAngleRight /> {l.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        {/* services */}
                        <div className="ft__col ft__col--services">
                            <h4>Our Services</h4>
                            <ul>
                                {SERVICES.map((s) => (
                                    <li key={s}>
                                        <a href="#services" onClick={(e) => jump(e, "services")}>
                                            <FaAngleRight /> {s}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* contact */}
                        <div className="ft__col ft__col--contact">
                            <h4>Get In Touch</h4>
                            <ul className="ft__contact">
                                <li>
                                    <a href={MAP_URL} target="_blank" rel="noopener noreferrer">
                                        <span className="ft__cIcon">
                                            <FaMapMarkerAlt />
                                        </span>
                                        <span className="ft__cText">{INFO.address}</span>
                                    </a>
                                </li>
                                <li>
                                    <a href={`tel:${INFO.phoneTel}`}>
                                        <span className="ft__cIcon">
                                            <FaPhoneAlt />
                                        </span>
                                        <span className="ft__cText ft__cText--strong">{INFO.phoneShow}</span>
                                    </a>
                                </li>
                                <li>
                                    <div className="ft__cStatic">
                                        <span className="ft__cIcon">
                                            <FaClock />
                                        </span>
                                        <span className="ft__cText">{INFO.timing}</span>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* skyline strip */}
                <div className="ft__sky" aria-hidden="true">
                    <picture>
                        <source media="(max-width: 767px)" srcSet={skylineMobile} />
                        <img src={skylineDesktop} alt="" />
                    </picture>
                </div>

                {/* copyright */}
                <div className="ft__bar">
                    <div className="ft__wrap ft__barInner">
                        <p>© {new Date().getFullYear()} Nisha HR Solutions. All rights reserved.</p>
                        <p>
                            Designed &amp; developed by <span>Techorses</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* back to top */}
            {/* <button
                className={`ft__top ${showTop ? "is-show" : ""}`}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Back to top"
            >
                <FaArrowUp />
            </button> */}
        </footer>
    );
};

export default Footer;