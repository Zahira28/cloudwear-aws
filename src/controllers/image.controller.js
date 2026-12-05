
const imageService = require(
    "../services/image.service"
);

async function upload(req, res, next) {
    try {
        const result =
            await imageService.uploadClothesImage(
                req.clothesId,
                req.user.id,
                req.file
            );

        res.status(200).json({
            success: true,
            message: "Image uploaded successfully",
            data: result
        });

    } catch (error) {
        next(error);
    }
}

async function getImage(req, res, next) {
    try {
        const result =
            await imageService.getClothesImage(
                req.clothesId,
                req.user.id
            );

        res.set(
            "Cache-Control",
            "private, no-store"
        );

        res.set(
            "X-Content-Type-Options",
            "nosniff"
        );

        res.type(result.contentType);

        res.status(200).send(result.buffer);

    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        await imageService.deleteClothesImage(
            req.clothesId,
            req.user.id
        );

        res.status(200).json({
            success: true,
            message: "Image deleted successfully"
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    upload,
    getImage,
    remove
};