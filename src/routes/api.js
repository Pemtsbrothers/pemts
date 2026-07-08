const express = require("express");
const router = express.Router();

const api = require("../controllers/apiController");

router.get("/", api.home);
router.get("/health", api.health);
router.get("/version", api.version);
router.get("/samuel", api.samuel);
router.get("/roadmap", api.roadmap);
router.get("/services", api.services);

module.exports = router;
