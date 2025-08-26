import mongoose, { Schema, Types } from "mongoose";
import { type } from "os";
export let userRole = {
    user: 'user',
    admin: 'admin'
}
export let userProvider = {
    system: 'system',
    google: 'google'
}
const userSchema = new Schema({
    userName: {
        type: String,
        required: true,
        minlength: 2,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    phone: {
        type: String,
    },
    age: {
        type: Number,
        min: 18,
        max: 60
    },
    role: {
        type: String,
        enum: Object.values(userRole),
        default: userRole.user
    },
    provider: {
        type: String,
        enum: Object.values(userProvider),
        default: userProvider.system

    },
    profileImage: {
        secure_url: { type: String },
        public_id: { type: String }
    },
    coverImages: [
        {
            secure_url: { type: String },
            public_id: { type: String }
        }
    ],
    confirmed: {
        type: Boolean,
        default: false
    }

}, { timestamps: true })
const userModel = mongoose.model.User || mongoose.model("User", userSchema)
export default userModel
