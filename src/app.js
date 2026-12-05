const express = require("express");
const helmet = require("helmet");

const app = express();
const { pool } = require("./config/database");
// Security middleware
app.disable("x-powered-by");
app.use(helmet());

// Parse incoming request body
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

// Root endpoint
app.get("/", (req, res) => {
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
// Handle undefined endpoints
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body too large"
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

module.exports = app;