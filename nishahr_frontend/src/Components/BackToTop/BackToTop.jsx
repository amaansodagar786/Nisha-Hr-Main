import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowUp, FaWhatsapp } from "react-icons/fa";
import "./BackToTop.scss";

/* WhatsApp: number (with country code, no + or spaces) and the first message */
const WHATSAPP_NUMBER = "918980007848";
const WHATSAPP_TEXT = "Hello Nisha HR Solutions, I would like to know more about your services.";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;

export default function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            // show after ~50% of viewport height scrolled
            setVisible(window.scrollY > window.innerHeight * 0.5);
        };
        onScroll(); // set correct state on mount (e.g. refresh mid-page)
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const scrollToTop = (e) => {
        e.preventDefault();
        if (typeof window !== "undefined" && window.lenis) {
            window.lenis.scrollTo(0, { duration: 1.2 });
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    return (
        <div className="js-fab">
            {/* WhatsApp: always visible, sits above the back to top button */}
            <motion.a
                layout="position"
                className="js-btn js-wa"
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.8, ease: "easeOut" }}
            >
                <span className="js-wa__pulse" aria-hidden="true" />
                <svg className="js-btn__ring" viewBox="0 0 44 44" aria-hidden="true">
                    <circle cx="22" cy="22" r="20.5" />
                </svg>
                <FaWhatsapp className="js-btn__icon js-wa__icon" />
                <span className="js-wa__tip">Chat on WhatsApp</span>
            </motion.a>

            {/* Back to top: appears after scrolling */}
            <AnimatePresence>
                {visible && (
                    <motion.button
                        className="js-btn js-backtotop"
                        onClick={scrollToTop}
                        aria-label="Back to top"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                    >
                        <svg className="js-btn__ring" viewBox="0 0 44 44" aria-hidden="true">
                            <circle cx="22" cy="22" r="20.5" />
                        </svg>
                        <FaArrowUp className="js-btn__icon" />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
}