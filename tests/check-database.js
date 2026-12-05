require("dotenv").config();

const { pool } = require("../src/config/database");

async function checkDatabase() {
    try {
        console.log("Testing CloudWear RDS database...");

        const [info] = await pool.query(`
            SELECT
                DATABASE() AS database_name,
                VERSION() AS mysql_version,
                CURRENT_USER() AS database_user
        `);

        console.table(info);

        const [tables] = await pool.query("SHOW TABLES");

        console.table(tables);

        const [ssl] = await pool.query(
            "SHOW SESSION STATUS LIKE 'Ssl_cipher'"
        );

        console.table(ssl);

        const [users] = await pool.query(
            "SELECT COUNT(*) AS total FROM users"
        );

        const [clothes] = await pool.query(
            "SELECT COUNT(*) AS total FROM clothes"
        );

        console.log("Total users:", users[0].total);
        console.log("Total clothes:", clothes[0].total);

        console.log("Database test PASSED.");

    } catch (error) {
        console.error("Database test FAILED:", {
            code: error.code,
            message: error.message,
            address: error.address,
            port: error.port,
            syscall: error.syscall
        });

        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

checkDatabase();