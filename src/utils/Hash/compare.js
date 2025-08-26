import * as  bcrypt from "bcrypt"

export const Compare = async ({ planText, cipherText } = {}) => {
    return bcrypt.compareSync(planText, cipherText);

}