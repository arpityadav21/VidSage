import Spinner from '../components/Spinner'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import Prose from '../components/Prose'
import Quiz from '../components/Quiz'
import ExportMenu from '../components/ExportMenu'
import { splitNotesAndChapters } from '../utils/notes'

function StudyPage() {
    const { videoId } = useParams()
    const [video, setVideo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('summary')
    const [flipped, setFlipped] = useState({})
    const [messages, setMessages] = useState([])
    const [userInput, setUserInput] = useState('')
    const [aiLoading, setAiLoading] = useState(false)

    useEffect(() => {
        const fetchVideo = async () => {
            try {
                const res = await api.get(`/videos/${videoId}`)
                setVideo(res.data.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchVideo()
    }, [videoId])

    const handleAskAI = async (preset) => {
        const question = (typeof preset === 'string' ? preset : userInput).trim()
        if (!question) return
        setUserInput('')
        setMessages(prev => [...prev, { role: 'user', text: question }])
        setAiLoading(true)
        try {
            const res = await api.post('/videos/ask', {
                question,
                context: `Title: ${video.title}\n\nSummary: ${video.summary}\n\nNotes: ${video.notes}\n\nChapters: ${video.chapters}`
            })
            setMessages(prev => [...prev, { role: 'ai', text: res.data.data.answer }])
        } catch {
            setMessages(prev => [...prev, { role: 'ai', text: 'I could not answer that. Please try again.' }])
        } finally {
            setAiLoading(false)
        }
    }

    if (loading) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white"><Spinner size={36} /></div>
    if (!video) return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-gray-300 text-xl">Video not found</div>

    const { notes, chapters } = splitNotesAndChapters(video)

    const tabs = [
        { id: 'summary', label: 'Summary' },
        { id: 'notes', label: 'Notes' },
        { id: 'chapters', label: 'Chapters' },
        { id: 'flashcards', label: 'Flashcards' },
        { id: 'quiz', label: 'Quiz' },
        { id: 'ask ai', label: 'Ask AI' },
    ]
    const suggestions = ['Explain the main idea simply', 'What should I remember for an exam?', 'Give me 3 practice questions']

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <div className="max-w-4xl mx-auto px-6 pt-10 pb-16">
                <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
                    <div className="min-w-0">
                        <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-2">{video.title || video.videoId}</h1>
                        <p className="text-gray-400">
                            {video.authorName && <span>{video.authorName} · </span>}
                            <a href={video.youtubeUrl} target="_blank" rel="noreferrer" className="text-marker hover:underline">Watch on YouTube</a>
                        </p>
                    </div>
                    <ExportMenu video={video} />
                </div>

                <div role="tablist" className="flex gap-1 border-b border-gray-700 mb-8 overflow-x-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-3 font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors ${
                                activeTab === tab.id ? 'border-marker text-white' : 'border-transparent text-gray-400 hover:text-white'
                            }`}
                        >
                            {tab.label}
                            {tab.id === 'quiz' && video.quizBest != null && <span className="ml-2 text-xs text-marker">{video.quizBest}%</span>}
                        </button>
                    ))}
                </div>

                {activeTab === 'summary' && <Prose text={video.summary} />}
                {activeTab === 'notes' && <Prose text={notes} />}
                {activeTab === 'chapters' && (chapters ? <Prose text={chapters} /> : <p className="text-gray-400">No chapters were generated for this video.</p>)}

                {activeTab === 'flashcards' && (
                    <div>
                        {(!video.flashcards || video.flashcards.length === 0) && <p className="text-gray-400">No flashcards for this video.</p>}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {video.flashcards?.map((card, i) => (
                                <button
                                    key={i}
                                    onClick={() => setFlipped(prev => ({ ...prev, [i]: !prev[i] }))}
                                    className={`flip h-44 text-left ${flipped[i] ? 'flipped' : ''}`}
                                    aria-label={flipped[i] ? 'Showing answer. Click to show question' : 'Showing question. Click to show answer'}
                                >
                                    <div className="flip-inner">
                                        <div className="flip-face bg-gray-800 border border-gray-700 rounded-2xl p-6 flex items-center justify-center text-center">
                                            <p className="text-lg font-semibold">{card.question}</p>
                                        </div>
                                        <div className="flip-face flip-back bg-gray-700 border border-marker/60 rounded-2xl p-6 flex items-center justify-center text-center">
                                            <p className="text-gray-200">{card.answer}</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="text-gray-500 text-sm mt-4">Click a card to flip it.</p>
                    </div>
                )}

                {activeTab === 'quiz' && <Quiz video={video} onVideoChange={setVideo} />}

                {activeTab === 'ask ai' && (
                    <div className="bg-gray-800 rounded-2xl p-6 flex flex-col h-[560px]">
                        <div className="flex-1 overflow-y-auto flex flex-col gap-3 mb-4">
                            {messages.length === 0 && (
                                <div>
                                    <p className="text-gray-400 mb-3">Ask anything about this video. Answers come from its summary, notes and chapters.</p>
                                    <div className="flex flex-wrap gap-2">
                                        {suggestions.map(s => (
                                            <button key={s} onClick={() => handleAskAI(s)} className="px-3 py-1.5 rounded-full border border-gray-600 hover:border-marker text-sm text-gray-300">
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {messages.map((msg, i) => (
                                <div key={i} className={`px-4 py-3 rounded-2xl max-w-2xl ${msg.role === 'user' ? 'bg-marker text-gray-900 self-end' : 'bg-gray-700 self-start'}`}>
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            ))}
                            {aiLoading && (
                                <div className="bg-gray-700 self-start px-4 py-3 rounded-2xl flex items-center gap-2 text-gray-300 text-sm">
                                    <Spinner size={14} /> Thinking...
                                </div>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                                placeholder="Ask something about this video..."
                                className="flex-1 bg-gray-700 text-white rounded-xl px-4 py-3 outline-none"
                            />
                            <button
                                onClick={() => handleAskAI()}
                                disabled={aiLoading}
                                className="bg-marker hover:bg-marker-dark disabled:opacity-60 text-gray-900 px-5 py-3 rounded-xl font-bold"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default StudyPage
