
require("dotenv").config({ quiet: true });

const secret = process.env.JWT_SECRET;

const expiresIn = process.env.JWT_EXPIRES_IN || "1h";

const bcryptRounds = Number(
    process.env.BCRYPT_ROUNDS || 12
);

if (!secret || secret.length < 64) {
    throw new Error(
        "JWT_SECRET must contain at least 64 characters"
    );
}

if (
    !Number.isInteger(bcryptRounds) ||
    bcryptRounds < 10 ||
    bcryptRounds > 14
) {
    throw new Error("Invalid BCRYPT_ROUNDS");
}

module.exports = {
    secret,
    expiresIn,
    bcryptRounds,
    issuer: "cloudwear-api",
    audience: "cloudwear-client"
};