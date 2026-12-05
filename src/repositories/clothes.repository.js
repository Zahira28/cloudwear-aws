const { pool } = require("../config/database");

function getLowStockThreshold() {
    const threshold = Number(
        process.env.LOW_STOCK_THRESHOLD || 5
    );

    return Number.isSafeInteger(threshold) &&
        threshold >= 0 &&
        threshold <= 4294967295
        ? threshold
        : 5;
}

// GET all clothes with filtering and pagination
async function findAll(userId, options = {}) {
    const {
        search,
        size,
        lowStock,
        limit = 10,
        offset = 0
    } = options;

    const conditions = ["user_id = ?"];
    const params = [userId];

    if (search) {
        const keyword = `%${search}%`;

        conditions.push(`
            (
                name LIKE ?
                OR brand LIKE ?
                OR material LIKE ?
            )
        `);

        params.push(keyword, keyword, keyword);
    }

    if (size) {
        conditions.push("size = ?");
        params.push(size);
    }

    if (lowStock === true) {
        conditions.push("stock <= ?");
        params.push(getLowStockThreshold());
    }

    const whereClause = conditions.join(" AND ");

    const [rows] = await pool.execute(
        `
        SELECT *
        FROM clothes
        WHERE ${whereClause}
        ORDER BY created_at DESC, id DESC
        LIMIT ? OFFSET ?
        `,
        [...params, limit, offset]
    );

    const [countRows] = await pool.execute(
        `
        SELECT COUNT(*) AS total
        FROM clothes
        WHERE ${whereClause}
        `,
        params
    );

    return {
        rows,
        total: Number(countRows[0].total)
    };
}

// GET clothes by ID
async function findById(id, userId) {
    const [rows] = await pool.execute(
        `
        SELECT *
        FROM clothes
        WHERE id = ?
          AND user_id = ?
        `,
        [id, userId]
    );

    return rows[0] || null;
}

// CREATE clothes
async function create(userId, data) {
    const [result] = await pool.execute(
        `
        INSERT INTO clothes (
            user_id,
            name,
            brand,
            material,
            size,
            price,
            stock
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
            userId,
            data.name,
            data.brand,
            data.material,
            data.size,
            data.price,
            data.stock
        ]
    );

    return findById(result.insertId, userId);
}

// UPDATE clothes
async function update(id, userId, data) {
    await pool.execute(
        `
        UPDATE clothes
        SET
            name = ?,
            brand = ?,
            material = ?,
            size = ?,
            price = ?,
            stock = ?
        WHERE id = ?
          AND user_id = ?
        `,
        [
            data.name,
            data.brand,
            data.material,
            data.size,
            data.price,
            data.stock,
            id,
            userId
        ]
    );

    return findById(id, userId);
}

// DELETE clothes

async function remove(id, userId) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await connection.execute(
            `
            SELECT image_key
            FROM clothes
            WHERE id = ?
              AND user_id = ?
            FOR UPDATE
            `,
            [id, userId]
        );

        if (!rows.length) {
            await connection.rollback();

            return {
                deleted: false,
                imageKey: null
            };
        }

        await connection.execute(
            `
            DELETE FROM clothes
            WHERE id = ?
              AND user_id = ?
            `,
            [id, userId]
        );

        await connection.commit();

        return {
            deleted: true,
            imageKey: rows[0].image_key
        };

    } catch (error) {
        try {
            await connection.rollback();
        } catch {
            // Preserve original error.
        }

        throw error;

    } finally {
        connection.release();
    }
}

// Dashboard statistics
async function getStatistics(userId) {
    const [rows] = await pool.execute(
        `
        SELECT
            COUNT(*) AS total_products,
            COALESCE(SUM(stock), 0) AS total_stock,
            COALESCE(SUM(price * stock), 0)
                AS total_inventory_value,
            COALESCE(
                SUM(CASE WHEN stock <= ? THEN 1 ELSE 0 END),
                0
            ) AS low_stock_products,
            COALESCE(
                SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END),
                0
            ) AS out_of_stock_products
        FROM clothes
        WHERE user_id = ?
        `,
        [getLowStockThreshold(), userId]
    );

    return rows[0];
}


async function updateImageKey(
    id,
    userId,
    newImageKey,
    previousImageKey
) {
    const [result] = await pool.execute(
        `
        UPDATE clothes
        SET image_key = ?
        WHERE id = ?
          AND user_id = ?
          AND image_key <=> ?
        `,
        [
            newImageKey,
            id,
            userId,
            previousImageKey
        ]
    );

    return result.affectedRows > 0;
}


module.exports = {
    findAll,
    findById,
    create,
    update,
    remove,
    getStatistics,
    updateImageKey
};