const getTranscript = async (youtubeUrl) => {
    const urlObj = new URL(youtubeUrl)
    const videoId = urlObj.searchParams.get("v")

    if (!videoId) throw new Error("Invalid YouTube URL")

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

    if (!data.content) throw new Error("No transcript available for this video")

    const transcript = data.content
        .map(item => item.text)
        .join(" ")
        .slice(0, 8000)

    return { videoId, transcript, title, authorName }
}

export { getTranscript }
