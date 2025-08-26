import joi from "joi";

export const generalRules = {
  userName: joi.string().alphanum().required(),
  email: joi.string().email().required(),
  password: joi.string().required(),
  confirmPassword: joi.string().valid(joi.ref("password")).required(),
  phone: joi.string().required(),
  age: joi.number().min(18).max(60).required(),

  file: joi.object({
    fieldname: joi.string().required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().valid(
      "image/jpeg",
      "image/png",
      "video/mp4",
    ).required(),
    path: joi.string().required(),
    size: joi.number().required()
  }).unknown(true) 
};
