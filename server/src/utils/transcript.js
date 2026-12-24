import { ApiError } from "./ApiError.js"

const getTranscript = async (youtubeUrl) => {
    let videoId = null
    try {
        const urlObj = new URL(youtubeUrl.trim())
        const host = urlObj.hostname.replace("www.", "")
        if (host === "youtu.be") {
            videoId = urlObj.pathname.slice(1)
        } else if (host.endsWith("youtube.com")) {
            videoId = urlObj.searchParams.get("v") || urlObj.pathname.split("/").filter(Boolean).pop()
            if (urlObj.pathname === "/watch" && !urlObj.searchParams.get("v")) videoId = null
        }
    } catch (e) {
        videoId = null
    }

    if (!videoId) throw new ApiError(400, "Please enter a valid YouTube video link")
    youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`

    // Get title and channel via oEmbed
    const oEmbedRes = await fetch(`https://www.youtube.com/oembed?url=${youtubeUrl}&format=json`)
    const oEmbedData = await oEmbedRes.json()
    const title = oEmbedData.title
    const authorName = oEmbedData.author_name

    // Get transcript via Supadata
    const response = await fetch(`https://api.supadata.ai/v1/youtube/transcript?url=${youtubeUrl}`, {
        headers: {
            'x-api-key': process.env.SUPADATA_API_KEY
        }
    })

    const data = await response.json()

    if (!data.content) throw new ApiError(422, data.message || data.error || "No transcript available for this video")

    const transcript = data.content
        .map(item => item.text)
        .join(" ")
        .slice(0, 8000)

    return { videoId, transcript, title, authorName }
}

export { getTranscript }
