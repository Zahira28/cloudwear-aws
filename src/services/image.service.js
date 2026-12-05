
const repository = require(
    "../repositories/clothes.repository"
);

const storage = require("./storage.service");

const AppError = require("../utils/AppError");

async function findOwnedClothes(id, userId) {
    const clothes = await repository.findById(
        id,
        userId
    );

    if (!clothes) {
        throw new AppError(
            "Clothing item not found",
            404
        );
    }

    return clothes;
}

async function cleanupImage(key) {
    if (!key) {
        return;
    }

    try {
        await storage.deleteImage(key);
    } catch (error) {
        console.error(
            "Image cleanup failed:",
            key,
            error.code
        );
    }
}

async function uploadClothesImage(id, userId, file) {
    const clothes = await findOwnedClothes(
        id,
        userId
    );

    const oldKey = clothes.image_key;

    const newKey = await storage.saveImage(
        userId,
        id,
        file
    );

    let updated;

    try {
        updated = await repository.updateImageKey(
            id,
            userId,
            newKey,
            oldKey
        );

    } catch (error) {
        try {
            const current =
                await repository.findById(id, userId);

            if (current?.image_key !== newKey) {
                await cleanupImage(newKey);
            }

        } catch {
            console.error(
                "Image reconciliation required:",
                newKey
            );
        }

        throw error;
    }

    if (!updated) {
        await cleanupImage(newKey);

        throw new AppError(
            "Image changed concurrently. Please retry.",
            409
        );
    }

    await cleanupImage(oldKey);

    return {
        id,
        image_key: newKey
    };
}

async function getClothesImage(id, userId) {
    const clothes = await findOwnedClothes(
        id,
        userId
    );

    if (!clothes.image_key) {
        throw new AppError("Image not found", 404);
    }

    return storage.readImage(clothes.image_key);
}

async function deleteClothesImage(id, userId) {
    const clothes = await findOwnedClothes(
        id,
        userId
    );

    if (!clothes.image_key) {
        throw new AppError("Image not found", 404);
    }

    const updated = await repository.updateImageKey(
        id,
        userId,
        null,
        clothes.image_key
    );

    if (!updated) {
        throw new AppError(
            "Image changed concurrently. Please retry.",
            409
        );
    }

    await cleanupImage(clothes.image_key);

    return true;
}

module.exports = {
    uploadClothesImage,
    getClothesImage,
    deleteClothesImage,
    cleanupImage
};