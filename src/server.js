require("dotenv").config();

const app = require("./app");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";

const server = app.listen(PORT, HOST, () => {
    console.log("====================================");
    console.log("CloudWear API is running");
    console.log(`Environment : ${process.env.NODE_ENV || "development"}`);
    console.log(`Server      : http://${HOST}:${PORT}`);
    console.log(`Health Check: http://${HOST}:${PORT}/health`);
    console.log("====================================");
});

// Graceful shutdown
function shutdown(signal) {
    console.log(`${signal} received. Shutting down server...`);

    server.close(() => {
        console.log("Server closed successfully.");
        process.exit(0);
    });

    setTimeout(() => {
        console.error("Forced shutdown.");
        process.exit(1);
    }, 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));