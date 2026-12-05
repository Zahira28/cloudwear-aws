const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const authConfig = require("../config/auth");

function authenticate(req, res, next) {
    const authorization =
        req.headers.authorization || "";

    const match = authorization.match(
        /^Bearer\s+(\S+)$/i
    );

    if (!match) {
        return next(
            new AppError("Authentication required", 401)
        );
    }

    const token = match[1];

    try {
        const decoded = jwt.verify(
            token,
            authConfig.secret,
            {
                algorithms: ["HS256"],
                issuer: authConfig.issuer,
                audience: authConfig.audience
            }
        );

        const userId = Number(decoded.sub);

        if (
            typeof decoded.sub !== "string" ||
            !/^\d+$/.test(decoded.sub) ||
            !Number.isSafeInteger(userId) ||
            userId <= 0 ||
            userId > 4294967295
        ) {
            return next(
                new AppError("Invalid token", 401)
            );
        }

        req.user = {
            id: userId
        };

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return next(
                new AppError("Token has expired", 401)
            );
        }

        return next(
            new AppError("Invalid token", 401)
        );
    }
}

module.exports = authenticate;