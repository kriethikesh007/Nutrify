// //Importing modules
// const express = require("express");
// const mongoose = require("mongoose");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");
// const helmet = require("helmet");
// const limiter = require("express-rate-limit");
// const userModel = require("./Models/userSchema");
// const foodModel = require("./Models/foodSchema");
// const trackModel = require("./Models/trackSchema");
// const cors = require("cors");
// require("dotenv").config();

// //Create an Server
// const app = express();
// app.use(express.json());
// app.use(helmet());
// app.use(cors());

// const rateLimiter = limiter.rateLimit({
//     windowMs: 5 * 60 * 1000,
//     limit: 500,
//     message: "Too many requests"
// })

// app.use("/login", rateLimiter);
// app.use("/register", rateLimiter);

// //Middleware function
// function middleware(req, res, next) {
//     let auth = req.headers.authorization;
//     if (!auth) {
//         res.status(401).send({ "message": "not auth" })
//     } else {
//         let token = auth.split(" ")[1];
//         if (!token) {
//             res.status(401).send({ "Message": "Invlid Authorization" });
//         } else {
//             jwt.verify(token, process.env.secret_key, (error, success) => {
//                 if (success) {
//                     req.user = success;
//                     console.log(success);
//                     next();
//                 }
//                 else {
//                     res.status(401).send({ "Message": "Invlid Token" })
//                 }
//             })
//         }
//     }
// }

// //Auth middleware
// function AuthMiddleware(req, res, next) {
//     if (req.user.role != "admin") {
//         res.status(401).send("Only admins are allowed");
//     }
//     else {
//         next();
//     }
// }

// //Register Endpoints
// app.post("/register", rateLimiter, async (req, res) => {
//     let user_cred = req.body;
//     try {
//         bcrypt.hash(user_cred.password, 10, async (error, hp) => {
//             if (!error) {
//                 user_cred.password = hp;
//                 let data = await userModel.create(user_cred)
//                     .then(() => {
//                         res.status(201).send("User created");
//                     })
//                     .catch((error) => {
//                         console.log(error);
//                     })
//             }
//         })
//     }
//     catch (error) {
//         console.log(error);
//         res.status(500);
//     }
// })

// // Login Endpoint
// app.post("/login", rateLimiter, async (req, res) => {
//     let user_cred = req.body;
//     try {
//         let data = await userModel.findOne({ email: user_cred.email });
//         if (data) {
//             bcrypt.compare(user_cred.password, data.password, (error, success) => {
//                 if (error) {
//                     return res.status(500).send(error);
//                 }
//                 if (success) {
//                     jwt.sign({ id: data._id, role: data.role, email: data.email }, process.env.secret_key, (error, token) => {
//                         if (error) {
//                             return res.status(500).send(error);
//                         }
//                         res.send({
//                             message: "The login is successful",
//                             Token: token
//                         });
//                     });
//                 }
//                 else {
//                     res.status(401).send({ message: "Invalid password" });
//                 }
//             });
//         }
//         else {
//             res.status(404).send({ message: "User not found" });
//         }
//     }
//     catch (error) {
//         res.status(500).send(error);
//     }
// });

// //Add new foods by admin
// app.post("/add_food", middleware, AuthMiddleware, async (req, res) => {
//     let food_data = req.body;
//     try {
//         let data = await foodModel.create(food_data)
//             .then(() => {
//                 res.status(201).send("Food created");
//             })
//             .catch((error) => {
//                 console.log(error);
//             })
//     }
//     catch (error) {
//         console.log(error);
//         res.status(404).send({ message: "Cannot add an dish" });
//     }
// })

// //Users Endpoint
// app.get("/users", middleware, AuthMiddleware, async (req, res) => {
//     try {
//         let data = await userModel.find()
//         res.status(200).send(data);
//     }
//     catch (error) {
//         console.log(error);
//         res.status(500).send("Server failed to load");
//     }
// })

// //Food Endpoint
// app.get("/foods", middleware, async (req, res) => {
//     try {
//         let data = await foodModel.find()
//         res.send(data);
//     }
//     catch (error) {
//         console.log(error);
//         res.status(500).send("Server failed to load");
//     }
// })

// //Searching an product
// app.get("/foods/:name", middleware, async (req, res) => {
//     let userFood = req.params.name;
//     try {
//         let data = await foodModel.find({ name: { $regex: userFood, $options: 'i' } })
//         if (data) {
//             res.status(201).send(data);
//         } else {
//             res.status(404).send("Data not found");
//         }
//     }
//     catch (error) {
//         res.status(500).send("Server failed to load");
//     }
// })

// //Adding food data into track
// app.post("/addfoodtrack", middleware, async (req, res) => {
//     let user_data = req.body;
//     try {
//         let data = await trackModel.create(user_data);
//         res.status(201).send({ "Message": "Food item added to your Track" })
//     }
//     catch (error) {
//         res.status(500).send({ "Message": "Failed to add" });
//         console.log(error);
//     }
// })

// //Tracking my food
// app.get("/mytracks/:id", middleware, async (req, res) => {
//     let user_id = req.params.id;
//     try {
//         let data = await trackModel.find({ userId: user_id })
//         res.status(201).send(data);
//     }
//     catch (error) {
//         res.status(500).send({ "Message": "Failed to Find data" });
//         console.log(error);
//     }
// })

// //Tracking food at an date
// app.get("/mytracks/:id/:date", middleware, async (req, res) => {
//     let user_date = new Date(req.params.date);
//     let stringDate = user_date.getDate() + "/" + (user_date.getMonth() + 1) + "/" + user_date.getFullYear();
//     let id = req.params.id;

//     try {
//         let data = await trackModel.find({ userId: id, date: stringDate }).populate("userId")
//         res.status(201).send(data);
//     }

//     catch (error) {
//         res.status(500).send({ "Message": "Failed to Find data" });
//         console.log(error);
//     }
// })



// //Connect mongoDB
// mongoose.connect(process.env.MONGO_URL)
//     .then(() => {
//         console.log("Connected to DB");
//     })
//     .catch((error) => {
//         console.log(error);
//     })

// //Assigning the port
// app.listen(process.env.port, () => {
//     console.log("Server is running on port 3000");
// })