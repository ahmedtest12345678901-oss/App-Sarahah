import rateLimit from "express-rate-limit";
import connectionDB from "./db/connection.js"
import { globalErrorHandler } from "./middleware/globalErrorHendeling.js";
import messageRouter from "./modules/messages/message.controller.js";
import noteRouter from "./modules/notes/note.controller.js";
import userRouter from "./modules/users/user.controller.js"
import cors from "cors"
import morgan from "morgan"
import helmet from "helmet";

var whitelist = ['http://localhost:4200', undefined]
var corsOptions = {
  origin: function (origin, callback) {
    if (whitelist.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  }
}


const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  message: {
    error: "Too many requests, please try again later."
  },
  statusCode: 429
})



const bootstrap = (app, express) => {

  app.use(cors(corsOptions))
  app.use(morgan("dev"))
  app.use(limiter)
  app.use(helmet())

  app.use(express.json());

  connectionDB()
  app.use("uploads", express.static("uploads"))

  app.use("/users", userRouter)

  app.use("/notes", noteRouter)

  app.use("/messages", messageRouter)


  app.use("{/*demo}", (req, res, next) => {
    return res.status(404).json({ message: "Error 404 URL Not Found " })
  })





  app.use(globalErrorHandler);
}
export default bootstrap