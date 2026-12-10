const express = require("express");
const router = express.Router()

const { Login, Register, view_Users } = require("../controllers/userControllers");
const { user_middleware, admin_middleware } = require("../Middleware/authMiddleware");
const rateLimit = require("../Middleware/rateLimiter")

router.post("/login", rateLimit, Login);
router.post("/register", rateLimit, Register);
router.get("/users", user_middleware, admin_middleware, view_Users);

module.exports = router;