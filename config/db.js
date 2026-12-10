const mongoose = require("mongoose");

//Connect mongoDB
const connectDb = async () => {
    try {
        let data = await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to database")
    }
    catch (error) {
        console.log(error, "Failed to connnect DB")
    }
}

module.exports = connectDb;