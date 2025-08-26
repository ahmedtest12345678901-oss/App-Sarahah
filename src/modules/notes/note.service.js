import jwt from "jsonwebtoken";
import userModel from "../../db/model/user.model.js";
import noteModel from "../../db/model/note.model.js";




export const addNote = async (req, res, next) => {
    try {


        const { title, content, userId } = req.body

        const { authorization } = req.headers
        const decoded = jwt.verify(authorization, "token")

        const user = await userModel.findById(decoded.id)

        if (!user) {
            return res.status(404).json({ message: "user not found" })
        }

        if (userId !== decoded.id) {
            return res.status(409).json({ message: "user not allow to add note" })

        }

        const note = await noteModel.create({ title, content, userId })
        return res.status(201).json({ message: "note Created Successfully............", note })






    } catch (error) {
        return res.status(500).json({ message: "server error", error: error.message });

    }
}



export const updatedNote = async (req, res, next) => {
    try {

        const { authorization } = req.headers
        const decoded = jwt.verify(authorization, "token")

        const user = await userModel.findById(decoded.id)

        if (!user) {
            return res.status(404).json({ message: "user not found" })
        }

        const { noteId } = req.params;

        const note = await noteModel.findById(noteId)

        if (!note) {
            return res.status(404).json({ message: "note not found" })
        }

        if (note.userId.toString() !== decoded.id) {
            return res.status(409).json({ message: "you are not owner" });
        }

        const updatedNote = await noteModel.findByIdAndUpdate(noteId, { ...req.body }, { new: true })


        return res.status(201).json({ message: "note Updated Successfully............", updatedNote })






    } catch (error) {
        return res.status(500).json({ message: "server error", error: error.message });

    }
}




export const replacedNote = async (req, res, next) => {
    try {

        const { authorization } = req.headers
        const decoded = jwt.verify(authorization, "token")

        const user = await userModel.findById(decoded.id)

        if (!user) {
            return res.status(404).json({ message: "user not found" })
        }

        const { noteId } = req.params;

        const note = await noteModel.findById(noteId)

        if (!note) {
            return res.status(404).json({ message: "note not found" })
        }

        if (!note.userId) {
            return res.status(404).json({ message: "note have a Valid UserId" })
        }
        if (note.userId.toString() !== decoded.id) {
            return res.status(409).json({ message: "you are not owner" });
        }


        const newNote = await noteModel.replaceOne({ _id: noteId }, { ...req.body }, { new: true })


        return res.status(201).json({ message: "note Updated Successfully............", newNote })






    } catch (error) {
        return res.status(500).json({ message: "server error", error: error.message });

    }
}