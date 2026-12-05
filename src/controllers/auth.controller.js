
const authService = require(
    "../services/auth.service"
);

async function register(req, res, next) {
    try {
        const result = await authService.register(
            req.validatedBody
        );

        res.set("Cache-Control", "no-store");

        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: result
        });

    } catch (error) {
        next(error);
    }
}

async function login(req, res, next) {
    try {
        const result = await authService.login(
            req.validatedBody
        );

        res.set("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error) {
        next(error);
    }
}

async function me(req, res, next) {
    try {
        const user = await authService.getProfile(
            req.user.id
        );

        res.set("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    register,
    login,
    me
};