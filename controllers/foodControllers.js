const foodModel = require("../Models/foodSchema");

const add_Food = async (req, res) => {
    let food_data = req.body;
    try {
        let data = await foodModel.create(food_data)
            .then(() => {
                res.status(201).send("Food created");
            })
            .catch((error) => {
                console.log(error);
            })
    }
    catch (error) {
        console.log(error);
        res.status(404).send({ message: "Cannot add an dish" });
    }
}

const get_Food = async (req, res) => {
    try {
        let data = await foodModel.find()
        res.send(data);
    }
    catch (error) {
        console.log(error);
        res.status(500).send("Server failed to load");
    }
}

const search_Food = async (req, res) => {
    let userFood = req.params.name;
    try {
        let data = await foodModel.find({ name: { $regex: userFood, $options: 'i' } })
        if (data) {
            res.status(201).send(data);
        } else {
            res.status(404).send("Data not found");
        }
    }
    catch (error) {
        res.status(500).send("Server failed to load");
    }
}

module.exports = { add_Food, get_Food, search_Food };