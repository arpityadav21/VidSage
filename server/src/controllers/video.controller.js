import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Video } from "../models/video.model.js"
import { getTranscript } from "../utils/transcript.js"
import { generateContent } from "../utils/gemini.js"


const extractJSON = (text) => {
    const cleaned = text.replace(/```json|```/g, "").trim()
    const start = cleaned.indexOf("{")
    const end = cleaned.lastIndexOf("}")
    return JSON.parse(start >= 0 ? cleaned.slice(start, end + 1) : cleaned)
}

const stripLetter = (text) => String(text).replace(/^[A-D][\).:]\s+/, "").trim()

const normalizeQuiz = (quiz = []) => quiz.map((q) => {
    const options = (q.options || []).map(stripLetter).slice(0, 4)
    if (!q.question || options.length < 2) return null

    let index = Number.isInteger(q.answerIndex) ? q.answerIndex : -1
    if (index < 0 && q.answer !== undefined) {
        const answer = String(q.answer).trim()
        if (/^[A-D]$/i.test(answer)) {
            index = answer.toUpperCase().charCodeAt(0) - 65
        } else {
            index = options.findIndex(o => o.toLowerCase() === stripLetter(answer).toLowerCase())
        }
    }
    if (index < 0 || index >= options.length) return null

    return {
        question: String(q.question).trim(),
        options,
        answer: options[index],
        answerIndex: index,
        explanation: String(q.explanation || "").trim()
    }
}).filter(Boolean)

const quizPrompt = (material, avoid = "") => `From this study material, return ONLY a JSON object shaped like:
{"flashcards":[{"question":"...","answer":"..."}],"quiz":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]}
Rules: write 5 flashcards and 5 quiz questions. Every quiz question has exactly 4 options written out in full, with no "A)" prefixes, and exactly one is correct. answerIndex is the 0-based position of the correct option, and the correct answers should be spread across different positions. explanation is one short sentence. No other text.${avoid}

${material}`

const processVideo = asyncHandler(async (req, res) => {
    const { youtubeUrl } = req.body

    if (!youtubeUrl) {
        throw new ApiError(400, "YouTube URL is required")
    }

    const { videoId, transcript, title, authorName } = await getTranscript(youtubeUrl)

    const summary = await generateContent(`Summarize this transcript in 100 words:\n${transcript}`)

const notesAndChapters = await generateContent(`From this transcript, give me:
NOTES:
(write bullet point study notes here)

CHAPTERS:
(list the main topics covered)

Transcript:\n${transcript}`)

const flashcardsAndQuiz = await generateContent(quizPrompt(`Transcript:
${transcript}`))

let notes = "", chapters = "", flashcards = [], quiz = []

const parts = notesAndChapters.split('CHAPTERS:')
notes = parts[0].replace('NOTES:', '').trim()
chapters = parts[1]?.trim() || ""
try {
    const p2 = extractJSON(flashcardsAndQuiz)
    flashcards = p2.flashcards || []
    quiz = normalizeQuiz(p2.quiz)
} catch(e) { flashcards = []; quiz = [] }
    const video = await Video.create({
    title,  
    authorName,  
    youtubeUrl,
    videoId,
    summary,
    notes,
    chapters,
    flashcards,
    quiz,
    createdBy: req.user._id
})

    return res
        .status(201)
        .json(new ApiResponse(201, video, "Video processed successfully"))
})


const getUserVideos = asyncHandler(async (req, res) => {
    const videos = await Video.find({ createdBy: req.user._id })
        .sort({ createdAt: -1 })

    return res
        .status(200)
        .json(new ApiResponse(200, videos, "Videos fetched successfully"))
})


const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    const video = await Video.findOne({ 
        _id: videoId, 
        createdBy: req.user._id 
    })

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Video fetched successfully"))
})


const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const { tags, rating, personalNotes } = req.body

    const video = await Video.findOneAndUpdate(
        { _id: videoId, createdBy: req.user._id },
        { $set: { tags, rating, personalNotes } },
        { new: true }
    )

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Video updated successfully"))
})


const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    const video = await Video.findOneAndDelete({
        _id: videoId,
        createdBy: req.user._id
    })

    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Video deleted successfully"))
})


const askQuestion = asyncHandler(async (req, res) => {
    const { question, context } = req.body

    if (!question || !context) {
        throw new ApiError(400, "Question and context are required")
    }

    const answer = await generateContent(
        `You are a study assistant. Answer the following question based only on this video content:\n\n${context}\n\nQuestion: ${question}\n\nAnswer clearly and concisely.`
    )

    return res
        .status(200)
        .json(new ApiResponse(200, { answer }, "Answer generated"))
})


const regenerateQuiz = asyncHandler(async (req, res) => {
    const video = await Video.findOne({ _id: req.params.videoId, createdBy: req.user._id })
    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    const previous = (video.quiz || []).map(q => q.question).filter(Boolean).join(" | ")
    const material = `Title: ${video.title}\n\nSummary: ${video.summary}\n\nNotes: ${video.notes}\n\nChapters: ${video.chapters}`
    const avoid = previous ? `\nWrite different questions from these earlier ones: ${previous}` : ""

    const raw = await generateContent(quizPrompt(material, avoid))
    let quiz = []
    try {
        quiz = normalizeQuiz(extractJSON(raw).quiz)
    } catch (e) {
        quiz = []
    }

    if (quiz.length < 3) {
        throw new ApiError(502, "Could not generate a quiz this time. Please try again.")
    }

    video.quiz = quiz
    video.quizBest = null
    video.quizLast = null
    video.quizAttempts = 0
    await video.save()

    return res.status(200).json(new ApiResponse(200, video, "New quiz generated"))
})


const saveQuizScore = asyncHandler(async (req, res) => {
    const score = Number(req.body.score)
    const total = Number(req.body.total)

    if (!Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) {
        throw new ApiError(400, "Invalid score")
    }

    const percent = Math.round((score / total) * 100)
    const video = await Video.findOne({ _id: req.params.videoId, createdBy: req.user._id })
    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    video.quizLast = percent
    video.quizAttempts = (video.quizAttempts || 0) + 1
    if (video.quizBest === null || video.quizBest === undefined || percent > video.quizBest) {
        video.quizBest = percent
    }
    await video.save()

    return res.status(200).json(new ApiResponse(200, video, "Score saved"))
})


export { regenerateQuiz, saveQuizScore, processVideo, getUserVideos, getVideoById, updateVideo, deleteVideo, askQuestion }