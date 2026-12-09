// routes/candidate.js
const express = require("express");
const router = express.Router();
const path = require("path");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");
const {
    getTransporter,
    getAdminEmail,
    makeReference,
    isValidMobile,
    COMPANY
} = require("../config/mailer");
const { adminCandidateEmail, userCandidateEmail } = require("../utils/emailTemplates");

// Nothing is saved. We only receive the data and email it (with the resume) to the admin.

/* ------------------------------------------------------------------ */
/* Allowed values (same as the popup form on the website)              */
/* ------------------------------------------------------------------ */
const ROLES = ["Doctor", "Nurse", "Lab Technician", "Paramedical", "Hospital Admin", "Other"];
const LOCATIONS = ["Vadodara", "Ahmedabad", "Others"];
const NOTICE = ["Immediate", "15 days", "30 days", "60 days", "90 days"];

/* ------------------------------------------------------------------ */
/* Resume upload: kept in memory, max 5 MB, only PDF / DOC / DOCX      */
/* ------------------------------------------------------------------ */
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXT = [".pdf", ".doc", ".docx"];
const ALLOWED_MIME = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream" // some browsers send this for .doc / .docx
];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 30 },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || "").toLowerCase();
        if (!ALLOWED_EXT.includes(ext) || !ALLOWED_MIME.includes(file.mimetype)) {
            const err = new Error("Please upload a PDF, DOC or DOCX file");
            err.code = "INVALID_FILE_TYPE";
            return cb(err);
        }
        cb(null, true);
    }
});

// Runs multer and turns its errors into the same JSON shape as every other error
const uploadResume = (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
        if (!err) return next();

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ success: false, message: "Resume is too big. Maximum size is 5 MB." });
        }
        if (err.code === "INVALID_FILE_TYPE") {
            return res.status(400).json({ success: false, message: err.message });
        }
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ success: false, message: "Could not read the uploaded file. Please try again." });
        }
        return next(err);
    });
};

// Check the first bytes of the file really match its extension
const fileLooksReal = (file) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const b = file.buffer;
    if (!b || b.length < 4) return false;

    if (ext === ".pdf") return b.slice(0, 4).toString() === "%PDF";
    if (ext === ".docx") return b[0] === 0x50 && b[1] === 0x4b; // "PK" (zip)
    if (ext === ".doc") return b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0; // old Word format
    return false;
};

/* ------------------------------------------------------------------ */
/* Spam protection: max 6 registrations per hour from one IP           */
/* ------------------------------------------------------------------ */
const candidateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 6,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many submissions from this device. Please try again after some time."
    }
});

/* ------------------------------------------------------------------ */
/* Validation (required: name, mobile, at least 1 role, consent)       */
/* All fields arrive as text because the form is sent as FormData      */
/* ------------------------------------------------------------------ */
const optionalText = (field, max, label) =>
    body(field)
        .optional({ checkFalsy: true })
        .isString().withMessage(`Invalid ${label}`).bail()
        .trim()
        .isLength({ max }).withMessage(`${label} cannot exceed ${max} characters`);

const validateCandidate = [
    body("fullName")
        .isString().withMessage("Full name is required").bail()
        .trim()
        .notEmpty().withMessage("Full name is required").bail()
        .isLength({ min: 2, max: 80 }).withMessage("Name must be between 2 and 80 characters"),

    body("mobile")
        .isString().withMessage("Mobile number is required").bail()
        .trim()
        .notEmpty().withMessage("Mobile number is required").bail()
        .custom((value) => isValidMobile(value)).withMessage("Enter a valid 10-digit mobile number"),

    body("email")
        .optional({ checkFalsy: true })
        .isString().withMessage("Invalid email address").bail()
        .trim()
        .isEmail().withMessage("Invalid email address").bail()
        .isLength({ max: 120 }).withMessage("Email is too long")
        .customSanitizer((value) => value.toLowerCase()),

    optionalText("currentLocation", 60, "Current location"),

    body("preferredLocation")
        .optional({ checkFalsy: true })
        .isIn(LOCATIONS).withMessage("Invalid preferred location"),

    body("fresher")
        .optional({ checkFalsy: true })
        .isIn(["true", "false"]).withMessage("Invalid value for fresher"),

    optionalText("employer", 80, "Employer name"),
    optionalText("designation", 80, "Designation"),

    body("expYears")
        .optional({ checkFalsy: true })
        .isInt({ min: 0, max: 50 }).withMessage("Experience years must be between 0 and 50"),

    body("expMonths")
        .optional({ checkFalsy: true })
        .isInt({ min: 0, max: 11 }).withMessage("Experience months must be between 0 and 11"),

    optionalText("expectedSalary", 30, "Expected salary"),

    body("noticePeriod")
        .optional({ checkFalsy: true })
        .isIn(NOTICE).withMessage("Invalid notice period"),

    body("roles")
        .isString().withMessage("Please pick at least one role").bail()
        .trim()
        .notEmpty().withMessage("Please pick at least one role").bail()
        .custom((value) => {
            const picked = value.split(",").map((r) => r.trim()).filter(Boolean);
            return picked.length > 0 && picked.every((r) => ROLES.includes(r));
        }).withMessage("Invalid role selected"),

    optionalText("skills", 300, "Skills"),

    body("consent")
        .equals("true").withMessage("Please accept the consent to continue")
];

/* ------------------------------------------------------------------ */
/* Candidate registration  ->  POST /candidate                          */
/* ------------------------------------------------------------------ */
router.post("/", candidateLimiter, uploadResume, validateCandidate, async (req, res) => {
    try {
        // Hidden field that real visitors never fill. If it is filled it is a bot:
        // pretend everything is fine, but send nothing.
        if (req.body && req.body.website) {
            return res.status(200).json({ success: true, message: "Thank you for registering!" });
        }

        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array()[0].msg,
                errors: errors.array()
            });
        }

        // The resume must really be what its name says
        if (req.file && !fileLooksReal(req.file)) {
            return res.status(400).json({
                success: false,
                message: "The resume file looks damaged or is not a real PDF / DOC / DOCX. Please upload it again."
            });
        }

        const b = req.body;

        const data = {
            fullName: b.fullName,
            mobile: b.mobile,
            email: b.email || "",
            currentLocation: b.currentLocation || "",
            preferredLocation: b.preferredLocation || "",
            fresher: b.fresher || "false",
            employer: b.employer || "",
            designation: b.designation || "",
            expYears: b.expYears || "",
            expMonths: b.expMonths || "",
            expectedSalary: b.expectedSalary || "",
            noticePeriod: b.noticePeriod || "",
            roles: b.roles.split(",").map((r) => r.trim()).filter(Boolean),
            skills: b.skills || "",
            file: req.file ? { name: req.file.originalname, size: req.file.size } : null,
            ref: makeReference("CAND"),
            receivedAt: new Date()
        };

        const transporter = getTransporter();

        // 1) Email to admin (with the resume attached)
        const adminMail = adminCandidateEmail(data);
        const mailOptions = {
            from: `"${COMPANY.name} Website" <${process.env.EMAIL_USER}>`,
            to: getAdminEmail(),
            replyTo: data.email || undefined,
            subject: adminMail.subject,
            text: adminMail.text,
            html: adminMail.html
        };

        if (req.file) {
            const ext = path.extname(req.file.originalname).toLowerCase();
            const safeName = data.fullName.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "Candidate";
            mailOptions.attachments = [
                {
                    filename: `Resume_${safeName}${ext}`,
                    content: req.file.buffer,
                    contentType: req.file.mimetype === "application/octet-stream" ? undefined : req.file.mimetype
                }
            ];
        }

        const info = await transporter.sendMail(mailOptions);
        console.log("Candidate registration email sent:", info.messageId, data.ref);

        // 2) Confirmation to the candidate (only if they gave an email)
        if (data.email) {
            try {
                const userMail = userCandidateEmail(data);
                await transporter.sendMail({
                    from: `"${COMPANY.name}" <${process.env.EMAIL_USER}>`,
                    to: data.email,
                    subject: userMail.subject,
                    text: userMail.text,
                    html: userMail.html
                });
                console.log("Confirmation email sent to candidate");
            } catch (userEmailError) {
                console.error("Error sending confirmation to candidate:", userEmailError);
                // Don't fail the main request if this email fails
            }
        }

        res.status(200).json({
            success: true,
            message: "Thank you for registering! We will contact you when a suitable opening comes up.",
            data: {
                referenceId: data.ref,
                name: data.fullName,
                timestamp: data.receivedAt.toISOString()
            }
        });
    } catch (error) {
        console.error("Error processing candidate registration:", error);

        res.status(500).json({
            success: false,
            message: `We could not submit your registration right now. Please try again, or call us on ${COMPANY.phoneShow}.`,
            error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
        });
    }
});

module.exports = router;