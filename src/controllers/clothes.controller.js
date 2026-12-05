const service = require("../services/clothes.service");

async function getAll(req, res, next) {
    try {
        const result = await service.getAllClothes(
            req.user.id,
            req.query
        );

        res.status(200).json({
            success: true,
            data: result.data,
            pagination: result.pagination
        });

    } catch (error) {
        next(error);
    }
}

async function getById(req, res, next) {
    try {
        const clothes = await service.getClothesById(
            req.clothesId,
            req.user.id
        );

        res.status(200).json({
            success: true,
            data: clothes
        });

    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const clothes = await service.createClothes(
            req.user.id,
            req.validatedBody
        );

        res.location(`/api/clothes/${clothes.id}`);

        res.status(201).json({
            success: true,
            message: "Clothing item created successfully",
            data: clothes
        });

    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const clothes = await service.updateClothes(
            req.clothesId,
            req.user.id,
            req.validatedBody
        );

        res.status(200).json({
            success: true,
            message: "Clothing item updated successfully",
            data: clothes
        });

    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        await service.deleteClothes(
            req.clothesId,
            req.user.id
        );

        res.status(200).json({
            success: true,
            message: "Clothing item deleted successfully"
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
