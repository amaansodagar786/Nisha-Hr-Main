const nodemailer = require("nodemailer");
const crypto = require("crypto");

/* ------------------------------------------------------------------ */
/* Company details used inside the emails                              */
/* ------------------------------------------------------------------ */
const COMPANY = {
    name: "Nisha HR Solutions",
    phoneShow: "+91 89800 07848",
    phoneTel: "+918980007848",
    address: "314, K P Land Mark, Vasna Bhayali Road, Vadodara",
    hours: "Mon - Sat, 9:30 AM - 6:00 PM"
};

/* ------------------------------------------------------------------ */
/* Transporter (Gmail for now), created once and reused                 */
/*                                                                      */
/* EMAIL_USER = the Gmail address                                       */
/* EMAIL_PASS = the 16 letter Google "App Password" (not the normal     */
/*              Gmail password), written without spaces                 */
/*                                                                      */
/* Later, to move to a Hostinger business email, only change .env:      */
/*   SMTP_HOST=smtp.hostinger.com                                       */
/*   EMAIL_USER=info@yourdomain.com  EMAIL_PASS=that mailbox password   */
/* ------------------------------------------------------------------ */
let transporter = null;

const getTransporter = () => {
    if (!transporter) {
        const port = Number(process.env.SMTP_PORT) || 465;

        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "smtp.gmail.com",
            port,
            secure: port === 465,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    return transporter;
};

// The same email that sends the mails also receives them
const getAdminEmail = () => process.env.EMAIL_USER;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Everything the visitor types is escaped before it goes into the HTML email
const escapeHtml = (value = "") =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

// Reference like CAND-261209-A1B2C3 (date in India time + random part)
const makeReference = (prefix) => {
    const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const yy = String(ist.getUTCFullYear()).slice(2);
    const mm = String(ist.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(ist.getUTCDate()).padStart(2, "0");
    const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `${prefix}-${yy}${mm}${dd}-${rand}`;
};

// e.g. 9 Dec 2026, 3:45 pm
const formatIST = (date = new Date()) =>
    date.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });

// Indian mobile: 10 digits starting 6-9, optional +91 / 91
const isValidMobile = (value = "") => /^(\+?91)?[6-9]\d{9}$/.test(String(value).replace(/[\s-]/g, ""));

const formatBytes = (bytes) =>
    bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

module.exports = {
    COMPANY,
    getTransporter,
    getAdminEmail,
    escapeHtml,
    makeReference,
    formatIST,
    isValidMobile,
    formatBytes
};