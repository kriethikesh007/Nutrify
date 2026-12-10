const express = require("express");
const router = express.Router()

const { Login, Register } = require("../controllers/userControllers");
const rateLimit = require("../Middleware/rateLimiter")

router.post("/login", rateLimit, Login);
router.post("/register", rateLimit, Register);

module.exports = router;