
const fs = require("node:fs/promises");
const path = require("node:path");

const {
    randomUUID
} = require("node:crypto");

const {
    uploadDir
} = require("../config/storage");

const AppError = require("../utils/AppError");

const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};

const contentTypes = {
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp"
};

function resolveFilePath(key) {
    const validKey =
        /^users\/\d+\/clothes\/\d+\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

    if (
        typeof key !== "string" ||
        !validKey.test(key)
    ) {
        throw new AppError(
            "Invalid image reference",
            400
        );
    }

    const filePath = path.resolve(uploadDir, key);

    const relativePath = path.relative(
        uploadDir,
        filePath
    );

    if (
        relativePath.startsWith("..") ||
        path.isAbsolute(relativePath)
    ) {
        throw new AppError("Invalid file path", 400);
    }

    return filePath;
}

async function saveImage(userId, clothesId, file) {
    const {
        fileTypeFromBuffer
    } = await import("file-type");

    let detected;

    try {
        detected = await fileTypeFromBuffer(file.buffer);
    } catch {
        throw new AppError(
            "Invalid image file content",
            400
        );
    }

    if (
        !detected ||
        !allowedTypes[detected.mime]
    ) {
        throw new AppError(
            "Invalid image file content",
            400
        );
    }

    const extension = allowedTypes[detected.mime];

    const key =
        `users/${userId}/clothes/${clothesId}/` +
        `${randomUUID()}.${extension}`;

    const filePath = resolveFilePath(key);

    await fs.mkdir(
        path.dirname(filePath),
        {
            recursive: true,
            mode: 0o750
        }
    );

    try {
        await fs.writeFile(
            filePath,
            file.buffer,
            {
                flag: "wx",
                mode: 0o640
            }
        );
    } catch (error) {
        if (error.code !== "EEXIST") {
            await fs.unlink(filePath).catch(() => {});
        }

        throw error;
    }

    return key;
}

async function readImage(key) {
    const filePath = resolveFilePath(key);

    try {
        const buffer = await fs.readFile(filePath);

        return {
            buffer,
            contentType:
                contentTypes[path.extname(filePath)]
        };

    } catch (error) {
        if (error.code === "ENOENT") {
            throw new AppError(
                "Image file not found",
                404
            );
        }

        throw error;
    }
}

async function deleteImage(key) {
    if (!key) {
        return;
    }

    const filePath = resolveFilePath(key);

    try {
        await fs.unlink(filePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
}

module.exports = {
    saveImage,
    readImage,
    deleteImage
};