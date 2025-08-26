import express from 'express'
import bootstrap from './src/app.controller.js'
export * from "./src/utils/cloudinary/index.js"
const app = express()
const port = process.env.PORT
bootstrap(app, express)
app.listen(port, () => console.log(`Example app listening on port ${port}!`))
//              --env-file=.env index.js