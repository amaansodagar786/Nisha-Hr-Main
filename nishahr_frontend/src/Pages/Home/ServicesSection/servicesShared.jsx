import { useEffect } from "react";
import {
    FaSearch,
    FaUsersCog,
    FaHandshake,
    FaChalkboardTeacher,
    FaUsers,
    FaUserMd,
    FaUserNurse,
    FaFlask,
    FaStethoscope,
    FaUserTie,
} from "react-icons/fa";

import recruitment from "../../../assets/services/recruitment.png";
import hrconsultancy from "../../../assets/services/hrconsultancy.png";
import outsourcing from "../../../assets/services/hrconsultancy.png"; // ← point to outsourcing.png
import training from "../../../assets/services/hrconsultancy.png";    // ← point to training.png
import manpower from "../../../assets/services/hrconsultancy.png";    // ← point to manpower.png

/* ------------------------------------------------------------------ */
/* CONTENT - dummy, replace with client's real info later              */
/* ------------------------------------------------------------------ */
export const SERVICES = [
    {
        id: "recruitment",
        icon: <FaSearch />,
        title: "Recruitment",
        sub: "Permanent & Contract",
        img: recruitment,
        text: "We find, screen and place the right people for your open roles, whether you need a permanent hire or a contract resource.",
        points: [
            "Targeted candidate sourcing",
            "Rigorous screening & assessment",
            "Smooth interview coordination",
            "Post-joining support",
        ],
        health: "For hospitals: doctors, nurses, paramedical and admin staff.",
    },
    {
        id: "consultancy",
        icon: <FaUsersCog />,
        title: "HR Consultancy",
        sub: "Policies & Processes",
        img: hrconsultancy,
        text: "We help you set up clear HR policies, processes and structures so your team runs smoothly and stays compliant.",
        points: [
            "HR policy & handbook design",
            "Process and SOP setup",
            "Compliance guidance",
            "Performance & appraisal frameworks",
        ],
        health: "For hospitals: staff policies, duty structures and credential checks.",
    },
    {
        id: "outsourcing",
        icon: <FaHandshake />,
        title: "HR Outsourcing",
        sub: "End-to-End Support",
        img: outsourcing,
        text: "Hand over the day-to-day HR work to us, from onboarding to payroll support, and stay focused on your core business.",
        points: [
            "Onboarding & exit formalities",
            "Attendance & payroll support",
            "Employee records management",
            "Statutory compliance support",
        ],
        health: "For hospitals: shift-based staff records and payroll coordination.",
    },
    {
        id: "training",
        icon: <FaChalkboardTeacher />,
        title: "Training & Development",
        sub: "Skills & Safety",
        img: training,
        text: "Practical training programs that build skills, confidence and safe working habits across your team.",
        points: [
            "Skill development programs",
            "Workplace safety training",
            "Communication & soft skills",
            "Induction programs",
        ],
        health: "For hospitals: patient-care etiquette, hygiene and safety training.",
    },
    {
        id: "manpower",
        icon: <FaUsers />,
        title: "Manpower Solutions",
        sub: "Staffing at Scale",
        img: manpower,
        text: "Need many people quickly? We supply trained contract and temporary staff, with replacement support if needed.",
        points: [
            "Bulk and urgent hiring",
            "Contract & temporary staff",
            "Rapid deployment",
            "Replacement support",
        ],
        health: "For hospitals: nursing, ward and support staff at short notice.",
    },
];

export const HEALTH_ROLES = [
    { icon: <FaUserMd />, label: "Doctors" },
    { icon: <FaUserNurse />, label: "Nurses" },
    { icon: <FaFlask />, label: "Lab Technicians" },
    { icon: <FaStethoscope />, label: "Paramedical Staff" },
    { icon: <FaUserTie />, label: "Hospital Admin" },
];

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */
export const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: "smooth" });
};

/* adds .is-in to every .sv-reveal inside ref when scrolled into view */
export const useReveal = (ref) => {
    useEffect(() => {
        const els = ref.current.querySelectorAll(".sv-reveal");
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
    }, [ref]);
};