const express = require("express");

const controller = require("../controllers/dashboard.controller");
const devUser = require("../middleware/dev-user.middleware");

const router = express.Router();

router.get(
    "/",
    devUser,
    controller.getStatistics
);

module.exports = router;
