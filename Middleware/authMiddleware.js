const jwt = require("jsonwebtoken");

//Middleware function
const user_middleware = (req, res, next) => {
    let auth = req.headers.authorization;
    if (!auth) {
        res.status(401).send({ "message": "not auth" })
    } else {
        let token = auth.split(" ")[1];
        if (!token) {
            res.status(401).send({ "Message": "Invlid Authorization" });
        } else {
            jwt.verify(token, process.env.secret_key, (error, success) => {
                if (success) {
                    req.user = success;
                    console.log(success);
                    next();
                }
                else {
                    res.status(401).send({ "Message": "Invlid Token" })
                }
            })
        }
    }
}
const admin_middleware = (req, res, next) => {
    if (req.user.role != "admin") {
        res.status(401).send("Only admins are allowed");
    }
    else {
        next();
    }
}
module.exports = { user_middleware, admin_middleware };