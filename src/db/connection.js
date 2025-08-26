import chalk from 'chalk';
import mongoose from "mongoose";
const connectionDB = async () => {
    await mongoose.connect(process.env.URL_DB)
        .then(res => {
            console.log(chalk.bgYellow("DB CONNECTION SUCCESSFULLY ..............."));

        }).catch(error => {
            console.log("FAILED TO CONNECT DB ", error);

        })

}
export default connectionDB