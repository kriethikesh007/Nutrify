const express = require("express");
const router = express.Router();

const { add_Food, get_Food, search_Food } = require("../controllers/foodControllers");
const { user_middleware, admin_middleware } = require("../Middleware/authMiddleware");

router.get("/foods", user_middleware, get_Food);
router.get("/foods/:name", user_middleware, search_Food);
router.post("/add_food", user_middleware, admin_middleware, add_Food);

module.exports = router;