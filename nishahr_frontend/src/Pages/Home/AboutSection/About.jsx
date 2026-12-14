import React, { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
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

import about1 from "../../../assets/about/about1.png";
import about2 from "../../../assets/about/about2.png";
import about3 from "../../../assets/about/about3.png";

/* ------------------------------------------------------------------ */
/* IMAGES — using the three images imported above                      */
/* ------------------------------------------------------------------ */
const SLIDE_SRCS = [about1, about2, about3];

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
  sign: "Shreyansh Bhatt",
  signRole: "Founder & Director, Nisha HR Solutions",
  sealText: "YEARS OF EXPERIENCE • HR & RECRUITMENT • VADODARA • ",
  years: "10+",
  note: "our team, Vadodara",
  /* one entry per photo, in the same order as about1, about2, about3 */
  slides: [
    // about1: laptop with staff schedule and stethoscope
    { tag: "Recruitment & Staffing", caption: "Matching the right people to every shift" },
    // about2: hospital ward with beds
    { tag: "Patient Care", caption: "Staff who help every ward run with care" },
    // about3: duty roster board in a meeting room
    { tag: "Workforce Planning", caption: "Clear rosters for well-organised teams" },
  ],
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

/* ------------------------------------------------------------------ */
/* PHOTO SLIDER                                                        */
/* ------------------------------------------------------------------ */
const SLIDES = SLIDE_SRCS.map((src, idx) => ({
  src,
  tag: CONTENT.slides[idx % CONTENT.slides.length].tag,
  caption: CONTENT.slides[idx % CONTENT.slides.length].caption,
}));

const pad = (n) => String(n).padStart(2, "0");

const Slider = () => {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const n = SLIDES.length;
  const cur = SLIDES[i];

  const go = (to) => setI(((to % n) + n) % n);

  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 45) go(dx < 0 ? i + 1 : i - 1);
  };

  return (
    <div
      className={`ab__frame ${paused ? "is-paused" : ""}`}
      role="group"
      aria-roledescription="carousel"
      aria-label="Photos of the Nisha HR Solutions team"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      {SLIDES.map((s, idx) => (
        <div key={idx} className={`ab__slide ${idx === i ? "is-active" : ""}`} aria-hidden={idx !== i}>
          {s.src ? (
            <img src={s.src} alt={s.caption} draggable="false" />
          ) : (
            <div className="ab__ph">
              <FaUsers />
              <span>{`Add about-slide-${idx + 1} image`}</span>
            </div>
          )}
        </div>
      ))}

      {/* progress bars (click one to jump to that photo) */}
      {n > 1 && (
        <div className="ab__bars">
          {SLIDES.map((s, idx) => (
            <button
              type="button"
              key={idx}
              className={`ab__bar ${idx < i ? "is-done" : ""} ${idx === i ? "is-active" : ""}`}
              onClick={() => go(idx)}
              aria-label={`Show photo ${idx + 1} of ${n}`}
              aria-current={idx === i}
            >
              <i onAnimationEnd={idx === i ? () => setI((v) => (v + 1) % n) : undefined} />
            </button>
          ))}
        </div>
      )}

      {/* caption (key makes it animate in again on every photo) */}
      <div className="ab__cap" key={i} aria-live="polite">
        <small>
          {pad(i + 1)} / {pad(n)} &middot; {cur.tag}
        </small>
        <strong>{cur.caption}</strong>
      </div>

      {/* arrows */}
      {n > 1 && (
        <div className="ab__nav">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous photo">
            <FaChevronLeft />
          </button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next photo">
            <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  );
};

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
        {/* ================= TOP: photos + letter ================= */}
        <div className="ab__grid">
          {/* ---------- LEFT: photo slider + seal ---------- */}
          <div className="ab__art ab-reveal">
            <Slider />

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