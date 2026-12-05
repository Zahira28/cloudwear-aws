
const { pool } = require("../config/database");

async function findByEmail(email) {
    const [rows] = await pool.execute(
        `
        SELECT
            id,
            username,
            email,
            password_hash
        FROM users
        WHERE email = ?
        LIMIT 1
        `,
        [email]
    );

    return rows[0] || null;
}

async function findById(id) {
    const [rows] = await pool.execute(
        `
        SELECT
            id,
            username,
            email,
            created_at
        FROM users
        WHERE id = ?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;
}

async function create(username, email, passwordHash) {
    const [result] = await pool.execute(
        `
        INSERT INTO users (
            username,
            email,
            password_hash
        )
        VALUES (?, ?, ?)
        `,
        [
            username,
            email,
            passwordHash
        ]
    );

    return findById(result.insertId);
}

module.exports = {
    findByEmail,
    findById,
    create
};