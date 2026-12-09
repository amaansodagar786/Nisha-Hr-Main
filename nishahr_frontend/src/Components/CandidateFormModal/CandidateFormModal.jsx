import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Formik, useField } from "formik";
import * as Yup from "yup";
import {
    FaTimes,
    FaUser,
    FaMobileAlt,
    FaEnvelope,
    FaMapMarkerAlt,
    FaBuilding,
    FaBriefcase,
    FaRupeeSign,
    FaClock,
    FaChevronDown,
    FaUserMd,
    FaUserNurse,
    FaFlask,
    FaStethoscope,
    FaUserTie,
    FaEllipsisH,
    FaCloudUploadAlt,
    FaFilePdf,
    FaFileWord,
    FaCheck,
    FaArrowRight,
    FaArrowLeft,
    FaPhoneAlt,
    FaLock,
    FaPaperPlane,
    FaExclamationCircle,
} from "react-icons/fa";
import { RiHeartPulseFill } from "react-icons/ri";
import "./CandidateFormModal.scss";

/* ------------------------------------------------------------------ */
/* CONFIG                                                              */
/* ------------------------------------------------------------------ */
/* set VITE_API_URL in the .env file of the frontend */
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const PHONE_SHOW = "+91 89800 07848";
const PHONE_TEL = "+918980007848";
const MAX_MB = 5;
const OK_EXT = ["pdf", "doc", "docx"];

/* friendly message for every kind of failure */
const getErrorMessage = (err) => {
    if (err?.response?.data?.message) return err.response.data.message; /* message sent by our backend */
    if (err?.code === "ECONNABORTED") return "The server is taking too long to respond. Please try again.";
    if (err?.request) return "Could not reach the server. Please check your internet connection and try again.";
    return `Something went wrong. Please try again, or call us on ${PHONE_SHOW}.`;
};

const getExt = (name = "") => name.split(".").pop().toLowerCase();
const fmtSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

const STEPS = [
    {
        title: "About you",
        short: "Personal details",
        sub: "The basics, so we know how to reach you.",
        fields: ["fullName", "mobile", "email", "currentLocation", "preferredLocation"],
    },
    {
        title: "Your experience",
        short: "Work experience",
        sub: "Where you have worked so far. Skip whatever does not apply.",
        fields: ["employer", "designation", "expYears", "expMonths", "expectedSalary", "noticePeriod"],
    },
    {
        title: "What are you looking for?",
        short: "Role and resume",
        sub: "Pick the roles you want and add your resume if you have one.",
        fields: ["roles", "skills", "resume", "consent"],
    },
];
const LAST = STEPS.length - 1;

const ROLES = [
    { id: "Doctor", icon: <FaUserMd /> },
    { id: "Nurse", icon: <FaUserNurse /> },
    { id: "Lab Technician", icon: <FaFlask /> },
    { id: "Paramedical", icon: <FaStethoscope /> },
    { id: "Hospital Admin", icon: <FaUserTie /> },
    { id: "Other", icon: <FaEllipsisH /> },
];
const LOCATIONS = ["Vadodara", "Ahmedabad", "Others"];
const NOTICE = ["Immediate", "15 days", "30 days", "60 days", "90 days"];

const initialValues = {
    fullName: "",
    mobile: "",
    email: "",
    currentLocation: "",
    preferredLocation: "",
    fresher: false,
    employer: "",
    designation: "",
    expYears: "",
    expMonths: "",
    expectedSalary: "",
    noticePeriod: "",
    roles: [],
    skills: "",
    resume: null,
    consent: false,
    website: "" /* honeypot, real users never fill this */,
};

/* ------------------------------------------------------------------ */
/* VALIDATION  (required: name, mobile, at least 1 role, consent)      */
/* ------------------------------------------------------------------ */
const toNumber = (v, orig) => (orig === "" || orig === null ? undefined : v);

const schema = Yup.object({
    fullName: Yup.string().trim().min(2, "Please enter at least 2 characters").required("Please tell us your name"),
    mobile: Yup.string()
        .required("Please enter your mobile number")
        .test("valid-mobile", "Enter a valid 10-digit mobile number", (v) => /^(\+?91)?[6-9]\d{9}$/.test((v || "").replace(/[\s-]/g, ""))),
    email: Yup.string().trim().email("That email doesn't look right"),
    currentLocation: Yup.string().trim().max(60, "Keep it under 60 characters"),
    preferredLocation: Yup.string(),
    employer: Yup.string().trim().max(80, "Keep it under 80 characters"),
    designation: Yup.string().trim().max(80, "Keep it under 80 characters"),
    expYears: Yup.number().transform(toNumber).typeError("Numbers only").min(0, "Can't be negative").max(50, "Max 50 years"),
    expMonths: Yup.number().transform(toNumber).typeError("Numbers only").min(0, "Can't be negative").max(11, "0 to 11"),
    expectedSalary: Yup.string().trim().max(30, "Keep it under 30 characters"),
    noticePeriod: Yup.string(),
    roles: Yup.array().min(1, "Pick at least one role"),
    skills: Yup.string().trim().max(300, "Keep it under 300 characters"),
    resume: Yup.mixed()
        .nullable()
        .test("type", "Please upload a PDF, DOC or DOCX file", (f) => !f || OK_EXT.includes(getExt(f.name)))
        .test("size", `File is too big. Maximum size is ${MAX_MB} MB`, (f) => !f || f.size <= MAX_MB * 1024 * 1024),
    consent: Yup.boolean().oneOf([true], "Please tick this box to continue"),
});

/* ------------------------------------------------------------------ */
/* small field components                                              */
/* ------------------------------------------------------------------ */
const TextField = ({ label, icon, required, textarea, maxLength, sanitize, ...props }) => {
    const [field, meta, helpers] = useField(props);
    const error = meta.touched && meta.error;
    const Tag = textarea ? "textarea" : "input";
    const onChange = sanitize ? (e) => helpers.setValue(sanitize(e.target.value)) : field.onChange;

    return (
        <div className={`cm-field ${textarea ? "cm-field--area" : ""} ${error ? "has-error" : ""} ${props.disabled ? "is-disabled" : ""}`}>
            <span className="cm-field__icon">{icon}</span>
            <Tag
                {...field}
                {...props}
                onChange={onChange}
                id={`cm-${props.name}`}
                placeholder=" "
                maxLength={maxLength}
                aria-invalid={!!error}
            />
            <label htmlFor={`cm-${props.name}`}>
                {label}
                {required && <b> *</b>}
            </label>
            {textarea && (
                <small className="cm-field__count">
                    {field.value.length}/{maxLength}
                </small>
            )}
            {error && (
                <span className="cm-field__error" role="alert">
                    {meta.error}
                </span>
            )}
        </div>
    );
};

const SelectField = ({ label, icon, options, ...props }) => {
    const [field] = useField(props);
    return (
        <div className={`cm-field cm-field--select ${props.disabled ? "is-disabled" : ""}`}>
            <span className="cm-field__icon">{icon}</span>
            <select {...field} {...props} id={`cm-${props.name}`}>
                <option value="">Select</option>
                {options.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>
            <label htmlFor={`cm-${props.name}`}>{label}</label>
            <FaChevronDown className="cm-field__chev" />
        </div>
    );
};

const LocationChips = () => {
    const [field, , helpers] = useField("preferredLocation");
    return (
        <div className="cm-group">
            <span className="cm-group__label">Preferred work location</span>
            <div className="cm-chips">
                {LOCATIONS.map((l) => (
                    <button
                        type="button"
                        key={l}
                        className={`cm-chip ${field.value === l ? "is-on" : ""}`}
                        aria-pressed={field.value === l}
                        onClick={() => helpers.setValue(field.value === l ? "" : l)}
                    >
                        <FaMapMarkerAlt /> {l}
                    </button>
                ))}
            </div>
        </div>
    );
};

const RoleTiles = () => {
    const [field, meta, helpers] = useField("roles");
    const error = meta.touched && meta.error;

    const toggle = (id) => {
        const has = field.value.includes(id);
        helpers.setValue(has ? field.value.filter((r) => r !== id) : [...field.value, id]);
        helpers.setTouched(true, false);
    };

    return (
        <div className={`cm-group ${error ? "has-error" : ""}`}>
            <span className="cm-group__label">
                Roles you are interested in <b>*</b>
            </span>
            <div className="cm-tiles">
                {ROLES.map((r) => {
                    const on = field.value.includes(r.id);
                    return (
                        <button
                            type="button"
                            key={r.id}
                            className={`cm-tile ${on ? "is-on" : ""}`}
                            aria-pressed={on}
                            onClick={() => toggle(r.id)}
                        >
                            <span className="cm-tile__icon">{r.icon}</span>
                            <span className="cm-tile__label">{r.id}</span>
                            <i className="cm-tile__tick">
                                <FaCheck />
                            </i>
                        </button>
                    );
                })}
            </div>
            {error && (
                <span className="cm-field__error" role="alert">
                    {meta.error}
                </span>
            )}
        </div>
    );
};

const ResumeDrop = () => {
    const [field, meta, helpers] = useField("resume");
    const [drag, setDrag] = useState(false);
    const inputRef = useRef(null);
    const file = field.value;
    const error = file && meta.error;

    const take = (f) => {
        if (!f) return;
        helpers.setValue(f);
        helpers.setTouched(true, false);
    };

    const remove = (e) => {
        e.stopPropagation();
        helpers.setValue(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <div className={`cm-group ${error ? "has-error" : ""}`}>
            <span className="cm-group__label">
                Resume <small>(optional, PDF / DOC / DOCX, max {MAX_MB} MB)</small>
            </span>

            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                hidden
                onChange={(e) => take(e.target.files[0])}
            />

            {!file ? (
                <div
                    className={`cm-drop ${drag ? "is-drag" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current && inputRef.current.click()}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), inputRef.current.click())}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDrag(true);
                    }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDrag(false);
                        take(e.dataTransfer.files[0]);
                    }}
                >
                    <span className="cm-drop__icon">
                        <FaCloudUploadAlt />
                    </span>
                    <strong>
                        <span className="cm-drop__desk">Drag your resume here or </span>
                        <u>browse</u>
                    </strong>
                    <small>We only share it with relevant hospitals</small>
                </div>
            ) : (
                <div className={`cm-file ${error ? "is-bad" : ""}`}>
                    <span className="cm-file__icon">{getExt(file.name) === "pdf" ? <FaFilePdf /> : <FaFileWord />}</span>
                    <span className="cm-file__info">
                        <strong>{file.name}</strong>
                        <small>{fmtSize(file.size)}</small>
                    </span>
                    <button type="button" className="cm-file__remove" onClick={remove} aria-label="Remove file">
                        <FaTimes />
                    </button>
                </div>
            )}

            {error && (
                <span className="cm-field__error" role="alert">
                    {meta.error}
                </span>
            )}
        </div>
    );
};

const Consent = () => {
    const [field, meta] = useField({ name: "consent", type: "checkbox" });
    const error = meta.touched && meta.error;
    return (
        <div className={`cm-consent ${error ? "has-error" : ""}`}>
            <label>
                <input type="checkbox" {...field} />
                <span className="cm-consent__box">
                    <FaCheck />
                </span>
                <span className="cm-consent__text">
                    I authorise Nisha HR Solutions to use my details to find me suitable job opportunities. <b>*</b>
                </span>
            </label>
            {error && (
                <span className="cm-field__error" role="alert">
                    {meta.error}
                </span>
            )}
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* MODAL                                                               */
/* ------------------------------------------------------------------ */
const CandidateFormModal = ({ open, onClose, onSubmit }) => {
    const [step, setStep] = useState(0);
    const [dir, setDir] = useState("fwd");
    const [done, setDone] = useState(false);
    const [doneName, setDoneName] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [session, setSession] = useState(0);
    const [shake, setShake] = useState(false);

    const dialogRef = useRef(null);
    const bodyRef = useRef(null);
    const lastFocus = useRef(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    /* open: lock page scroll, pause Lenis, Esc to close, keep Tab inside, restore focus */
    useEffect(() => {
        if (!open) return undefined;

        lastFocus.current = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        if (window.lenis) window.lenis.stop(); /* freeze the background smooth scroll */
        const t = setTimeout(() => dialogRef.current && dialogRef.current.focus(), 60);

        const onKey = (e) => {
            if (e.key === "Escape") closeRef.current && closeRef.current();
            if (e.key === "Tab" && dialogRef.current) {
                const items = dialogRef.current.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]):not([hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
                );
                if (!items.length) return;
                const first = items[0];
                const last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener("keydown", onKey);

        return () => {
            clearTimeout(t);
            document.body.style.overflow = prevOverflow;
            if (window.lenis) window.lenis.start(); /* resume background smooth scroll */
            document.removeEventListener("keydown", onKey);
            if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
        };
    }, [open]);

    /* after it closes, reset everything for the next visitor */
    useEffect(() => {
        if (open) return undefined;
        const t = setTimeout(() => {
            setSession((s) => s + 1);
            setStep(0);
            setDone(false);
            setSubmitError("");
        }, 500);
        return () => clearTimeout(t);
    }, [open]);

    /* each new step starts at the top */
    useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTo({ top: 0 });
    }, [step]);

    /* validate only the fields of the current step, returns true when they are fine */
    const validateStep = async (f) => {
        const errs = await f.validateForm();
        const keys = STEPS[step].fields;
        const touched = { ...f.touched };
        keys.forEach((k) => (touched[k] = true));
        f.setTouched(touched, false);

        if (keys.some((k) => errs[k])) {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            requestAnimationFrame(() => {
                const bad =
                    dialogRef.current &&
                    dialogRef.current.querySelector('[aria-invalid="true"], .cm-group.has-error button, .cm-consent.has-error input');
                if (bad) bad.focus();
            });
            return false;
        }
        return true;
    };

    const next = async (f) => {
        if (await validateStep(f)) {
            setDir("fwd");
            setStep((s) => s + 1);
        }
    };

    const finish = async (f) => {
        if (await validateStep(f)) f.submitForm();
    };

    const back = () => {
        setDir("back");
        setStep((s) => Math.max(0, s - 1));
    };

    /* final submit */
    const submit = async (values, { setSubmitting }) => {
        setSubmitError("");

        /* bots fill the hidden field: pretend success, send nothing */
        if (values.website) {
            setDone(true);
            setSubmitting(false);
            return;
        }

        const fd = new FormData();
        Object.entries(values).forEach(([k, v]) => {
            if (k === "website") return;
            if (k === "resume") {
                if (v) fd.append("resume", v);
            } else if (Array.isArray(v)) {
                fd.append(k, v.join(", "));
            } else {
                fd.append(k, v === null || v === undefined ? "" : String(v));
            }
        });

        try {
            if (onSubmit) {
                /* optional override from the parent */
                await onSubmit(fd, values);
            } else {
                /* do not set Content-Type by hand, the browser adds it with the file boundary */
                await axios.post(`${API_URL}/candidate`, fd, { timeout: 60000 });
            }
            setDoneName(values.fullName.trim().split(" ")[0]);
            setDone(true);
        } catch (err) {
            setSubmitError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className={`cm ${open ? "is-open" : ""}`}
            aria-hidden={!open}
            onMouseDown={(e) => e.target === e.currentTarget && onClose && onClose()}
        >
            <div className="cm__dialog" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="cm-title" tabIndex={-1}>
                {/* ================= SIDE (desktop) ================= */}
                <aside className="cm__side">
                    <div className="cm__logo">
                        <span className="cm__logoMark">
                            <RiHeartPulseFill />
                        </span>
                        <span className="cm__logoText">
                            <strong>NISHA</strong>
                            <small>HR Solutions</small>
                        </span>
                    </div>

                    <p className="cm__script">Right People. Right Opportunity. Right Growth.</p>

                    <ol className="cm__steps">
                        {STEPS.map((s, i) => {
                            const isDone = done || i < step;
                            const isNow = !done && i === step;
                            return (
                                <li key={s.title} className={`${isDone ? "is-done" : ""} ${isNow ? "is-now" : ""}`}>
                                    <span className="cm__node">{isDone ? <FaCheck /> : i + 1}</span>
                                    <span className="cm__stepText">
                                        <strong>{s.short}</strong>
                                        <small>{i === 0 ? "1 minute" : i === 1 ? "optional" : "almost done"}</small>
                                    </span>
                                </li>
                            );
                        })}
                    </ol>

                    <div className="cm__sideFoot">
                        <p>
                            <FaLock /> Your details are shared only with hospitals that are relevant to you.
                        </p>
                        <a href={`tel:${PHONE_TEL}`}>
                            <FaPhoneAlt /> {PHONE_SHOW}
                        </a>
                    </div>
                </aside>

                {/* ================= MAIN ================= */}
                <div className="cm__main">
                    <button type="button" className="cm__close" onClick={onClose} aria-label="Close">
                        <FaTimes />
                    </button>

                    {/* mobile progress bar */}
                    <div className="cm__prog" aria-hidden="true">
                        {STEPS.map((s, i) => (
                            <span key={s.title} className={done || i <= step ? "is-on" : ""} />
                        ))}
                    </div>

                    {done ? (
                        <div className="cm__done" data-lenis-prevent>
                            <svg className="cm__tick" viewBox="0 0 120 120" aria-hidden="true">
                                <circle cx="60" cy="60" r="52" />
                                <path d="M37 62 L54 79 L84 42" />
                            </svg>
                            <h2 id="cm-title">You&apos;re registered{doneName ? `, ${doneName}` : ""}.</h2>
                            <p>
                                Thank you for sharing your details. When a suitable opening comes up at one of our hospital partners, we
                                will call you.
                            </p>
                            <div className="cm__doneBox">
                                <FaPhoneAlt /> Questions? Call <a href={`tel:${PHONE_TEL}`}>{PHONE_SHOW}</a>
                            </div>
                            <button type="button" className="cm__btn cm__btn--gold" onClick={onClose}>
                                Back to Website
                            </button>
                        </div>
                    ) : (
                        <Formik key={session} initialValues={initialValues} validationSchema={schema} onSubmit={submit}>
                            {(f) => (
                                <form
                                    className={`cm__form ${shake ? "is-shake" : ""}`}
                                    noValidate
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        if (step < LAST) next(f);
                                        else finish(f);
                                    }}
                                >
                                    <div className="cm__head">
                                        <span className="cm__stepNo">
                                            Step {step + 1} of {STEPS.length}
                                        </span>
                                        <h2 id="cm-title">{STEPS[step].title}</h2>
                                        <p>{STEPS[step].sub}</p>
                                    </div>

                                    {/* data-lenis-prevent: Lenis ignores wheel/touch here, so this area scrolls natively */}
                                    <div className="cm__body" ref={bodyRef} data-lenis-prevent>
                                        <div className={`cm__step cm__step--${dir}`} key={step}>
                                            {/* ---------- STEP 1 ---------- */}
                                            {step === 0 && (
                                                <>
                                                    <div className="cm__two">
                                                        <TextField
                                                            name="fullName"
                                                            label="Full Name"
                                                            icon={<FaUser />}
                                                            required
                                                            autoComplete="name"
                                                        />
                                                        <TextField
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
                                                    <TextField
                                                        name="email"
                                                        type="email"
                                                        label="Email Address"
                                                        icon={<FaEnvelope />}
                                                        autoComplete="email"
                                                    />
                                                    <TextField
                                                        name="currentLocation"
                                                        label="Current Location (city)"
                                                        icon={<FaMapMarkerAlt />}
                                                        autoComplete="address-level2"
                                                    />
                                                    <LocationChips />
                                                </>
                                            )}

                                            {/* ---------- STEP 2 ---------- */}
                                            {step === 1 && (
                                                <>
                                                    <label className="cm-switch">
                                                        <input
                                                            type="checkbox"
                                                            checked={f.values.fresher}
                                                            onChange={(e) => {
                                                                const on = e.target.checked;
                                                                f.setFieldValue("fresher", on);
                                                                if (on) {
                                                                    [
                                                                        "employer",
                                                                        "designation",
                                                                        "expYears",
                                                                        "expMonths",
                                                                        "expectedSalary",
                                                                        "noticePeriod",
                                                                    ].forEach((k) => f.setFieldValue(k, "", false));
                                                                }
                                                            }}
                                                        />
                                                        <span className="cm-switch__track">
                                                            <i />
                                                        </span>
                                                        <span className="cm-switch__text">
                                                            I am a fresher
                                                            <small>No work experience yet</small>
                                                        </span>
                                                    </label>

                                                    <div className="cm__two">
                                                        <TextField
                                                            name="employer"
                                                            label="Current / Last Employer"
                                                            icon={<FaBuilding />}
                                                            disabled={f.values.fresher}
                                                        />
                                                        <TextField
                                                            name="designation"
                                                            label="Designation"
                                                            icon={<FaBriefcase />}
                                                            disabled={f.values.fresher}
                                                        />
                                                    </div>

                                                    <div className="cm__two cm__two--keep">
                                                        <TextField
                                                            name="expYears"
                                                            label="Experience (years)"
                                                            icon={<FaClock />}
                                                            inputMode="numeric"
                                                            maxLength={2}
                                                            disabled={f.values.fresher}
                                                            sanitize={(v) => v.replace(/\D/g, "")}
                                                        />
                                                        <TextField
                                                            name="expMonths"
                                                            label="Months"
                                                            icon={<FaClock />}
                                                            inputMode="numeric"
                                                            maxLength={2}
                                                            disabled={f.values.fresher}
                                                            sanitize={(v) => v.replace(/\D/g, "")}
                                                        />
                                                    </div>

                                                    <div className="cm__two">
                                                        <TextField
                                                            name="expectedSalary"
                                                            label="Expected Salary (per month)"
                                                            icon={<FaRupeeSign />}
                                                            disabled={f.values.fresher}
                                                        />
                                                        <SelectField
                                                            name="noticePeriod"
                                                            label="Notice Period"
                                                            icon={<FaClock />}
                                                            options={NOTICE}
                                                            disabled={f.values.fresher}
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {/* ---------- STEP 3 ---------- */}
                                            {step === 2 && (
                                                <>
                                                    <RoleTiles />
                                                    <TextField
                                                        name="skills"
                                                        label="Key skills (optional)"
                                                        icon={<FaStethoscope />}
                                                        textarea
                                                        maxLength={300}
                                                    />
                                                    <ResumeDrop />
                                                    <Consent />

                                                    {/* honeypot */}
                                                    <div className="cm-hp" aria-hidden="true">
                                                        <label htmlFor="cm-website">Website</label>
                                                        <input
                                                            id="cm-website"
                                                            name="website"
                                                            type="text"
                                                            tabIndex={-1}
                                                            autoComplete="off"
                                                            value={f.values.website}
                                                            onChange={f.handleChange}
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <div className="cm__foot">
                                        {submitError && (
                                            <p className="cm__error" role="alert">
                                                <FaExclamationCircle /> {submitError}
                                            </p>
                                        )}

                                        <div className="cm__actions">
                                            {step > 0 && (
                                                <button
                                                    type="button"
                                                    className="cm__btn cm__btn--ghost"
                                                    onClick={back}
                                                    disabled={f.isSubmitting}
                                                >
                                                    <FaArrowLeft /> Back
                                                </button>
                                            )}

                                            {step < LAST ? (
                                                <button type="button" className="cm__btn cm__btn--gold" onClick={() => next(f)}>
                                                    Continue <FaArrowRight />
                                                </button>
                                            ) : (
                                                <button type="submit" className="cm__btn cm__btn--gold" disabled={f.isSubmitting}>
                                                    {f.isSubmitting ? (
                                                        <>
                                                            <span className="cm__spinner" /> Sending...
                                                        </>
                                                    ) : (
                                                        <>
                                                            Submit Registration <FaPaperPlane />
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            )}
                        </Formik>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CandidateFormModal;