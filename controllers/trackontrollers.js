const trackModel = require("../Models/trackSchema");

const Add_Food_track = async (req, res) => {
    let user_data = req.body;
    try {
        let data = await trackModel.create(user_data);
        res.status(201).send({ "Message": "Food item added to your Track" })
    }
    catch (error) {
        res.status(500).send({ "Message": "Failed to add" });
        console.log(error);
    }
}

const Get_Foodtrack_Id = async (req, res) => {
    let user_id = req.params.id;
    try {
        let data = await trackModel.find({ userId: user_id })
        res.status(201).send(data);
    }
    catch (error) {
        res.status(500).send({ "Message": "Failed to Find data" });
        console.log(error);
    }
}

const Get_Foodtrack_ID_Date = async (req, res) => {
    let user_date = new Date(req.params.date);
    let stringDate = user_date.getDate() + "/" + (user_date.getMonth() + 1) + "/" + user_date.getFullYear();
    let id = req.params.id;

    try {
        let data = await trackModel.find({ userId: id, date: stringDate }).populate("userId")
        res.status(201).send(data);
    }

    catch (error) {
        res.status(500).send({ "Message": "Failed to Find data" });
        console.log(error);
    }
}

module.exports = { Add_Food_track, Get_Foodtrack_Id, Get_Foodtrack_ID_Date };