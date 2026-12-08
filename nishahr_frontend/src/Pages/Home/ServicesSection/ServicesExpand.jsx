import React, { useEffect, useRef, useState } from "react";
import { FaCheckCircle, FaArrowRight, FaHospital, FaChevronDown } from "react-icons/fa";
import { SERVICES, SKYLINE_IMG, goTo, useReveal } from "./servicesShared";
import "./ServicesExpand.scss";

/* ------------------------------------------------------------------ */
/* Card background images (one per service)                            */
/* Put these 5 files in  src/assets/services/  (png / jpg / jpeg / webp):
/*   service-recruitment    service-consultancy    service-outsourcing */
/*   service-training       service-manpower                           */
/* If a file is missing, nothing breaks: that card just shows a plain   */
/* light background.                                                    */
/* ------------------------------------------------------------------ */
const cardImgs = import.meta.glob("../assets/services/service-*.{png,jpg,jpeg,webp}", {
    eager: true,
    import: "default",
});
const getBg = (id) => Object.entries(cardImgs).find(([p]) => p.includes(`service-${id}`))?.[1];

/* Option 2: hover-expand cards (desktop) / accordion (mobile) */
const ServicesExpand = () => {
    const ref = useRef(null);
    const [active, setActive] = useState(0);
    const [desktop, setDesktop] = useState(false);

    useReveal(ref);

    /* desktop = hover to expand, mobile = tap to open / close */
    useEffect(() => {
        const mq = window.matchMedia("(min-width: 992px)");
        const update = () => setDesktop(mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);

    const toggle = (i) => (desktop ? setActive(i) : setActive((p) => (p === i ? -1 : i)));

    return (
        <section className="sx" id="services" ref={ref}>
            <span className="sx__decor" aria-hidden="true" />

            <div className="sx__wrap">
                <div className="sx__head sv-reveal">
                    <span className="sx__label">Our Services</span>
                    <h2 className="sx__title">
                        Complete HR Solutions, <em>Built Around Your Needs</em>
                    </h2>
                    <p className="sx__sub">
                        From hiring to training, everything your organisation needs to build a strong team, with special
                        expertise in healthcare.
                    </p>
                </div>

                <div className="sx__row sv-reveal" style={{ "--d": "0.1s" }}>
                    {SERVICES.map((s, i) => {
                        const open = active === i;
                        const bg = getBg(s.id);
                        return (
                            <article
                                key={s.id}
                                className={`sx__item ${open ? "is-open" : ""}`}
                                onMouseEnter={() => desktop && setActive(i)}
                            >
                                {/* light background image, shown only when the card is open */}
                                <span
                                    className="sx__bg"
                                    aria-hidden="true"
                                    style={bg ? { backgroundImage: `url(${bg})` } : undefined}
                                />

                                {/* collapsed rail (desktop) / header row (mobile) */}
                                <button
                                    className="sx__headBtn"
                                    onClick={() => toggle(i)}
                                    onFocus={() => desktop && setActive(i)}
                                    aria-expanded={open}
                                    aria-controls={`sx-body-${s.id}`}
                                >
                                    <span className="sx__num">0{i + 1}</span>
                                    <span className="sx__icon">{s.icon}</span>
                                    <span className="sx__name">{s.title}</span>
                                    <span className="sx__mSub">{s.sub}</span>
                                    <FaChevronDown className="sx__chev" />
                                </button>

                                {/* expanded content */}
                                <div className="sx__body" id={`sx-body-${s.id}`}>
                                    <div className="sx__inner">
                                        <span className="sx__pIcon">{s.icon}</span>
                                        <h3 className="sx__pTitle">{s.title}</h3>
                                        <span className="sx__pSub">{s.sub}</span>

                                        <p className="sx__text">{s.text}</p>

                                        <ul className="sx__points">
                                            {s.points.map((p) => (
                                                <li key={p}>
                                                    <FaCheckCircle /> {p}
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="sx__health">
                                            <FaHospital /> <span>{s.health}</span>
                                        </div>

                                        <button className="sx__btn" onClick={() => goTo("contact")}>
                                            Enquire Now <FaArrowRight />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {SKYLINE_IMG && (
                    <div className="sx__sky sv-reveal">
                        <img src={SKYLINE_IMG} alt="" />
                    </div>
                )}
            </div>
        </section>
    );
};

export default ServicesExpand;