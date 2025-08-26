import joi from "joi";
import { generalRules } from "../../utils/generalRules.js";



export const signUpSchema = {
  body: joi.object({
    userName: generalRules.userName,
    email: generalRules.email,
    password: generalRules.password,
    phone: generalRules.phone,
    age: generalRules.age,
  }).required(),

  files: joi.object({
    attachment: joi.array().items(generalRules.file.required()).required(),
    attachments: joi.array().items(generalRules.file.required()).required()

  }).required()

};


