import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Formik, Form, useField } from "formik";
import * as Yup from "yup";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaClock,
    FaUser,
    FaMobileAlt,
    FaEnvelope,
    FaBuilding,
    FaCommentDots,
    FaPaperPlane,
    FaArrowRight,
    FaUserPlus,
    FaLinkedinIn,
    FaFacebookF,
    FaInstagram,
    FaWhatsapp,
} from "react-icons/fa";
import "./Contact.scss";

/* ------------------------------------------------------------------ */
/* API (set VITE_API_URL in the .env file of the frontend)             */
/* ------------------------------------------------------------------ */
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

/* friendly message for every kind of failure */
const getErrorMessage = (err) => {
    if (err?.response?.data?.message) return err.response.data.message; /* message sent by our backend */
    if (err?.code === "ECONNABORTED") return "The server is taking too long to respond. Please try again.";
    if (err?.request) return "Could not reach the server. Please check your internet connection and try again.";
    return "Something went wrong. Please try again.";
};

/* ------------------------------------------------------------------ */
/* CONTACT INFO                                                        */
/* ------------------------------------------------------------------ */
const INFO = {
    corporate: "314, K P Land Mark, Vasna Bhayali Road, Vadodara",
    address: "A 21, Gokuldham Society, Kathwada Road, Nava Naroda, Ahmedabad - 382330",
    email: "nishaenterprise1991@gmail.com",
    phoneShow: "+91 89800 07848",
    phoneTel: "+918980007848",
    timing: "Mon - Sat, 9:30 AM - 6:00 PM",
};
const mapUrl = (place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

/* social links: replace with the client's real pages */
const SOCIALS = [
    { icon: <FaLinkedinIn />, label: "LinkedIn", href: "https://www.linkedin.com/" },
    { icon: <FaFacebookF />, label: "Facebook", href: "https://www.facebook.com/" },
    { icon: <FaInstagram />, label: "Instagram", href: "https://www.instagram.com/" },
    { icon: <FaWhatsapp />, label: "WhatsApp", href: "https://wa.me/918980007848" },
];

/* open / closed badge (India time) */
const getStatus = () => {
    const ist = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const day = ist.getDay(); /* 0 = Sunday */
    const mins = ist.getHours() * 60 + ist.getMinutes();
    const OPEN = 9 * 60 + 30;
    const CLOSE = 18 * 60;

    if (day >= 1 && day <= 6 && mins >= OPEN && mins < CLOSE) return { open: true, text: "Open now" };

    let next = "Opens tomorrow at 9:30 AM";
    if (day >= 1 && day <= 6 && mins < OPEN) next = "Opens today at 9:30 AM";
    else if (day === 6 || day === 0) next = "Opens Monday at 9:30 AM";
    return { open: false, text: `Closed now · ${next}` };
};

/* ------------------------------------------------------------------ */
/* VALIDATION  (only name + mobile are required)                       */
/* ------------------------------------------------------------------ */
const schema = Yup.object({
    name: Yup.string().trim().min(2, "Please enter at least 2 characters").required("Please tell us your name"),
    mobile: Yup.string()
        .required("Please enter your mobile number")
        .test("valid-mobile", "Enter a valid 10-digit mobile number", (v) => /^(\+?91)?[6-9]\d{9}$/.test((v || "").replace(/[\s-]/g, ""))),
    email: Yup.string().trim().email("That email doesn't look right"),
    company: Yup.string().trim().max(80, "Keep it under 80 characters"),
    message: Yup.string().trim().max(500, "Keep it under 500 characters"),
});

const initialValues = { name: "", mobile: "", email: "", company: "", message: "" };

/* ------------------------------------------------------------------ */
/* floating-label field                                                */
/* ------------------------------------------------------------------ */
const Field = ({ label, icon, textarea, required, maxLength, sanitize, ...props }) => {
    const [field, meta, helpers] = useField(props);
    const error = meta.touched && meta.error;
    const Tag = textarea ? "textarea" : "input";

    const onChange = sanitize ? (e) => helpers.setValue(sanitize(e.target.value)) : field.onChange;

    return (
        <div className={`ct-field ${textarea ? "ct-field--area" : ""} ${error ? "has-error" : ""}`}>
            <span className="ct-field__icon">{icon}</span>
            <Tag {...field} {...props} onChange={onChange} id={props.name} placeholder=" " maxLength={maxLength} aria-invalid={!!error} />
            <label htmlFor={props.name}>
                {label}
                {required && <b> *</b>}
            </label>
            {textarea && (
                <small className="ct-field__count">
                    {field.value.length}/{maxLength}
                </small>
            )}
            {error && (
                <span className="ct-field__error" role="alert">
                    {meta.error}
                </span>
            )}
        </div>
    );
};

/* ------------------------------------------------------------------ */
const Contact = ({ onRegisterClick }) => {
    const ref = useRef(null);
    const infoRef = useRef(null);
    const [status, setStatus] = useState(getStatus());

    /* keep open/closed badge fresh */
    useEffect(() => {
        const t = setInterval(() => setStatus(getStatus()), 60000);
        return () => clearInterval(t);
    }, []);

    /* reveal on scroll */
    useEffect(() => {
        const els = ref.current.querySelectorAll(".ct-reveal");
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("is-in");
                        io.unobserve(e.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    /* soft gold glow that follows the mouse on the info panel */
    const onMove = (e) => {
        const el = infoRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };

    const onSubmit = async (values, { resetForm, setSubmitting }) => {
        try {
            await axios.post(
                `${API_URL}/contact`,
                {
                    name: values.name.trim(),
                    mobile: values.mobile.trim(),
                    email: values.email.trim(),
                    company: values.company.trim(),
                    message: values.message.trim(),
                },
                { timeout: 20000 },
            );

            const first = values.name.trim().split(" ")[0];
            toast.success(`Thank you, ${first}! We have received your message and will get back to you shortly.`, {
                containerId: "contact",
            });
            resetForm();
        } catch (err) {
            toast.error(getErrorMessage(err), { containerId: "contact" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="ct" id="contact" ref={ref}>
            <span className="ct__blob ct__blob--a" aria-hidden="true" />
            <span className="ct__blob ct__blob--b" aria-hidden="true" />

            <div className="ct__wrap">
                {/* ---------- heading ---------- */}
                <div className="ct__head ct-reveal">
                    <p className="ct__tagline">Right People. Right Opportunity. Right Growth.</p>
                    <h2 className="ct__title">
                        Let&apos;s Talk About Your <em>Next Hire</em>
                    </h2>
                    <p className="ct__sub">Need staff for your hospital or organisation? Leave your details and we will call you back.</p>
                </div>

                {/* ---------- split card ---------- */}
                <div className="ct__card ct-reveal" style={{ "--d": "0.12s" }}>
                    {/* LEFT: info */}
                    <aside className="ct__info" ref={infoRef} onMouseMove={onMove}>
                        <span className="ct__ring ct__ring--1" aria-hidden="true" />
                        <span className="ct__ring ct__ring--2" aria-hidden="true" />

                        <h3>Contact Details</h3>
                        <p className="ct__infoText">Walk in, call or write to us. We are always happy to help.</p>

                        <ul className="ct__list">
                            <li>
                                <a className="ct__row" href={mapUrl(INFO.address)} target="_blank" rel="noopener noreferrer">
                                    <span className="ct__rowIcon">
                                        <FaMapMarkerAlt />
                                    </span>
                                    <span className="ct__rowBody">
                                        <small>Registered Office</small>
                                        <strong>{INFO.address}</strong>
                                        <em>Open in Google Maps</em>
                                    </span>
                                    <FaArrowRight className="ct__rowArrow" />
                                </a>
                            </li>

                            <li>
                                <a className="ct__row" href={mapUrl(INFO.corporate)} target="_blank" rel="noopener noreferrer">
                                    <span className="ct__rowIcon">
                                        <FaBuilding />
                                    </span>
                                    <span className="ct__rowBody">
                                        <small>Corporate Office</small>
                                        <strong>{INFO.corporate}</strong>
                                        <em>Open in Google Maps</em>
                                    </span>
                                    <FaArrowRight className="ct__rowArrow" />
                                </a>
                            </li>

                            <li>
                                <a className="ct__row" href={`tel:${INFO.phoneTel}`}>
                                    <span className="ct__rowIcon">
                                        <FaPhoneAlt />
                                    </span>
                                    <span className="ct__rowBody">
                                        <small>Call us</small>
                                        <strong>{INFO.phoneShow}</strong>
                                        <em>Tap to call</em>
                                    </span>
                                    <FaArrowRight className="ct__rowArrow" />
                                </a>
                            </li>

                            <li>
                                <a className="ct__row" href={`mailto:${INFO.email}`}>
                                    <span className="ct__rowIcon">
                                        <FaEnvelope />
                                    </span>
                                    <span className="ct__rowBody">
                                        <small>Email us</small>
                                        <strong>{INFO.email}</strong>
                                        <em>Tap to write</em>
                                    </span>
                                    <FaArrowRight className="ct__rowArrow" />
                                </a>
                            </li>

                            <li>
                                <div className="ct__row ct__row--static">
                                    <span className="ct__rowIcon">
                                        <FaClock />
                                    </span>
                                    <span className="ct__rowBody">
                                        <small>Working hours</small>
                                        <strong>{INFO.timing}</strong>
                                        <span className={`ct__status ${status.open ? "is-open" : ""}`}>
                                            <i /> {status.text}
                                        </span>
                                    </span>
                                </div>
                            </li>
                        </ul>

                        {/* <div className="ct__social">
                            <span>Follow us</span>
                            <div>
                                {SOCIALS.map((s) => (
                                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                                        {s.icon}
                                    </a>
                                ))}
                            </div>
                        </div> */}
                    </aside>

                    {/* RIGHT: form */}
                    <div className="ct__formWrap">
                        <h3>Send Us a Message</h3>
                        <p className="ct__formNote">
                            Fields marked with <b>*</b> are required.
                        </p>

                        <Formik initialValues={initialValues} validationSchema={schema} onSubmit={onSubmit}>
                            {({ isSubmitting }) => (
                                <Form className="ct__form" noValidate>
                                    <div className="ct__two">
                                        <Field name="name" label="Your Name" icon={<FaUser />} required autoComplete="name" />
                                        <Field
                                            name="mobile"
                                            type="tel"
                                            inputMode="tel"
                                            label="Mobile Number"
                                            icon={<FaMobileAlt />}
                                            required
                                            autoComplete="tel"
                                            maxLength={16}
                                            sanitize={(v) => v.replace(/[^\d+\s-]/g, "")}
                                        />
                                    </div>

                                    <div className="ct__two">
                                        <Field name="email" type="email" label="Email Address" icon={<FaEnvelope />} autoComplete="email" />
                                        <Field
                                            name="company"
                                            label="Company / Hospital Name"
                                            icon={<FaBuilding />}
                                            autoComplete="organization"
                                        />
                                    </div>

                                    <Field name="message" label="Your Message" icon={<FaCommentDots />} textarea maxLength={500} />

                                    <button type="submit" className="ct__submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <span className="ct__spinner" /> Sending...
                                            </>
                                        ) : (
                                            <>
                                                Send Message <FaPaperPlane />
                                            </>
                                        )}
                                    </button>

                                    <p className="ct__privacy">Your details are only used to get back to you.</p>
                                </Form>
                            )}
                        </Formik>

                        <div className="ct__job">
                            <div>
                                <strong>Looking for a job?</strong>
                                <span>Register once and we will match you with suitable openings.</span>
                            </div>
                            <button type="button" onClick={onRegisterClick}>
                                <FaUserPlus /> Register as Candidate
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <ToastContainer
                containerId="contact"
                enableMultiContainer
                position="top-center"
                autoClose={4500}
                hideProgressBar={false}
                closeOnClick
                pauseOnHover
                toastClassName="ct-toast"
            />
        </section>
    );
};

export default Contact;