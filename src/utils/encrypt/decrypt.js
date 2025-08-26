import CryptoJS from "crypto-js"



export const decrypt = async ({ cipherText, SECRET_KEY } = {}) => {
    return CryptoJS.AES.decrypt(cipherText, SECRET_KEY).toString(CryptoJS.enc.Utf8);

}



