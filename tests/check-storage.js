
const fs = require("node:fs/promises");
const path = require("node:path");

const {
    randomUUID
} = require("node:crypto");

const {
    uploadDir
} = require("../src/config/storage");

async function checkStorage() {
    const testFile = path.join(
        uploadDir,
        `test-${randomUUID()}.txt`
    );

    try {
        console.log("Testing CloudWear storage...");
        console.log("Storage directory:", uploadDir);

        await fs.writeFile(
            testFile,
            "CloudWear storage test",
            { flag: "wx" }
        );

        console.log("Write: PASSED");

        const content = await fs.readFile(
            testFile,
            "utf8"
        );

        if (content !== "CloudWear storage test") {
            throw new Error("File content mismatch");
        }

        console.log("Read: PASSED");

        await fs.unlink(testFile);

        console.log("Delete: PASSED");

        const stats = await fs.statfs(uploadDir);

        const availableGB =
            Number(stats.bavail) *
            Number(stats.bsize) /
            (1024 ** 3);

        console.log(
            "Available space:",
            availableGB.toFixed(2),
            "GiB"
        );

        console.log("Storage test PASSED.");

    } catch (error) {
        console.error(
            "Storage test FAILED:",
            error.code || error.message
        );

        process.exitCode = 1;

    } finally {
        await fs.unlink(testFile).catch(() => {});
    }
}

checkStorage();
