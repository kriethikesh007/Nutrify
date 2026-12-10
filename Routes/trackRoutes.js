const express = require("express");
const router = express.Router();

const { Add_Food_track, Get_Foodtrack_Id, Get_Foodtrack_ID_Date } = require("../controllers/trackontrollers");
const { user_middleware } = require("../Middleware/authMiddleware");

router.post("/addfoodtrack",user_middleware,Add_Food_track);
router.get("/mytracks/:id",user_middleware,Get_Foodtrack_Id);
router.get("/mytracks/:id/:date",user_middleware,Get_Foodtrack_ID_Date);

module.exports = router;