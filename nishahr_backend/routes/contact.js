// routes/contact.js
const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");
const {
    getTransporter,
    getAdminEmail,
    makeReference,
    isValidMobile,
    COMPANY
} = require("../config/mailer");
const { adminContactEmail, userContactEmail } = require("../utils/emailTemplates");

// Nothing is saved. We only receive the data and email it to the admin.
// To stop spam: max 6 submissions per hour from one IP
const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 6,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many messages from this device. Please try again after some time."
    }
});

// Validation middleware for contact form (only name and mobile are required)
const validateContact = [
    body("name")
        .isString().withMessage("Name is required").bail()
        .trim()
        .notEmpty().withMessage("Name is required").bail()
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

    body("company")
        .optional({ checkFalsy: true })
        .isString().withMessage("Invalid company name").bail()
        .trim()
        .isLength({ max: 80 }).withMessage("Company name cannot exceed 80 characters"),

    body("message")
        .optional({ checkFalsy: true })
        .isString().withMessage("Invalid message").bail()
        .trim()
        .isLength({ max: 500 }).withMessage("Message cannot exceed 500 characters")
];

// Contact form submission  ->  POST /contact
router.post("/", contactLimiter, validateContact, async (req, res) => {
    try {
        // Hidden field that real visitors never fill. If it is filled it is a bot:
        // pretend everything is fine, but send nothing.
        if (req.body && req.body.website) {
            return res.status(200).json({ success: true, message: "Thank you for your message! We will contact you soon." });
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

        const { name, mobile, email, company, message } = req.body;

        const data = {
            name,
            mobile,
            email: email || "",
            company: company || "",
            message: message || "",
            ref: makeReference("CONT"),
            receivedAt: new Date()
        };

        const transporter = getTransporter();

        // 1) Email to admin
        const adminMail = adminContactEmail(data);
        const info = await transporter.sendMail({
            from: `"${COMPANY.name} Website" <${process.env.EMAIL_USER}>`,
            to: getAdminEmail(),
            replyTo: data.email || undefined,
            subject: adminMail.subject,
            text: adminMail.text,
            html: adminMail.html
        });
        console.log("Contact form email sent:", info.messageId, data.ref);

        // 2) Auto-reply to the visitor (only if they gave an email)
        if (data.email) {
            try {
                const userMail = userContactEmail(data);
                await transporter.sendMail({
                    from: `"${COMPANY.name}" <${process.env.EMAIL_USER}>`,
                    to: data.email,
                    subject: userMail.subject,
                    text: userMail.text,
                    html: userMail.html
                });
                console.log("Auto-reply email sent to visitor");
            } catch (userEmailError) {
                console.error("Error sending auto-reply to visitor:", userEmailError);
                // Don't fail the main request if the auto-reply fails
            }
        }

        res.status(200).json({
            success: true,
            message: "Thank you for your message! We will contact you soon.",
            data: {
                referenceId: data.ref,
                name: data.name,
                timestamp: data.receivedAt.toISOString()
            }
        });
    } catch (error) {
        console.error("Error processing contact form:", error);

        res.status(500).json({
            success: false,
            message: `We could not send your message right now. Please try again, or call us on ${COMPANY.phoneShow}.`,
            error: process.env.NODE_ENV === "development" ? error.message : "Internal server error"
        });
    }
});

module.exports = router;