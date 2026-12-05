
const express = require("express");

const controller = require(
    "../controllers/clothes.controller"
);

const authenticate = require(
    "../middleware/auth.middleware"
);

const {
    validateClothes,
    validateId
} = require(
    "../middleware/validation.middleware"
);

const router = express.Router();

router.use(authenticate);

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