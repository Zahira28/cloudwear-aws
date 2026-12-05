
const multer = require("multer");
const AppError = require("../utils/AppError");

const {
    maxFileSize
} = require("../config/storage");

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: maxFileSize,
        files: 1,
        fields: 0,
        parts: 2
    },

    fileFilter(req, file, callback) {
        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new AppError(
                    "Only JPEG, PNG and WebP images are allowed",
                    400
                )
            );
        }

        callback(null, true);
    }
});

function uploadImage(req, res, next) {
    upload.single("image")(req, res, (error) => {
        if (error instanceof multer.MulterError) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return next(
                    new AppError(
                        "Image must not exceed 5 MB",
                        413
                    )
                );
            }

            return next(
                new AppError("Invalid image upload", 400)
            );
        }

        if (error) {
            return next(error);
        }

        if (!req.file) {
            return next(
                new AppError("Image is required", 400)
            );
        }

        next();
    });
}

module.exports = uploadImage;