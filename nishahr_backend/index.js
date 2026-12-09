const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");

dotenv.config();

const contactRoutes = require("./routes/contact");
const candidateRoutes = require("./routes/candidate");

const app = express();

// Needed when the app runs behind nginx / Render, so the rate limiter sees the real visitor IP
app.set("trust proxy", 1);

// Middleware
app.use(helmet());
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://nishahrsolutions.in",          // change to the client's real domain
        "https://nisha-hr-main.vercel.app"       // change to the client's real domain
    ],
    credentials: true
}));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// Routes
app.use("/contact", contactRoutes);     // POST /contact
app.use("/candidate", candidateRoutes); // POST /candidate (with resume)

// Test routes
app.get("/", (req, res) => {
    res.send("Nisha HR Solutions Backend Running...");
});

app.get("/health", (req, res) => {
    res.json({ success: true, message: "Server is running", timestamp: new Date().toISOString() });
});

// 404
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

// Error handling middleware
app.use((err, req, res, next) => {
    // bad JSON sent by the client
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid request data" });
    }

    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: "Something went wrong. Please try again.",
        error: "Something went wrong!"
    });
});

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("WARNING: EMAIL_USER or EMAIL_PASS is missing in .env, emails will not be sent.");
}

const PORT = process.env.PORT || 5000;

// export for testing, start only when run directly
if (require.main === module) {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;