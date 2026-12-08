import React, { useEffect, useRef, useState } from "react";
import {
    FaHospital,
    FaUserTie,
    FaUserCheck,
    FaBolt,
    FaSyncAlt,
    FaStethoscope,
    FaIdCard,
    FaBullseye,
    FaHandsHelping,
    FaLock,
    FaFileInvoiceDollar,
    FaArrowRight,
} from "react-icons/fa";
import "./WhyUs.scss";

/* ------------------------------------------------------------------ */
/* CONTENT - all dummy, replace with client's real info later          */
/* ------------------------------------------------------------------ */
const TABS = [
    { id: "hospitals", label: "For Hospitals", icon: <FaHospital /> },
    { id: "candidates", label: "For Candidates", icon: <FaUserTie /> },
];

const CONTENT = {
    hospitals: {
        panelIcon: <FaHospital />,
        title: "Staff Your Hospital with Confidence",
        text: "Tell us the role and we handle the rest, from sourcing and screening to shortlisting, so your critical positions never stay empty.",
        cta: "Hire Medical Staff",
        action: "contact",
        reasons: [
            {
                icon: <FaUserCheck />,
                title: "Verified Profiles",
                text: "Credentials, licences and experience are checked before any profile reaches you.",
            },
            {
                icon: <FaBolt />,
                title: "Quick Turnaround",
                text: "Shortlisted candidates in days, not weeks, so urgent roles are filled on time.",
            },
            {
                icon: <FaSyncAlt />,
                title: "Replacement Guarantee",
                text: "If a hire doesn't work out, we replace them within the agreed 30 to 60 day period.",
            },
            {
                icon: <FaStethoscope />,
                title: "Healthcare Expertise",
                text: "We understand medical roles, from ICU nurses to hospital administrators.",
            },
        ],
    },
    candidates: {
        panelIcon: <FaUserTie />,
        title: "Find the Right Opening, Faster",
        text: "Share your details once and we will match you with suitable openings at hospitals and healthcare organisations.",
        cta: "Register as Candidate",
        action: "register",
        reasons: [
            {
                icon: <FaIdCard />,
                title: "Simple Registration",
                text: "One short form is all it takes to get considered for suitable openings.",
            },
            {
                icon: <FaBullseye />,
                title: "Relevant Opportunities",
                text: "We match you to roles that fit your skills, experience and preferred location.",
            },
            {
                icon: <FaHandsHelping />,
                title: "Support Till Joining",
                text: "Guidance on interviews and documentation until the day you join.",
            },
            {
                icon: <FaLock />,
                title: "Your Details Stay Private",
                text: "Your information is shared only with hospitals that are relevant to you.",
            },
        ],
    },
};

const PROMISES = [
    { icon: <FaSyncAlt />, title: "30–60 Day Replacement", text: "Free replacement within the agreed period" },
    { icon: <FaLock />, title: "100% Confidential", text: "Both parties' information stays protected" },
    { icon: <FaFileInvoiceDollar />, title: "Transparent Fees", text: "Clear terms agreed upfront, no hidden charges" },
];

/* ------------------------------------------------------------------ */
const WhyUs = ({ onRegisterClick }) => {
    const ref = useRef(null);
    const [tab, setTab] = useState("hospitals");

    /* reveal on scroll */
    useEffect(() => {
        const els = ref.current.querySelectorAll(".wu-reveal");
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("is-in");
                        io.unobserve(e.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    const data = CONTENT[tab];

    const onCta = () => {
        if (data.action === "contact") {
            const el = document.getElementById("contact");
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: "smooth" });
        } else if (onRegisterClick) {
            onRegisterClick();
        }
    };

    /* arrow keys switch tabs */
    const onKeyDown = (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            setTab((t) => (t === "hospitals" ? "candidates" : "hospitals"));
        }
    };

    return (
        <section className="wu" id="why-us" ref={ref}>
            <span className="wu__glow wu__glow--a" aria-hidden="true" />
            <span className="wu__glow wu__glow--b" aria-hidden="true" />
            <span className="wu__dots" aria-hidden="true" />

            <div className="wu__wrap">
                {/* ---------- header ---------- */}
                <div className="wu__head wu-reveal">
                    <span className="wu__label">Why Choose Us</span>
                    <h2 className="wu__title">
                        Why Hospitals and Professionals <em>Trust Nisha HR</em>
                    </h2>
                    <p className="wu__sub">
                        Whether you are hiring or looking for your next role, here is what you can expect when you work with us.
                    </p>
                </div>

                {/* ---------- toggle ---------- */}
                <div className="wu__toggleWrap wu-reveal" style={{ "--d": "0.1s" }}>
                    <div
                        className={`wu__toggle ${tab === "candidates" ? "is-right" : ""}`}
                        role="tablist"
                        aria-label="Choose audience"
                        onKeyDown={onKeyDown}
                    >
                        <span className="wu__thumb" aria-hidden="true" />
                        {TABS.map((t) => (
                            <button
                                key={t.id}
                                role="tab"
                                aria-selected={tab === t.id}
                                className={`wu__tab ${tab === t.id ? "is-active" : ""}`}
                                onClick={() => setTab(t.id)}
                            >
                                {t.icon} {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ---------- stage (swaps with the toggle) ---------- */}
                <div className="wu__stage wu-reveal" style={{ "--d": "0.2s" }}>
                    <div className="wu__grid" key={tab}>
                        <div className="wu__panel">
                            <span className="wu__panelIcon">{data.panelIcon}</span>
                            <h3>{data.title}</h3>
                            <p>{data.text}</p>
                            <button className="wu__cta" onClick={onCta}>
                                {data.cta} <FaArrowRight />
                            </button>
                        </div>

                        <div className="wu__cards">
                            {data.reasons.map((r, i) => (
                                <article className="wu__card" style={{ "--i": i }} key={r.title}>
                                    <span className="wu__num" aria-hidden="true">
                                        0{i + 1}
                                    </span>
                                    <span className="wu__cardIcon">{r.icon}</span>
                                    <h4>{r.title}</h4>
                                    <p>{r.text}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ---------- promise strip ---------- */}
                <div className="wu__promises wu-reveal" style={{ "--d": "0.1s" }}>
                    {PROMISES.map((p) => (
                        <div className="wu__promise" key={p.title}>
                            <span className="wu__promiseIcon">{p.icon}</span>
                            <div>
                                <strong>{p.title}</strong>
                                <small>{p.text}</small>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyUs;