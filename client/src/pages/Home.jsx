import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Home() {
    const { user } = useAuth()

    return (
        <div className="min-h-screen bg-gray-900 text-white">

            {/* Hero */}
            <div className="flex flex-col items-center justify-center text-center px-8 py-32">
                <h1 className="text-5xl font-bold mb-4">Study Smarter with <span className="text-indigo-400">VidSage</span></h1>
                <p className="text-gray-400 text-xl max-w-xl mb-8">Your personal AI study companion that remembers everything you've learned from YouTube — and makes sure you actually retain it.</p>
                <div className="flex gap-4">
                    {user ? (
                        <Link to="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-bold">Go to Dashboard</Link>
                    ) : (
                        <>
                            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-bold">Get Started</Link>
                            <Link to="/login" className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg font-bold">Login</Link>
                        </>
                    )}
                </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-16 pb-24">
                {[
                   { title: '📝 Summarize', desc: 'Get instant AI summaries from any YouTube lecture.' },
                   { title: '📚 Chapters', desc: 'Auto-generated chapter breakdowns to navigate content easily.' },
                   { title: '🗒️ Notes', desc: 'Get full length notes from the video to understand properly.' },
                   { title: '🃏 Flashcards', desc: 'Auto-generated flashcards to reinforce what you just learned.' },
                   { title: '🧠 Quiz', desc: 'Test yourself with quizzes and see your score improve with every attempt.' },
                   { title: '🗂️ Library', desc: 'Every video you study is saved to your dashboard — searchable and organized in one place.' },
                ].map((f) => (
                    <div key={f.title} className="bg-gray-800 rounded-xl p-6">
                        <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                        <p className="text-gray-400">{f.desc}</p>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="text-center pb-8 text-gray-500 text-sm">
                Built by <span className="text-indigo-400 font-semibold">Arpit Yadav</span>
            </div>

        </div>
    )
}

export default Home