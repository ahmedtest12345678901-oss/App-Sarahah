import jwt from "jsonwebtoken";
import userModel from "../db/model/user.model.js";
import { verifyToken } from "../utils/token/verifyToken.js";



export const authentication = async (req, res, next) => {
    try {
        const { authorization } = req.headers;

        if (!authorization) {
            return res.status(401).json({ message: "Token is required" });
        }

        const [prefix, token] = authorization.split(' ');

        if (!prefix || !token) {
            return res.status(400).json({ message: "Invalid token format" });
        }

        let signature = '';
        if (prefix.toLowerCase() === "bearer") {
            signature = "user";
        } else if (prefix.toLowerCase() === "admin") {
            signature = "admin";
        } else {
            return res.status(400).json({ message: "Invalid prefix token" });
        }

    const decoded = await verifyToken({token:token, SIGNATURE:process.env.SIGNATURE});
        const user = await userModel.findById(decoded.id);

        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }


        req.user = user;
        return next();

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

