const repository = require("../repositories/clothes.repository");
const AppError = require("../utils/AppError");
const imageService = require("./image.service");
async function getAllClothes(userId, query = {}) {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 10);

    if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        page > 100000
    ) {
        throw new AppError("Invalid page number", 400);
    }

    if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        throw new AppError(
            "Limit must be between 1 and 100",
            400
        );
    }

    if (
        query.search !== undefined &&
        (
            typeof query.search !== "string" ||
            query.search.length > 150
        )
    ) {
        throw new AppError("Invalid search keyword", 400);
    }

    if (
        query.size !== undefined &&
        (
            typeof query.size !== "string" ||
            query.size.length > 20
        )
    ) {
        throw new AppError("Invalid size filter", 400);
    }

    if (
        query.lowStock !== undefined &&
        !["true", "false"].includes(query.lowStock)
    ) {
        throw new AppError("Invalid lowStock filter", 400);
    }

    const offset = (page - 1) * limit;

    const result = await repository.findAll(userId, {
        search: query.search?.trim(),
        size: query.size?.trim(),
        lowStock: query.lowStock === "true",
        limit,
        offset
    });

    return {
        data: result.rows,
        pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit)
        }
    };
}

async function getClothesById(id, userId) {
    const clothes = await repository.findById(id, userId);

    if (!clothes) {
        throw new AppError(
            "Clothing item not found",
            404
        );
    }

    return clothes;
}

async function createClothes(userId, data) {
    return repository.create(userId, data);
}

async function updateClothes(id, userId, data) {
    const updated = await repository.update(id, userId, data);

    if (!updated) {
        throw new AppError(
            "Clothing item not found",
            404
        );
    }

    return updated;
}


async function deleteClothes(id, userId) {
    const result = await repository.remove(
        id,
        userId
    );

    if (!result.deleted) {
        throw new AppError(
            "Clothing item not found",
            404
        );
    }

    await imageService.cleanupImage(
        result.imageKey
    );

    return true;
}

async function getDashboardStatistics(userId) {
    return repository.getStatistics(userId);
}

module.exports = {
    getAllClothes,
    getClothesById,
    createClothes,
    updateClothes,
    deleteClothes,
    getDashboardStatistics
};
