
const AppError = require("../utils/AppError");

function isValidEmail(email) {
    return (
        typeof email === "string" &&
        email.trim().length <= 255 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            email.trim()
        )
    );
}

function isValidPassword(password) {
    return (
        typeof password === "string" &&
        password.length >= 8 &&
        Buffer.byteLength(password, "utf8") <= 72
    );
}

function validateRegister(req, res, next) {
    const {
        username,
        email,
        password
    } = req.body || {};

    if (
        typeof username !== "string" ||
        username.trim().length < 3 ||
        username.trim().length > 100
    ) {
        return next(
            new AppError(
                "Username must contain 3-100 characters",
                400
            )
        );
    }

    if (!isValidEmail(email)) {
        return next(
            new AppError("Invalid email address", 400)
        );
    }

    if (!isValidPassword(password)) {
        return next(
            new AppError(
                "Password must contain at least 8 characters and at most 72 bytes",
                400
            )
        );
    }

    req.validatedBody = {
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password
    };

    next();
}

function validateLogin(req, res, next) {
    const {
        email,
        password
    } = req.body || {};

    if (
        !isValidEmail(email) ||
        !isValidPassword(password)
    ) {
        return next(
            new AppError(
                "Invalid email or password format",
                400
            )
        );
    }

    req.validatedBody = {
        email: email.trim().toLowerCase(),
        password
    };

    next();
}

module.exports = {
    validateRegister,
    validateLogin
};