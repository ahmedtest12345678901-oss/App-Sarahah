import mongoose, { Schema } from "mongoose";


const messageSchema = new Schema({
    content: {
        type: String,
        required: true,
        minLength: 1
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
},
    {
        timeseries: true
    })


const messageModel = mongoose.models.Message || mongoose.model("Message", messageSchema)
export default messageModel
