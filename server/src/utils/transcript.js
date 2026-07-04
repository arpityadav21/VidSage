import { YoutubeTranscript } from "youtube-transcript"

const getTranscript = async (youtubeUrl) => {
    const urlObj = new URL(youtubeUrl)
    const videoId = urlObj.searchParams.get("v")

    const oEmbedRes = await fetch(`https://www.youtube.com/oembed?url=${youtubeUrl}&format=json`)
    const oEmbedData = await oEmbedRes.json()
    const title = oEmbedData.title
    const authorName = oEmbedData.author_name

    if (!videoId) {
        throw new Error("Invalid YouTube URL")
    }

    const transcriptArr = await YoutubeTranscript.fetchTranscript(videoId)
    
    const transcript = transcriptArr
        .map(item => item.text)
        .join(" ")
        .slice(0, 8000) 

    return { videoId, transcript, title, authorName }
}

export { getTranscript }