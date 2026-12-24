import { Router } from "express"
import { regenerateQuiz, saveQuizScore, processVideo, getUserVideos, getVideoById, updateVideo, deleteVideo, askQuestion } from "../controllers/video.controller.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.use(verifyJWT)

router.route("/process").post(processVideo)
router.route("/ask").post(askQuestion)
router.route("/").get(getUserVideos)
router.route("/:videoId/quiz").post(regenerateQuiz)
router.route("/:videoId/quiz-score").post(saveQuizScore)
router.route("/:videoId").get(getVideoById)
router.route("/:videoId").patch(updateVideo)
router.route("/:videoId").delete(deleteVideo)

export default router