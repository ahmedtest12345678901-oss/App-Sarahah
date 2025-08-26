import Router from "express";
import * as NS from "./note.service.js"
const noteRouter = Router()


noteRouter.post('/addNote', NS.addNote)

noteRouter.patch('/updatedNote/:noteId', NS.updatedNote)
noteRouter.put('/replacedNote/:noteId', NS.replacedNote)



export default noteRouter
