import { EventEmitter } from "events";
import { sendEmail } from "../../service/sendEmail.js"
import { generateToken } from "../token/generateToken.js";

export const eventEmitter =new EventEmitter
eventEmitter.on("sendEmail",async(data)=>{
   const {email}=data
    const token = await generateToken({ payload: { email }, SIGNATURE: process.env.SIGNATURE, options: { expiresIn: 60 * 60 } });
    const link = `http://127.0.0.1:3000/users/confirmEmail/${token}`;
    const isSend = await sendEmail({
        to: email,
        subject: "Confirm Your Email",
        html: `<a href="${link}">Confirm Email</a>`,
        text: `Please confirm your email by clicking the link: ${link}`
    });

    if (!isSend) {
        throw new Error("Failed to send confirmation email.", { cause: 400 });

    }

})
