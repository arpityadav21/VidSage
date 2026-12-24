import './config.js'
import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import connectDB from "./db/index.js"
import { User } from "./models/user.model.js"
import userRouter from "./routes/user.routes.js"
import videoRouter from "./routes/video.routes.js"

const app = express()

app.use(cors({
    origin: ['https://vid-sage-beta.vercel.app', 'https://vid-sage-ay2.vercel.app'],
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())

app.get("/health", async (req, res) => {
    try {
        await User.countDocuments()
        res.json({ status: "ok" })
    } catch (error) {
        res.status(500).json({ status: "db error" })
    }
})

app.use("/api/v1/users", userRouter)
app.use("/api/v1/videos", videoRouter)

connectDB()
    .then(() => {
        app.listen(process.env.PORT || 8000, () => {
            console.log(`Server running on port ${process.env.PORT}`)
        })
    })
    .catch((error) => {
        console.log("Server failed to start:", error)
    })

app.use((err, req, res, next) => {
    console.error(err)
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error"
    })
})

export { app }