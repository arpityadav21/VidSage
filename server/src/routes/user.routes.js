import { Router } from "express"
import { registerUser, loginUser, logoutUser } from "../controllers/user.controller.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"

const router = Router()

router.route("/register").post(registerUser)
router.route("/login").post(loginUser)
router.route("/me").get(verifyJWT, (req, res) => {
    res.status(200).json(new ApiResponse(200, { user: req.user }, "Current user"))
})
router.route("/logout").post(verifyJWT, logoutUser)

export default router