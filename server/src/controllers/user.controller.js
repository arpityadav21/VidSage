import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { User } from "../models/user.model.js"


const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body

    if (![name, email, password].every(field => typeof field === "string" && field.trim() !== "")) {
        throw new ApiError(400, "All fields are required")
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/
    if (!emailPattern.test(email.trim())) {
        throw new ApiError(400, "Please enter a valid email address")
    }

    if (password.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters")
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() })
    if (existingUser) {
        throw new ApiError(409, "User with this email already exists")
    }

    const user = await User.create({
        name: name.trim(),
        email: email.trim(),
        password
    })

    const accessToken = user.generateAccessToken()

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    }

    return res
        .status(201)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(201, { user: { _id: user._id, name: user.name, email: user.email }, accessToken }, "User registered successfully"))
})


const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required")
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials")
    }

    const accessToken = user.generateAccessToken()

    const options = {
    httpOnly: true,
    secure: true,
    sameSite: 'none'
}

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(200, { user: { _id: user._id, name: user.name, email: user.email }, accessToken }, "Login successful"))
})


const logoutUser = asyncHandler(async (req, res) => {
    const options = {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    }

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .json(new ApiResponse(200, {}, "Logout successful"))
})


export { registerUser, loginUser, logoutUser }




