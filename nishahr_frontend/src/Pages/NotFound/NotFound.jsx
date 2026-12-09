import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FaHome, FaPhoneAlt, FaHeartbeat, FaStethoscope, FaUserMd, FaHospital } from "react-icons/fa";
import "./NotFound.scss";

const PHONE_SHOW = "+91 89800 07848";
const PHONE_TEL = "+918980007848";

const NotFound = () => {
    /* tab title for the 404, restored when the visitor leaves */
    useEffect(() => {
        const prev = document.title;
        document.title = "Page not found | Nisha HR Solutions";
        return () => {
            document.title = prev;
        };
    }, []);

    return (
        <main className="nf" id="not-found">
            <span className="nf__glow" aria-hidden="true" />

            {/* soft floating medical icons */}
            {/* <span className="nf__float nf__float--1" aria-hidden="true">
                <FaHeartbeat />
            </span>
            <span className="nf__float nf__float--2" aria-hidden="true">
                <FaStethoscope />
            </span>
            <span className="nf__float nf__float--3" aria-hidden="true">
                <FaUserMd />
            </span>
            <span className="nf__float nf__float--4" aria-hidden="true">
                <FaHospital />
            </span> */}

            <div className="nf__wrap">
                {/* 4 [heartbeat ring] 4 */}
                <div className="nf__digits" role="img" aria-label="Error 404">
                    <span className="nf__four nf__four--a">4</span>

                    <svg className="nf__zero" viewBox="0 0 200 200" aria-hidden="true">
                        <defs>
                            <linearGradient id="nfGold" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stopColor="#e6c65a" />
                                <stop offset="1" stopColor="#c9a227" />
                            </linearGradient>
                        </defs>
                        <circle className="nf__ringBase" cx="100" cy="100" r="82" />
                        <circle className="nf__ringDraw" cx="100" cy="100" r="82" pathLength="1" />
                        <path
                            className="nf__beat"
                            pathLength="1"
                            d="M30 100 H44 L52 100 L60 86 L68 100 H74 L80 108 L92 54 L104 136 L112 100 H170"
                        />
                        <circle className="nf__dot" cx="170" cy="100" r="5.5" />
                    </svg>

                    <span className="nf__four nf__four--b">4</span>
                </div>

                <h1 className="nf__title">
                    This page has <em>no pulse</em>
                </h1>
                <p className="nf__text">
                    The page you are looking for may have moved, or never existed. Let&apos;s get you back to the right place.
                </p>

                <div className="nf__btns">
                    <Link to="/" className="nf__btn nf__btn--gold">
                        <FaHome /> Back to Home
                    </Link>
                    <a href={`tel:${PHONE_TEL}`} className="nf__btn nf__btn--line">
                        <FaPhoneAlt /> {PHONE_SHOW}
                    </a>
                </div>

                <span className="nf__code">Error 404 &middot; Page not found</span>
            </div>
        </main>
    );
};

export default NotFound;