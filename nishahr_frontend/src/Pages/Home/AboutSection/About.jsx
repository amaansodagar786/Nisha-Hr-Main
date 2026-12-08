import React, { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaUserCheck,
  FaHandshake,
  FaUsers,
  FaUserMd,
  FaUserNurse,
  FaFlask,
  FaUserTie,
  FaStethoscope,
} from "react-icons/fa";
import "./About.scss";

/* ------------------------------------------------------------------ */
/* IMAGES (optional) - put these 2 files in src/assets/about/          */
/*   about-founder.png / .jpg / .webp   (tall arch, the founder)        */
/*   about-team.png    / .jpg / .webp   (smaller arch, the team)        */
/* If a file is missing a placeholder is shown, build never breaks.    */
/* (Vite only)                                                          */
/* ------------------------------------------------------------------ */
const imgs = import.meta.glob("../assets/about/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" });
const findImg = (name) => Object.entries(imgs).find(([p]) => p.includes(name))?.[1];
const FOUNDER_IMG = findImg("about-founder");
const TEAM_IMG = findImg("about-team");

/* ------------------------------------------------------------------ */
/* CONTENT - all dummy, replace with client's real words later          */
/* ------------------------------------------------------------------ */
const CONTENT = {
  greeting: "Namaste,",
  title: "HR & Recruitment Experts for the",
  titleGold: "Healthcare Industry",
  p1: "I started Nisha HR Solutions with a simple belief: the right person in the right role changes everything, for the hospital and for the person who joins it.",
  p2: "Today we help hospitals, clinics and growing organisations in Vadodara and across Gujarat find, screen and hire people who are ready to care. And we stay in touch long after the joining date.",
  quote: "We don't just fill vacancies. We build workforces.",
  p3: "If you are hiring, or looking for your next role, I would love to hear from you.",
  sign: "Nisha Shah",
  signRole: "Founder & Director, Nisha HR Solutions",
  sealText: "YEARS OF EXPERIENCE • HR & RECRUITMENT • VADODARA • ",
  years: "10+",
  note: "our team, Vadodara",
  stats: [
    { icon: <FaUserCheck />, end: 500, suffix: "+", label: "Successful placements" },
    { icon: <FaHandshake />, end: 50, suffix: "+", label: "Client partners" },
    { icon: <FaUsers />, end: 1000, suffix: "+", label: "Candidates in our talent pool" },
  ],
  roles: [
    { icon: <FaUserMd />, label: "Doctors" },
    { icon: <FaUserNurse />, label: "Nurses" },
    { icon: <FaFlask />, label: "Lab Technicians" },
    { icon: <FaStethoscope />, label: "Paramedical Staff" },
    { icon: <FaUserTie />, label: "Hospital Admin" },
  ],
};

/* ------------------------------------------------------------------ */
/* count up when scrolled into view                                    */
/* ------------------------------------------------------------------ */
const Counter = ({ end, suffix = "" }) => {
  const ref = useRef(null);
  const [v, setV] = useState(0);

  useEffect(() => {
    let raf;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / 1600, 1);
          setV(Math.floor((1 - Math.pow(1 - p, 3)) * end));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [end]);

  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
};

/* image inside an arch, or a placeholder when the file is missing */
const ArchImage = ({ src, alt, hint }) =>
  src ? (
    <img src={src} alt={alt} />
  ) : (
    <div className="ab__ph">
      <FaUsers />
      <span>{hint}</span>
    </div>
  );

/* ------------------------------------------------------------------ */
const About = () => {
  const sectionRef = useRef(null);

  /* reveal on scroll */
  useEffect(() => {
    const els = sectionRef.current.querySelectorAll(".ab-reveal");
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

  const goServices = () => {
    const el = document.getElementById("services");
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: "smooth" });
  };

  return (
    <section className="ab" id="about" ref={sectionRef}>
      <span className="ab__blob ab__blob--a" aria-hidden="true" />
      <span className="ab__blob ab__blob--b" aria-hidden="true" />

      <div className="ab__wrap">
        {/* ================= TOP: arches + letter ================= */}
        <div className="ab__grid">
          {/* ---------- LEFT: two arched windows + seal ---------- */}
          <div className="ab__art ab-reveal">
            <div className="ab__arch ab__arch--a">
              <ArchImage src={FOUNDER_IMG} alt="Nisha Shah, founder of Nisha HR Solutions" hint="Add about-founder image" />
            </div>

            <div className="ab__arch ab__arch--b">
              <ArchImage src={TEAM_IMG} alt="The Nisha HR Solutions team" hint="Add about-team image" />
            </div>

            {/* rotating seal */}
            <div className="ab__seal" aria-hidden="true">
              <svg className="ab__ring" viewBox="0 0 120 120">
                <defs>
                  <path id="abSealPath" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
                </defs>
                <circle cx="60" cy="60" r="58" className="ab__sealBg" />
                <circle cx="60" cy="60" r="36" className="ab__sealIn" />
                <text>
                  <textPath href="#abSealPath" startOffset="0" textLength="293" lengthAdjust="spacing">
                    {CONTENT.sealText}
                  </textPath>
                </text>
              </svg>
              <strong>{CONTENT.years}</strong>
            </div>

            {/* hand-drawn note + arrow */}
            <div className="ab__note" aria-hidden="true">
              <span>{CONTENT.note}</span>
              <svg viewBox="0 0 80 50">
                <path pathLength="1" d="M6 8 C 30 4, 58 12, 66 40" />
                <path pathLength="1" d="M54 36 L 66 41 L 70 28" />
              </svg>
            </div>
          </div>

          {/* ---------- RIGHT: the letter ---------- */}
          <div className="ab__letter ab-reveal" style={{ "--d": "0.12s" }}>
            <span className="ab__tape" aria-hidden="true" />

            <p className="ab__greet">{CONTENT.greeting}</p>
            <h2 className="ab__title">
              {CONTENT.title} <em>{CONTENT.titleGold}</em>
            </h2>

            <p className="ab__text">{CONTENT.p1}</p>
            <p className="ab__text">{CONTENT.p2}</p>
            <p className="ab__text ab__text--quote">
              <mark>{CONTENT.quote}</mark>
            </p>
            <p className="ab__text">{CONTENT.p3}</p>

            <div className="ab__foot">
              <div className="ab__sign">
                <span>{CONTENT.sign}</span>
                <svg viewBox="0 0 200 20" aria-hidden="true">
                  <path pathLength="1" d="M2 14 C 40 2, 70 22, 110 10 S 170 6, 198 12" />
                </svg>
                <small>{CONTENT.signRole}</small>
              </div>

              <button className="ab__btn" onClick={goServices}>
                Explore Our Services <FaArrowRight />
              </button>
            </div>
          </div>
        </div>

        {/* ================= STATS STRIP ================= */}
        <div className="ab__stats ab-reveal">
          {CONTENT.stats.map((s) => (
            <div className="ab__stat" key={s.label}>
              <span className="ab__statIcon">{s.icon}</span>
              <strong>
                <Counter end={s.end} suffix={s.suffix} />
              </strong>
              <small>{s.label}</small>
            </div>
          ))}
        </div>

        {/* ================= HEALTHCARE MARQUEE ================= */}
        <div className="ab__band ab-reveal" style={{ "--d": "0.1s" }}>
          <span className="ab__bandLabel">
            <FaStethoscope /> Specialised in Healthcare
          </span>

          <div className="ab__marquee">
            <div className="ab__track">
              {[...CONTENT.roles, ...CONTENT.roles].map((r, i) => (
                <span className="ab__role" key={i} aria-hidden={i >= CONTENT.roles.length}>
                  {r.icon} {r.label}
                  <i />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;