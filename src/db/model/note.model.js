import mongoose, { Schema } from "mongoose";

const noteSchema = new Schema({
    title: {
        type: String,
        required: true,
        validate: {
            validator: function (v) {
                return !v || v !== v.toUpperCase()
            },
            message: props => `${props.value}is not a valid title `
        }
    },
    content: {
        type: String,
        required: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',

    }
}, { timestamps: true })

const noteModel = mongoose.models.Note || mongoose.model("Note", noteSchema);

export default noteModel