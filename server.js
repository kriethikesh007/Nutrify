const app = require("./app");
const connectDb = require("./config/db")
require("dotenv").config();


const startServer = ()=>{
    connectDb();
    app.listen(process.env.port || 3000,()=>{
        console.log(`Server is running on port ${process.env.port || 3000}`)
    })
}

startServer();