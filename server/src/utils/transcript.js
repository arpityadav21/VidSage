import { YoutubeTranscript } from "youtube-transcript"

const getTranscript = async (youtubeUrl) => {
    const urlObj = new URL(youtubeUrl)
    const videoId = urlObj.searchParams.get("v")

    if (!videoId) throw new Error("Invalid YouTube URL")

    const response = await fetch(
        `https://www.youtube.com/watch?v=${videoId}`,
        {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept-Language': 'en-US,en;q=0.9',
            }
        }
    )
    
    const html = await response.text()
    const match = html.match(/"captionTracks":(\[.*?\])/)
    
    if (!match) throw new Error("No captions available for this video")
    
    const tracks = JSON.parse(match[1])
    const englishTrack = tracks.find(t => t.languageCode === 'en') || tracks[0]
    
    if (!englishTrack) throw new Error("No English captions found")
    
    const captionResponse = await fetch(englishTrack.baseUrl)
    const captionXml = await captionResponse.text()
    
    const transcript = captionXml
        .replace(/<[^>]*>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 8000)
    
    return { videoId, transcript, title, authorName }
}

export { getTranscript }

