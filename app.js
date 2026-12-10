const express = require("express");
const helmet  = require("helmet");
const cors = require("cors");

// Getting routes config's
const userRoutes = require("./Routes/userRoutes");
const trackRoutes = require("./Routes/trackRoutes");
const foodRoutes = require("./Routes/foodRoutes");

//Creating server
const app = express();

//Applying middleware and Security to all Routes
app.use(express.json());
app.use(helmet());
app.use(cors())

//Routes
app.use("/api/users",userRoutes);
app.use("/api/tracks",trackRoutes);
app.use("/api/foods",foodRoutes);

module.exports = app;