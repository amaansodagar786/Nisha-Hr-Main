const { COMPANY, escapeHtml, formatBytes, formatIST } = require("../config/mailer");

/* ------------------------------------------------------------------ */
/* Plain, professional email layout (table based, works in Gmail,      */
/* Outlook and phones). Simple colours: navy text, one gold line.      */
/* ------------------------------------------------------------------ */
const FONT = "Arial, Helvetica, sans-serif";
const NAVY = "#0b2a5b";
const GOLD = "#c9a227";
const TEXT = "#1f2937";
const GREY = "#6b7280";
const LINE = "#e5e8ee";

const F = (size, color = TEXT, extra = "") =>
    `font-family:${FONT};font-size:${size}px;line-height:1.55;color:${color};${extra}`;

const nl2br = (value) => escapeHtml(value).replace(/\r?\n/g, "<br>");
const cleanTel = (v = "") => String(v).replace(/[^\d+]/g, "");
const link = (href, text) =>
    `<a href="${escapeHtml(href)}" style="color:${NAVY};text-decoration:underline;">${escapeHtml(text)}</a>`;
const hasValue = (v) => v !== undefined && v !== null && String(v).trim() !== "";

/* one "label : value" line */
const row = (label, value, { html = false } = {}) => {
    const shown = hasValue(value)
        ? html
            ? value
            : escapeHtml(value)
        : `<span style="color:#9ca3af;">Not provided</span>`;

    return `
      <tr>
        <td valign="top" width="36%" style="padding:9px 14px 9px 0;border-bottom:1px solid ${LINE};${F(13, GREY)}">${escapeHtml(label)}</td>
        <td valign="top" style="padding:9px 0;border-bottom:1px solid ${LINE};${F(14)}">${shown}</td>
      </tr>`;
};

/* a titled block of rows */
const section = (heading, rows) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;">
    <tr>
      <td colspan="2" style="padding:0 0 6px 0;border-bottom:1px solid ${NAVY};${F(13, NAVY, "font-weight:bold;")}">${escapeHtml(heading)}</td>
    </tr>
    ${rows}
  </table>`;

/* the visitor's free text message */
const messageBox = (text) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px 0;">
    <tr>
      <td style="padding:12px 16px;background:#f7f8fa;border-left:3px solid ${GOLD};${F(14)}">${nl2br(text)}</td>
    </tr>
  </table>`;

const paragraph = (html) => `<p style="margin:0 0 16px 0;${F(14)}">${html}</p>`;

/* outer frame */
const layout = ({ title, meta, body, footer }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f2f4f7;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f4f7;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #dde1e8;">
          <tr><td style="height:4px;line-height:4px;font-size:0;background:${GOLD};">&nbsp;</td></tr>

          <tr>
            <td style="padding:20px 28px 0 28px;${F(15, NAVY, "font-weight:bold;")}">${escapeHtml(COMPANY.name)}</td>
          </tr>

          <tr>
            <td style="padding:14px 28px 18px 28px;border-bottom:1px solid ${LINE};">
              <div style="${F(20, NAVY, "font-weight:bold;")}">${escapeHtml(title)}</div>
              <div style="margin-top:4px;${F(12.5, GREY)}">${meta}</div>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 28px 8px 28px;">${body}</td>
          </tr>

          <tr>
            <td style="padding:16px 28px;background:#f7f8fa;border-top:1px solid ${LINE};${F(12, GREY)}">${footer}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const metaLine = (ref, date) => `Reference ${escapeHtml(ref)} &nbsp;|&nbsp; ${escapeHtml(formatIST(date))} IST`;

const firstName = (full = "") => String(full).trim().split(/\s+/)[0] || "there";

/* "5 years 3 months" */
const experienceText = (years, months) => {
    const parts = [];
    if (hasValue(years)) parts.push(`${years} ${Number(years) === 1 ? "year" : "years"}`);
    if (hasValue(months)) parts.push(`${months} ${Number(months) === 1 ? "month" : "months"}`);
    return parts.join(" ");
};

/* the contact block at the bottom of the replies sent to visitors */
const companyContactBlock = () => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 8px 0;">
    <tr>
      <td style="padding:14px 16px;background:#f7f8fa;border:1px solid ${LINE};${F(13.5)}">
        <strong style="color:${NAVY};">${escapeHtml(COMPANY.name)}</strong><br>
        ${escapeHtml(COMPANY.address)}<br>
        Phone: ${link(`tel:${COMPANY.phoneTel}`, COMPANY.phoneShow)}<br>
        Working hours: ${escapeHtml(COMPANY.hours)}
      </td>
    </tr>
  </table>`;

const signOff = () =>
    `<p style="margin:20px 0 16px 0;${F(14)}">Regards,<br><strong>${escapeHtml(COMPANY.name)}</strong></p>`;

/* ================================================================== */
/* 1. CONTACT FORM  ->  mail to admin                                  */
/* ================================================================== */
const adminContactEmail = (d) => {
    const subject = `New website enquiry: ${d.name} (${d.ref})`;

    const body =
        section(
            "Sender details",
            row("Name", d.name) +
            row("Mobile", d.mobile ? link(`tel:${cleanTel(d.mobile)}`, d.mobile) : "", { html: true }) +
            row("Email", d.email ? link(`mailto:${d.email}`, d.email) : "", { html: true }) +
            row("Company / Hospital", d.company)
        ) +
        (hasValue(d.message)
            ? `<div style="margin:0 0 8px 0;${F(13, NAVY, "font-weight:bold;")}">Message</div>${messageBox(d.message)}`
            : "") +
        (d.email ? paragraph(`You can reply to this email to respond to ${escapeHtml(firstName(d.name))} directly.`) : "");

    const html = layout({
        title: "New website enquiry",
        meta: metaLine(d.ref, d.receivedAt),
        body,
        footer: `Sent automatically from the contact form on the ${escapeHtml(COMPANY.name)} website.`
    });

    const text = [
        "NEW WEBSITE ENQUIRY",
        `Reference: ${d.ref}`,
        `Received: ${formatIST(d.receivedAt)} IST`,
        "",
        `Name: ${d.name}`,
        `Mobile: ${d.mobile}`,
        `Email: ${d.email || "Not provided"}`,
        `Company / Hospital: ${d.company || "Not provided"}`,
        d.message ? `\nMessage:\n${d.message}` : ""
    ].join("\n");

    return { subject, html, text };
};

/* ================================================================== */
/* 2. CONTACT FORM  ->  reply to the visitor (only if email given)     */
/* ================================================================== */
const userContactEmail = (d) => {
    const subject = `We have received your message (${d.ref})`;

    const body =
        paragraph(`Dear ${escapeHtml(firstName(d.name))},`) +
        paragraph(
            `Thank you for contacting ${escapeHtml(COMPANY.name)}. We have received your message and a member of our team will get back to you shortly.`
        ) +
        section("Your enquiry", row("Reference", d.ref) + row("Received on", `${formatIST(d.receivedAt)} IST`)) +
        (hasValue(d.message)
            ? `<div style="margin:0 0 8px 0;${F(13, NAVY, "font-weight:bold;")}">Your message</div>${messageBox(d.message)}`
            : "") +
        paragraph("If your matter is urgent, you are welcome to call us during working hours.") +
        companyContactBlock() +
        signOff();

    const html = layout({
        title: "We have received your message",
        meta: metaLine(d.ref, d.receivedAt),
        body,
        footer: "This is an automatic confirmation. Please do not share your reference number with anyone else."
    });

    const text = [
        `Dear ${firstName(d.name)},`,
        "",
        `Thank you for contacting ${COMPANY.name}. We have received your message and a member of our team will get back to you shortly.`,
        "",
        `Reference: ${d.ref}`,
        `Received on: ${formatIST(d.receivedAt)} IST`,
        "",
        `${COMPANY.name}`,
        COMPANY.address,
        `Phone: ${COMPANY.phoneShow}`,
        `Working hours: ${COMPANY.hours}`
    ].join("\n");

    return { subject, html, text };
};

/* ================================================================== */
/* 3. CANDIDATE FORM  ->  mail to admin (resume is attached)           */
/* ================================================================== */
const adminCandidateEmail = (d) => {
    const subject = `New candidate registration: ${d.fullName} (${d.ref})`;
    const fresher = d.fresher === "true";

    const experienceRows = fresher
        ? row("Experience", "Fresher")
        : row("Current / last employer", d.employer) +
        row("Designation", d.designation) +
        row("Total experience", experienceText(d.expYears, d.expMonths)) +
        row("Expected salary (per month)", d.expectedSalary) +
        row("Notice period", d.noticePeriod);

    const body =
        section(
            "Personal details",
            row("Full name", d.fullName) +
            row("Mobile", d.mobile ? link(`tel:${cleanTel(d.mobile)}`, d.mobile) : "", { html: true }) +
            row("Email", d.email ? link(`mailto:${d.email}`, d.email) : "", { html: true }) +
            row("Current location", d.currentLocation) +
            row("Preferred work location", d.preferredLocation)
        ) +
        section("Work experience", experienceRows) +
        section("Interested roles and skills", row("Roles", d.roles.join(", ")) + row("Key skills", d.skills ? nl2br(d.skills) : "", { html: true })) +
        section(
            "Resume and consent",
            row(
                "Resume",
                d.file ? `Attached: ${d.file.name} (${formatBytes(d.file.size)})` : "Not uploaded"
            ) + row("Consent", "Candidate agreed to be contacted for suitable job openings")
        ) +
        (d.email ? paragraph(`You can reply to this email to respond to ${escapeHtml(firstName(d.fullName))} directly.`) : "");

    const html = layout({
        title: "New candidate registration",
        meta: metaLine(d.ref, d.receivedAt),
        body,
        footer: `Sent automatically from the candidate registration form on the ${escapeHtml(COMPANY.name)} website.`
    });

    const text = [
        "NEW CANDIDATE REGISTRATION",
        `Reference: ${d.ref}`,
        `Received: ${formatIST(d.receivedAt)} IST`,
        "",
        "PERSONAL DETAILS",
        `Full name: ${d.fullName}`,
        `Mobile: ${d.mobile}`,
        `Email: ${d.email || "Not provided"}`,
        `Current location: ${d.currentLocation || "Not provided"}`,
        `Preferred work location: ${d.preferredLocation || "Not provided"}`,
        "",
        "WORK EXPERIENCE",
        fresher
            ? "Experience: Fresher"
            : [
                `Current / last employer: ${d.employer || "Not provided"}`,
                `Designation: ${d.designation || "Not provided"}`,
                `Total experience: ${experienceText(d.expYears, d.expMonths) || "Not provided"}`,
                `Expected salary (per month): ${d.expectedSalary || "Not provided"}`,
                `Notice period: ${d.noticePeriod || "Not provided"}`
            ].join("\n"),
        "",
        "INTERESTED ROLES AND SKILLS",
        `Roles: ${d.roles.join(", ")}`,
        `Key skills: ${d.skills || "Not provided"}`,
        "",
        `Resume: ${d.file ? `Attached: ${d.file.name} (${formatBytes(d.file.size)})` : "Not uploaded"}`,
        "Consent: Candidate agreed to be contacted for suitable job openings"
    ].join("\n");

    return { subject, html, text };
};

/* ================================================================== */
/* 4. CANDIDATE FORM  ->  reply to the candidate (only if email given) */
/* ================================================================== */
const userCandidateEmail = (d) => {
    const subject = `Your registration with ${COMPANY.name} (${d.ref})`;

    const body =
        paragraph(`Dear ${escapeHtml(firstName(d.fullName))},`) +
        paragraph(
            `Thank you for registering with ${escapeHtml(COMPANY.name)}. We have received your details${d.file ? " and your resume" : ""
            }.`
        ) +
        paragraph(
            `Our team will review your profile against the current openings with our hospital partners. If there is a suitable match, we will contact you on ${escapeHtml(
                d.mobile
            )}.`
        ) +
        section("Your registration", row("Reference", d.ref) + row("Received on", `${formatIST(d.receivedAt)} IST`)) +
        paragraph("If any of your details change, or you have a question, please call us during working hours.") +
        companyContactBlock() +
        signOff();

    const html = layout({
        title: "We have received your registration",
        meta: metaLine(d.ref, d.receivedAt),
        body,
        footer: "This is an automatic confirmation. Registration does not guarantee a job offer."
    });

    const text = [
        `Dear ${firstName(d.fullName)},`,
        "",
        `Thank you for registering with ${COMPANY.name}. We have received your details${d.file ? " and your resume" : ""}.`,
        `Our team will review your profile against the current openings with our hospital partners. If there is a suitable match, we will contact you on ${d.mobile}.`,
        "",
        `Reference: ${d.ref}`,
        `Received on: ${formatIST(d.receivedAt)} IST`,
        "",
        COMPANY.name,
        COMPANY.address,
        `Phone: ${COMPANY.phoneShow}`,
        `Working hours: ${COMPANY.hours}`
    ].join("\n");

    return { subject, html, text };
};

module.exports = {
    adminContactEmail,
    userContactEmail,
    adminCandidateEmail,
    userCandidateEmail
};