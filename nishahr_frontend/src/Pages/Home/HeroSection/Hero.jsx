import React, { useEffect, useState } from "react";
import { FaStethoscope, FaArrowRight, FaUserPlus, FaUserCheck, FaBolt } from "react-icons/fa";
import "./Hero.scss";

/* ---- images: put these files in src/assets/hero/ ---- */
import teamDesktop from "../../../assets/hero/hero-team-desktop.png";
import teamMobile from "../../../assets/hero/hero-team-mobile.png";
import skylineDesktop from "../../../assets/hero/hero-skyline-desktop.png";
import skylineMobile from "../../../assets/hero/hero-skyline-mobile.png";

/* ---- stats (placeholder numbers - replace with client's real data) ---- */
const STATS = [
  { end: 500, suffix: "+", label: "Successful Placements" },
  { end: 50, suffix: "+", label: "Hospital Partners" },
  { text: "30–60", label: "Days Replacement Period" },
];

/* ---- simple count-up ---- */
const CountUp = ({ end, suffix = "", duration = 1800, delay = 900 }) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf;
    let startTime;
    const timer = setTimeout(() => {
      const tick = (now) => {
        if (!startTime) startTime = now;
        const p = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setVal(Math.floor(eased * end));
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

const Hero = ({ onRegisterClick }) => {
  const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 10;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <section className="hero" id="home">
      {/* background layers */}
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__glow hero__glow--gold" />
        <span className="hero__glow hero__glow--blue" />
        <span className="hero__dots" />
      </div>

      <div className="hero__container">
        {/* ---------- COPY ---------- */}
        <div className="hero__copy">
          <span className="hero__badge hero__fade" style={{ "--d": "0.1s" }}>
            <i className="hero__badgeDot" />
            <FaStethoscope /> Healthcare Recruitment Partner
          </span>

          <h1 className="hero__title">
            <span className="hero__line">
              <span style={{ "--d": "0.25s" }}>Right People for</span>
            </span>
            <span className="hero__line">
              <span style={{ "--d": "0.4s" }}>Your Hospital.</span>
            </span>
            <span className="hero__line hero__line--gold">
              <span style={{ "--d": "0.55s" }}>Right Growth for Care.</span>
            </span>
          </h1>

          <p className="hero__text hero__fade" style={{ "--d": "0.75s" }}>
            Nisha HR Solutions connects leading hospitals and clinics with qualified doctors, nurses,
            paramedical and administrative professionals, quickly, reliably and with complete transparency.
          </p>

          <div className="hero__actions hero__fade" style={{ "--d": "0.9s" }}>
            <button className="hero__btn hero__btn--gold" onClick={() => goTo("contact")}>
              Hire Medical Staff <FaArrowRight />
            </button>
            <button className="hero__btn hero__btn--ghost" onClick={onRegisterClick}>
              <FaUserPlus /> Register as Candidate
            </button>
          </div>
        </div>

        {/* ---------- MEDIA ---------- */}
        <div className="hero__media">
          <div className="hero__frame">
            <picture>
              <source media="(max-width: 767px)" srcSet={teamMobile} />
              <img src={teamDesktop} alt="Doctors and nurses - healthcare recruitment" className="hero__img" />
            </picture>
            <span className="hero__frameShade" />
          </div>

          <div className="hero__card hero__card--a">
            <span className="hero__cardIcon">
              <FaUserCheck />
            </span>
            <div>
              <strong>Verified Candidates</strong>
              <small>Screened &amp; shortlisted</small>
            </div>
          </div>

          <div className="hero__card hero__card--b">
            <span className="hero__cardIcon">
              <FaBolt />
            </span>
            <div>
              <strong>Quick Turnaround</strong>
              <small>Profiles within days</small>
            </div>
          </div>
        </div>

        {/* ---------- STATS ---------- */}
        <div className="hero__stats hero__fade" style={{ "--d": "1.05s" }}>
          {STATS.map((s, i) => (
            <div className="hero__stat" key={i}>
              <strong>{s.text ? s.text : <CountUp end={s.end} suffix={s.suffix} />}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- SKYLINE ---------- */}
      <div className="hero__skyline" aria-hidden="true">
        <picture>
          <source media="(max-width: 767px)" srcSet={skylineMobile} />
          <img src={skylineDesktop} alt="" />
        </picture>
      </div>
    </section>
  );
};

export default Hero;