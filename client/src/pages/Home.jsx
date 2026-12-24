import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const features = [
    { title: 'Summary', desc: 'A short, clear summary of the whole video, so you know what it covers before you dive in.' },
    { title: 'Notes and chapters', desc: 'Study notes in bullet points and a chapter list, so you can find any topic again.' },
    { title: 'Flashcards', desc: 'Flip cards that turn the key ideas into question and answer, ready for revision.' },
    { title: 'Quizzes with scores', desc: 'Four-option questions, instant feedback with explanations, and your best score saved.' },
    { title: 'Ask AI', desc: 'Ask questions about the video in plain language and get answers based on its content.' },
    { title: 'Searchable library', desc: 'Every video you study is saved, so you can search it by title, channel or topic.' },
]

const steps = [
    { title: 'Paste a link', desc: 'Any YouTube video that has captions.' },
    { title: 'Get your study kit', desc: 'Summary, notes, chapters, flashcards and a quiz in under a minute.' },
    { title: 'Test yourself', desc: 'Take the quiz, ask the AI what you missed, and retake it.' },
]

function Home() {
    const { user } = useAuth()

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <section className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
                <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-5">
                    Turn any YouTube lecture into a study kit
                </h1>
                <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-9">
                    VidSage reads the video for you and builds notes, flashcards and a scored quiz, then answers your questions about it.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                    {user ? (
                        <>
                            <Link to="/process" className="bg-marker hover:bg-marker-dark text-gray-900 px-7 py-3 rounded-lg font-bold">Add a video</Link>
                            <Link to="/dashboard" className="border border-gray-600 hover:border-marker px-7 py-3 rounded-lg font-bold">Open your library</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/register" className="bg-marker hover:bg-marker-dark text-gray-900 px-7 py-3 rounded-lg font-bold">Create a free account</Link>
                            <Link to="/login" className="border border-gray-600 hover:border-marker px-7 py-3 rounded-lg font-bold">Log in</Link>
                        </>
                    )}
                </div>
            </section>

            <section className="max-w-5xl mx-auto px-6 pb-20">
                <h2 className="text-2xl font-bold mb-8">How it works</h2>
                <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {steps.map((step, i) => (
                        <li key={step.title} className="border-t-2 border-marker pt-4">
                            <p className="text-marker font-bold mb-1">Step {i + 1}</p>
                            <h3 className="text-lg font-bold mb-1">{step.title}</h3>
                            <p className="text-gray-400">{step.desc}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="max-w-5xl mx-auto px-6 pb-24">
                <h2 className="text-2xl font-bold mb-8">What you get</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {features.map((f) => (
                        <div key={f.title} className="bg-gray-800 border border-gray-700 rounded-2xl p-6">
                            <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                            <p className="text-gray-400">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="text-center pb-8 text-gray-500 text-sm">
                Built by <span className="text-marker font-semibold">Arpit Yadav</span>
            </footer>
        </div>
    )
}

export default Home
