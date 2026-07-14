const express = require("express");
const router = express.Router();

const api = require("../controllers/apiController");

router.get("/", api.home);
router.get("/health", api.health);
router.get("/version", api.version);
router.get("/samuel", api.samuel);
router.get("/roadmap", api.roadmap);
router.get("/services", api.services);
router.get("/company", api.company);
router.get("/projects", api.projects);
router.post("/register", api.register);
router.post("/login", api.login);

module.exports = router;
