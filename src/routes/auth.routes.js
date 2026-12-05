
const express = require("express");

const { rateLimit } = require("express-rate-limit");

const controller = require(
    "../controllers/auth.controller"
);

const authenticate = require(
    "../middleware/auth.middleware"
);

const {
    validateRegister,
    validateLogin
} = require(
    "../middleware/auth-validation.middleware"
);

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many attempts. Try again later."
    }
});

router.post(
    "/register",
    authLimiter,
    validateRegister,
    controller.register
);

router.post(
    "/login",
    authLimiter,
    validateLogin,
    controller.login
);

router.get(
    "/me",
    authenticate,
    controller.me
);

module.exports = router;