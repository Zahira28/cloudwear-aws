
require("dotenv").config({ quiet: true });

const fs = require("node:fs");
const path = require("node:path");

const uploadDir = path.resolve(
    process.env.UPLOAD_DIR || "storage/uploads"
);

const maxFileSizeMB = Number(
    process.env.MAX_FILE_SIZE_MB || 5
);

if (
    !Number.isSafeInteger(maxFileSizeMB) ||
    maxFileSizeMB < 1 ||
    maxFileSizeMB > 5
) {
    throw new Error("Invalid MAX_FILE_SIZE_MB");
}

fs.mkdirSync(uploadDir, {
    recursive: true,
    mode: 0o750
});

module.exports = {
    uploadDir,
    maxFileSizeMB,
    maxFileSize: maxFileSizeMB * 1024 * 1024
};