import userModel, { userProvider, userRole } from "../../db/model/user.model.js"
import * as  bcrypt from "bcrypt"
import CryptoJS from "crypto-js"
import jwt from "jsonwebtoken"
import { sendEmail } from "../../service/sendEmail.js"
import cloudinary from "../../utils/cloudinary/index.js"
import { generateToken } from "../../utils/token/generateToken.js"
import { verifyToken } from "../../utils/token/verifyToken.js"
import { Hash } from "../../utils/Hash/hash.js"
import { Compare } from "../../utils/Hash/compare.js"
import { encrypt } from "../../utils/encrypt/encrypt.js"
import { decrypt } from "../../utils/encrypt/decrypt.js"
import { eventEmitter } from "../../utils/emailEvent/index.js"
import { auth, OAuth2Client } from 'google-auth-library';
import { nanoid } from "nanoid";




export const signUp = async (req, res, next) => {

    const { userName, email, password, age, phone } = req.body;

    if (!req.files?.attachment?.length || !req.files?.attachments?.length) {
        throw new Error("Profile image and cover images are required", { cause: 404 });
    }

    const coverPaths = [];
    for (const file of req.files.attachments) {
        const { secure_url, public_id } = await cloudinary.uploader.upload(file.path, {
            folder: "sarahApp/users/coverImages",
        });
        coverPaths.push({ secure_url, public_id });
    }

    const { secure_url: profileUrl, public_id: profileId } =
        await cloudinary.uploader.upload(req.files.attachment[0].path, {
            folder: "sarahApp/users/profileImages",
        });

    const isEmailExists = await userModel.findOne({ email });
    if (isEmailExists) {
        throw new Error("Email already exists", { cause: 409 });
    }

    const hashPassWord = await Hash({
        planText: password,
        SALT_ROUNDS: +process.env.SALT_ROUND,
    });

    const encryptedPhone = await encrypt({
        planText: phone,
        SECRET_KEY: process.env.SECRET_KEY,
    });

    const user = await userModel.create({
        userName,
        email,
        password: hashPassWord,
        age,
        phone: encryptedPhone,
        coverImages: coverPaths,
        profileImage: { secure_url: profileUrl, public_id: profileId },
    });

    return res.status(201).json({
        message: "User created successfully...",
        user,
    });

};



export const confirmEmail = async (req, res, next) => {

    const { token } = req.params;
    if (!token) {
        throw new Error("Token not found.", { cause: 400 });

    }

    const decoded = await verifyToken({ token: token, SIGNATURE: process.env.SIGNATURE });

    const user = await userModel.findOne({ email: decoded.email, confirmed: false });
    if (!user) {
        throw new Error("User not found or already confirmed.", { cause: 404 });

    }

    user.confirmed = true;
    await user.save();

    return res.status(200).json({ message: "Email confirmed successfully." });

};



export const logIn = async (req, res, next) => {



    const { email, password } = req.body

    const user = await userModel.findOne({ email })
    if (!user) {
        throw new Error("User not found or already confirmed.", { cause: 404 });

    }

    const matchPass = await Compare({ planText: password, cipherText: user.password })

    if (!matchPass) {
        throw new Error("User not found", { cause: 404 });

    }

    const token = await generateToken({
        payload: { id: user._id, email: user.email }
        ,

        SIGNATURE: user.role == userRole.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN
        ,
        options: { expiresIn: "10h" }
    })


    const refreshToken = await generateToken({
        payload: { id: user._id },
        SIGNATURE: user.role == userRole.user ? "userRefresh" : "adminRefresh",
        options: { expiresIn: "7d" }
    })


    return res.status(201).json({ message: "user_login", token, refreshToken })



}

export const loginWithGmail = async (req, res, next) => {
    const { idToken } = req.body

    const client = new OAuth2Client();
    async function verify() {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_ID,
        });
        return ticket.getPayload();
    }

    const { email_verified, email, name, picture } = await verify()

    let user = await userModel.findOne({ email })
    if (!user) {
        user = await userModel.create({
            userName: name,
            email,
            confirmed: email_verified,
            image: picture,
            password: nanoid(),
            provider: userProvider.google
        })
    }

    if (user.provider !== userProvider.google) {
        throw new Error("This email is registered with another login method.")
    }

    const token = await generateToken({
        payload: { id: user._id, email: user.email },
        SIGNATURE: user.role == userRole.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
        options: { expiresIn: "10h" }
    })

    const refreshToken = await generateToken({
        payload: { id: user._id },
        SIGNATURE: user.role == userRole.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
        options: { expiresIn: "7d" }
    })

    return res.status(201).json({
        message: "user_LoginWithGmail",
        token,
        refreshToken
    })
}




export const updateUser = async (req, res, next) => {

    const token = req.headers.authorization;
    if (!token) {
        throw new Error("Token is required", { cause: 401 });

    }

    const decoded = jwt.verify(token, "token");
    const user = await userModel.findById(decoded.id);
    if (!user) {
        throw new Error("User not found", { cause: 404 });
    }

    const updatedUser = { ...req.body };

    if (updatedUser.email && updatedUser.email !== user.email) {
        const isEmailExists = await userModel.findOne({ email: updatedUser.email });
        if (isEmailExists) {
            throw new Error("email already exists", { cause: 409 });

        }
    }

    if (updatedUser.password) {
        delete updatedUser.password;
    }

    const updatedData = await userModel.findByIdAndUpdate(decoded.id, updatedUser, { new: true });

    const { userName, email, age } = updatedData;
    return res.status(201).json({
        message: "user updated successfully",
        updatedUser: { userName, email, age }
    });

};


export const getUser = async (req, res, next) => {

    if (!req.user?.phone) {
        throw new Error("Phone number is missing", { cause: 400 });

    }

    const decryptedPhone = await decrypt({
        cipherText: req.user.phone,
        SECRET_KEY: process.env.SECRET_KEY
    });

    if (!decryptedPhone) {
        throw new Error("Failed to decrypt phone number", { cause: 500 });
    }

    req.user.phone = decryptedPhone;

    return res.status(200).json({
        message: "User information retrieved successfully",
        user: req.user
    });

};


export const deleteUser = async (req, res, next) => {
    const token = req.headers.authorization;
    if (!token) {
        throw new Error("Token is required", { cause: 401 });
    }

    const decoded = jwt.verify(token, "user");

    const user = await userModel.findById(decoded.id);
    if (!user) {
        throw new Error("User not found", { cause: 404 });
    }

    const deletedUser = await userModel.findByIdAndDelete(decoded.id);
    return res.status(200).json({ message: "User deleted successfully", deletedUser });


};



export const updatedProfileImage = async (req, res, next) => {
    const { secure_url, public_id } = await cloudinary.uploader.upload(req.file.path, {
        folder: "sarahApp/users/profileImages"
    });

    const user = await userModel.findById(req.user._id);

    if (user?.profileImage?.public_id) {
        await cloudinary.uploader.destroy(user.profileImage.public_id);
    }

    user.profileImage = { secure_url, public_id };
    await user.save();

    return res.status(200).json({ message: "success", user });
};


export const updatedCoverImage = async (req, res, next) => {
    const { secure_url, public_id } = await cloudinary.uploader.upload(req.file.path, {
        folder: "sarahApp/users/coverImages"
    });

    const user = await userModel.findById(req.user._id);

    if (user?.coverImages?.public_id) {
        await cloudinary.uploader.destroy(user.coverImages.public_id);
    }

    user.coverImages = { secure_url, public_id };
    await user.save();

    return res.status(200).json({ message: "success", user });
};

export const deletFolder = async (req, res, next) => {
    await cloudinary.api.delete_resources_by_prefix("sarahApp/users/coverImages"),
      await cloudinary.api.delete_folder("sarahApp/users/coverImages")
      return res.status(200).json({ message: "Folder Deleted"});
    
}
