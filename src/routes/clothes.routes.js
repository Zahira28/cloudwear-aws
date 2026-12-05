
const express = require("express");

const {
    rateLimit
} = require("express-rate-limit");

const controller = require(
    "../controllers/clothes.controller"
);

const imageController = require(
    "../controllers/image.controller"
);

const authenticate = require(
    "../middleware/auth.middleware"
);

const uploadImage = require(
    "../middleware/upload.middleware"
);

const {
    validateClothes,
    validateId
} = require(
    "../middleware/validation.middleware"
);

const router = express.Router();

const uploadLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many uploads. Try again later."
    }
});

router.use(authenticate);

// Image routes

router.post(
    "/:id/image",
    validateId,
    uploadLimiter,
    uploadImage,
    imageController.upload
);

router.get(
    "/:id/image",
    validateId,
    imageController.getImage
);

router.delete(
    "/:id/image",
    validateId,
    imageController.remove
);

// Inventory CRUD routes

router.get(
    "/",
    controller.getAll
);

router.get(
    "/:id",
    validateId,
    controller.getById
);

router.post(
    "/",
    validateClothes,
    controller.create
);

router.put(
    "/:id",
    validateId,
    validateClothes,
    controller.update
);

router.delete(
    "/:id",
    validateId,
    controller.remove
);

module.exports = router;