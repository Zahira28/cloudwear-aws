const AppError = require("../utils/AppError");

function devUserMiddleware(req, res, next) {
    const localHosts = ["127.0.0.1", "::1", "localhost"];

    if (
        process.env.NODE_ENV !== "development" ||
        !localHosts.includes(process.env.HOST)
    ) {
        return next(
            new AppError("Authentication required", 401)
        );
    }

    const userId = Number(process.env.DEV_USER_ID);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return next(
            new AppError(
                "Development user is not configured",
                500
            )
        );
    }

    req.user = {
        id: userId
    };

    next();
}

module.exports = devUserMiddleware;