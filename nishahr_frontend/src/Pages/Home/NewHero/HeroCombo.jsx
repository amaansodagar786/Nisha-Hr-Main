import React from "react";
import { HeroBg, HeroBadge, RotatingWord, HeroActions, HeroStats, EcgLine, Skyline, MatchBoard } from "./HeroParts";
import "./HeroCombo.scss";

/* Hero 1: Live matching board + heartbeat line + rotating word + skyline */
const HeroCombo = ({ onRegisterClick }) => (
    <section className="hp-hero hc" id="home">
        <HeroBg />
        <EcgLine className="hc__ecg" />
        <Skyline />

        <div className="hp-wrap hc__grid">
            <div className="hc__copy">
                <HeroBadge />

                <h1 className="hp-title">
                    <span className="hp-line">
                        <span style={{ "--d": "0.25s" }}>We Hire Skilled</span>
                    </span>
                    <span className="hp-line">
                        <span style={{ "--d": "0.4s" }}>
                            <RotatingWord />
                        </span>
                    </span>
                    <span className="hp-line">
                        <span style={{ "--d": "0.55s" }}>For Every Hospital.</span>
                    </span>
                </h1>

                <p className="hp-text hp-fade" style={{ "--d": "0.75s" }}>
                    Nisha HR Solutions connects leading hospitals and clinics with qualified medical and administrative
                    professionals, quickly, reliably and with complete transparency.
                </p>

                {/* <HeroActions onRegisterClick={onRegisterClick} /> */}
            </div>

            <div className="hc__board">
                <MatchBoard />
            </div>

            <div className="hc__stats">
                <HeroStats />
            </div>
        </div>
    </section>
);

export default HeroCombo;