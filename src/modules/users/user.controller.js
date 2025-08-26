import { Router } from "express"
import * as UC from './user.service.js'
import { authentication } from "../../middleware/authentication.js"
import { validation } from "../../middleware/validation.js"
import { signUpSchema } from "./user.validation.js"
import { allowedExtensions, Multer } from "../../middleware/multer.js"
import messageRouter from "../messages/message.controller.js"
const userRouter = Router()

userRouter.use("/:id/messages", messageRouter)

userRouter.post("/signUp",

    Multer({
        customPath: "user",
        customElements: allowedExtensions.image
    }).fields([
        { name: "attachment", maxCount: 1 },
        { name: "attachments", maxCount: 2 }
    ])
    ,
    validation(signUpSchema)
    ,
    UC.signUp);

userRouter.patch(
    "/updateProfileImage",
    authentication,
    Multer({
        customPath: "user",
        customElements: allowedExtensions.image
    }).single("attachment"),
    UC.updatedProfileImage
);


userRouter.patch(
    "/UpdateCoverImages",
    authentication,
    Multer({
        customPath: "user",
        customElements: allowedExtensions.image
    }).single("attachment"),
    UC.updatedCoverImage
);


userRouter.patch(
    "/deletFolder",
    authentication,
    Multer({
        customPath: "user",
        customElements: allowedExtensions.image
    }).single("attachment"),
    UC.deletFolder
);

userRouter.post("/logIn", UC.logIn)
userRouter.post("/loginWithGmail", UC.loginWithGmail)

userRouter.patch("/updateUser", authentication, UC.updateUser)
userRouter.delete("/deleteUser", UC.deleteUser)
userRouter.get("/getUser", authentication, UC.getUser)
userRouter.get("/confirmEmail/:token", UC.confirmEmail)

export default userRouter