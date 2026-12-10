const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../Models/userSchema");

const Register = async (req, res) => {
    let user_cred = req.body;
    try {
        bcrypt.hash(user_cred.password, 10, async (error, hp) => {
            if (!error) {
                user_cred.password = hp;
                let data = await userModel.create(user_cred)
                    .then(() => {
                        res.status(201).send("User created");
                    })
                    .catch((error) => {
                        console.log(error);
                    })
            }
        })
    }
    catch (error) {
        console.log(error);
        res.status(500);
    }
}

const Login = async (req, res) => {
    let user_cred = req.body;
    try {
        let data = await userModel.findOne({ email: user_cred.email });
        if (data) {
            bcrypt.compare(user_cred.password, data.password, (error, success) => {
                if (error) {
                    return res.status(500).send(error);
                }
                if (success) {
                    jwt.sign({ id: data._id, role: data.role, email: data.email }, process.env.secret_key, (error, token) => {
                        if (error) {
                            return res.status(500).send(error);
                        }
                        res.send({
                            message: "The login is successful",
                            Token: token
                        });
                    });
                }
                else {
                    res.status(401).send({ message: "Invalid password" });
                }
            });
        }
        else {
            res.status(404).send({ message: "User not found" });
        }
    }
    catch (error) {
        res.status(500).send(error);
    }
}

const view_Users = async (req, res) => {
    try {
        let data = await userModel.find()
        res.status(200).send(data);
    }
    catch (error) {
        console.log(error);
        res.status(500).send("Server failed to load");
    }
}

module.exports = { Login, Register, view_Users};