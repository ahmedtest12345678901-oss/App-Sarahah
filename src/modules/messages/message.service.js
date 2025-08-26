import messageModel from "../../db/model/message.model.js";
import userModel from "../../db/model/user.model.js"

export const createMessage = async (req, res, next) => {

    const { userId, content } = req.body


    if (!await userModel.findOne({ _id: userId, isDeleted: { $exists: false } })) {
        throw new Error("user not exist");

    }
    const message = await messageModel.create({ userId, content })
    return res.status(201).json({ message: "created Message Successfully", message })
}






export const listMessages = async (req, res, next) => {
    const messages = await messageModel.find({
        userId: req?.params?.id
    }).populate({
        path: "userId",
        select: "name"
    })
    return res.status(201).json({ message: "Success", messages })
}




export const getOneMessages = async (req, res, next) => {

    const { id } = req.params

    const message = await messageModel.findOne({
        userId: req?.user?._id, _id: id
    })
    if (!message) {
        throw new Error("message not Found", { cause: 404 });

    }
    return res.status(201).json({ message: "Success", message })
}