import Spinner from '../components/Spinner'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

function Dashboard() {
    const [videos, setVideos] = useState([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const res = await api.get('/videos')
                setVideos(res.data.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchVideos()
    }, [])

    if (loading) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white"><Spinner size={36} /></div>

    const q = query.trim().toLowerCase()
    const shown = q
        ? videos.filter(v => [v.title, v.authorName, v.summary, ...(v.tags || [])].join(' ').toLowerCase().includes(q))
        : videos

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="max-w-6xl mx-auto px-6 py-10">
                <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-extrabold">Your library</h1>
                        <p className="text-gray-400 mt-1">{videos.length} {videos.length === 1 ? 'video' : 'videos'} studied</p>
                    </div>
                    <button
                        onClick={() => navigate('/process')}
                        className="bg-marker hover:bg-marker-dark text-gray-900 px-5 py-2.5 rounded-lg font-bold"
                    >
                        Add a video
                    </button>
                </div>

                {videos.length > 0 && (
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title, channel or topic"
                        aria-label="Search your library"
                        className="w-full md:w-96 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 mb-8 outline-none focus:border-marker"
                    />
                )}

                {videos.length === 0 ? (
                    <div className="text-center text-gray-400 mt-20">
                        <p className="text-xl text-white font-semibold">Your library is empty</p>
                        <p className="mt-2">Paste a YouTube link and VidSage turns it into notes, flashcards and a quiz.</p>
                    </div>
                ) : shown.length === 0 ? (
                    <p className="text-gray-400">No videos match "{query}".</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {shown.map(video => (
                            <button
                                key={video._id}
                                onClick={() => navigate(`/study/${video._id}`)}
                                className="text-left bg-gray-800 border border-gray-700 hover:border-marker rounded-2xl p-6 transition-colors flex flex-col"
                            >
                                <h2 className="text-lg font-bold mb-1 line-clamp-2">{video.title || video.videoId}</h2>
                                <p className="text-sm text-gray-400 mb-3">{video.authorName}</p>
                                <p className="text-gray-400 text-sm line-clamp-3 mb-4">{video.summary}</p>
                                <div className="mt-auto flex items-center justify-between text-xs text-gray-400">
                                    <span>{new Date(video.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                    {video.quizBest != null
                                        ? <span className="px-2 py-1 rounded-full bg-marker/15 text-marker font-semibold">Quiz best {video.quizBest}%</span>
                                        : <span className="px-2 py-1 rounded-full bg-gray-700">Quiz not taken</span>}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Dashboard
