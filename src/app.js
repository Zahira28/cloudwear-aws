const express = require("express");
const helmet = require("helmet");

const app = express();
const { pool } = require("./config/database");

const clothesRoutes = require("./routes/clothes.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const authRoutes = require("./routes/auth.routes");
const path = require("node:path");

// Security middleware
app.disable("x-powered-by");
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                imgSrc: ["'self'", "data:", "blob:"],
                upgradeInsecureRequests:
                    process.env.NODE_ENV === "production"
                        ? []
                        : null
            }
        }
    })
);

// Parse incoming request body
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

// Root endpoint
app.get("/api", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to CloudWear API",
        description: "Cloud-based clothing inventory management system",
        version: "1.0.0"
    });
});

// Health check endpoint
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        service: "CloudWear API",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

app.get("/ready", async (req, res) => {
    try {
        await pool.query({
            sql: "SELECT 1",
            timeout: 5000
        });

        return res.status(200).json({
            status: "ready",
            service: "CloudWear API",
            database: "connected",
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error(
            "Readiness check failed:",
            error.code || error.message
        );

        return res.status(503).json({
            status: "not ready",
            service: "CloudWear API",
            database: "unavailable",
            timestamp: new Date().toISOString()
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/clothes", clothesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use(
    express.static(
        path.join(__dirname, "../public")
    )
);

// Handle undefined endpoints
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found"
    });
});

// Global error handler

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (
        error instanceof SyntaxError &&
        error.status === 400 &&
        "body" in error
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    if (error.status === 413) {
        return res.status(413).json({
            success: false,
            message: "Request body is too large"
        });
    }

    const databaseErrors = [
        "ECONNREFUSED",
        "ECONNRESET",
        "ETIMEDOUT",
        "EPIPE",
        "ENOTFOUND",
        "PROTOCOL_CONNECTION_LOST",
        "PROTOCOL_SEQUENCE_TIMEOUT",
        "ER_CON_COUNT_ERROR"
    ];

    if (databaseErrors.includes(error.code)) {
        console.error(
            "Database unavailable:",
            error.code
        );

        return res.status(503).json({
            success: false,
            message: "Database temporarily unavailable"
        });
    }

    const storageErrors = [
    "ENOSPC",
    "EACCES",
    "EROFS",
    "EIO",
    "EMFILE"
    ];

    if (storageErrors.includes(error.code)) {
        console.error(
            "Image storage unavailable:",
            error.code
        );

        return res.status(503).json({
            success: false,
            message: "Image storage temporarily unavailable"
        });
    }

    const statusCode = error.isOperational
        ? error.statusCode
        : 500;

    if (statusCode >= 500) {
        console.error("Server error:", error);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
    }

    res.status(statusCode).json({
        success: false,
        message: error.isOperational && statusCode < 500
            ? error.message
            : "Internal server error"
    });
});

module.exports = app;