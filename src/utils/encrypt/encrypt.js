import CryptoJS from "crypto-js"

export const encrypt = async ({ planText, SECRET_KEY } = {}) => {
    return CryptoJS.AES.encrypt(planText, SECRET_KEY).toString();

}