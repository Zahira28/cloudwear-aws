
require("dotenv").config({ quiet: true });

const mysql = require("mysql2/promise");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");

const dbHost = process.env.DB_HOST;
const dbPort = Number(process.env.DB_PORT || 3306);
const serverName = process.env.DB_SERVER_NAME || dbHost;

const useTunnel = dbHost === "127.0.0.1";

const config = {
    host: serverName,
    port: dbPort,

    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 20,
    connectTimeout: 15000,
    enableKeepAlive: true,

    ssl: {
        ca: fs.readFileSync(
            path.resolve(process.env.DB_SSL_CA)
        ),
        rejectUnauthorized: true,
        verifyIdentity: true
    }
};

if (useTunnel) {
    config.stream = () => {
        console.log(
            `Connecting through SSH tunnel: ${dbHost}:${dbPort}`
        );

        const socket = net.createConnection({
            host: dbHost,
            port: dbPort,
            family: 4
        });

        socket.on("connect", () => {
            console.log("SSH tunnel socket connected.");
        });

        socket.on("error", (error) => {
            console.error("Socket error:", error.message);
        });

        return socket;
    };
}

console.log("Database configuration:", {
    host: dbHost,
    port: dbPort,
    serverName,
    database: process.env.DB_NAME,
    useTunnel
});

const pool = mysql.createPool(config);

async function testConnection() {
    try {
        await pool.query("SELECT 1");
        console.log("MySQL database connection successful.");
        return true;
    } catch (error) {
        console.error("Database connection failed:", error.message);
        return false;
    }
}

module.exports = {
    pool,
    testConnection
};
