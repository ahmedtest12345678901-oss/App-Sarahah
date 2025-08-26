import joi from "joi";


export const createMessageSchema = {
    body: joi.object({
        userId: joi.string().required(),
        content: joi.string().min(1).required()
    }).required()
}

export const getMessage = {
    parms: joi.object({
        
    }).required()
}


