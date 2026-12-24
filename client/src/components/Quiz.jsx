import { useMemo, useState } from 'react'
import api from '../api/axios'
import Spinner from './Spinner'

const stripLetter = (t) => String(t).replace(/^[A-D][).:]\s+/, '').trim()

function normalize(quiz = []) {
    return quiz.map((q) => {
        const options = (q.options || []).map(stripLetter)
        let index = Number.isInteger(q.answerIndex) ? q.answerIndex : -1
        if (index < 0 && q.answer != null) {
            const a = String(q.answer).trim()
            index = /^[A-D]$/i.test(a)
                ? a.toUpperCase().charCodeAt(0) - 65
                : options.findIndex(o => o.toLowerCase() === stripLetter(a).toLowerCase())
        }
        return index >= 0 && index < options.length ? { ...q, options, answerIndex: index } : null
    }).filter(Boolean)
}

function Quiz({ video, onVideoChange }) {
    const questions = useMemo(() => normalize(video.quiz), [video.quiz])
    const [current, setCurrent] = useState(0)
    const [picked, setPicked] = useState(null)
    const [results, setResults] = useState([])
    const [finished, setFinished] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const restart = () => {
        setCurrent(0); setPicked(null); setResults([]); setFinished(false); setError('')
    }

    const generateNew = async () => {
        setBusy(true); setError('')
        try {
            const res = await api.post(`/videos/${video._id}/quiz`)
            onVideoChange(res.data.data)
            restart()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not generate a new quiz. Try again.')
        } finally {
            setBusy(false)
        }
    }

    const choose = (index) => {
        if (picked !== null) return
        setPicked(index)
        setResults(prev => [...prev, { picked: index, correct: index === questions[current].answerIndex }])
    }

    const next = async () => {
        if (current + 1 < questions.length) {
            setCurrent(current + 1)
            setPicked(null)
            return
        }
        setFinished(true)
        const score = results.filter(r => r.correct).length
        try {
            const res = await api.post(`/videos/${video._id}/quiz-score`, { score, total: questions.length })
            onVideoChange(res.data.data)
        } catch (err) {
            console.error(err)
        }
    }

    const newQuizButton = (
        <button onClick={generateNew} disabled={busy} className="px-5 py-2.5 rounded-lg bg-gray-700 hover:bg-gray-600 font-semibold flex items-center gap-2 disabled:opacity-70">
            {busy ? <><Spinner size={16} /> Writing new questions...</> : 'Generate new questions'}
        </button>
    )

    if (questions.length === 0) {
        return (
            <div className="bg-gray-800 rounded-2xl p-8 max-w-2xl">
                <h2 className="text-xl font-bold mb-2">No quiz yet</h2>
                <p className="text-gray-400 mb-5">This video has no usable quiz questions. Generate a fresh set from your notes.</p>
                {error && <p className="text-rose-400 mb-4">{error}</p>}
                {newQuizButton}
            </div>
        )
    }

    if (finished) {
        const score = results.filter(r => r.correct).length
        const percent = Math.round((score / questions.length) * 100)
        const message = percent === 100 ? 'Perfect score.' : percent >= 70 ? 'Solid grasp of this video.' : percent >= 40 ? 'Getting there. Review the notes and try again.' : 'Worth rewatching the key parts, then retake it.'
        return (
            <div className="max-w-2xl">
                <div className="bg-gray-800 rounded-2xl p-8 mb-6">
                    <p className="text-gray-400 mb-1">Your score</p>
                    <p className="text-6xl font-extrabold">{score}<span className="text-gray-500 text-3xl"> / {questions.length}</span></p>
                    <p className="text-marker font-semibold mt-1">{percent}%</p>
                    <p className="text-gray-300 mt-3">{message}</p>
                    {video.quizBest != null && <p className="text-gray-400 text-sm mt-3">Best score on this quiz: {video.quizBest}% over {video.quizAttempts} {video.quizAttempts === 1 ? 'attempt' : 'attempts'}</p>}
                    {error && <p className="text-rose-400 mt-3">{error}</p>}
                    <div className="flex flex-wrap gap-3 mt-6">
                        <button onClick={restart} className="px-5 py-2.5 rounded-lg bg-marker hover:bg-marker-dark text-gray-900 font-bold">Retake quiz</button>
                        {newQuizButton}
                    </div>
                </div>

                <h3 className="font-bold mb-3">Review</h3>
                <div className="flex flex-col gap-3">
                    {questions.map((q, i) => (
                        <div key={i} className={`rounded-xl p-4 border ${results[i]?.correct ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10'}`}>
                            <p className="font-semibold mb-1">{i + 1}. {q.question}</p>
                            {!results[i]?.correct && <p className="text-sm text-rose-300">Your answer: {q.options[results[i]?.picked]}</p>}
                            <p className="text-sm text-emerald-300">Correct answer: {q.options[q.answerIndex]}</p>
                            {q.explanation && <p className="text-sm text-gray-400 mt-1">{q.explanation}</p>}
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    const q = questions[current]
    const answered = picked !== null
    const scoreSoFar = results.filter(r => r.correct).length

    return (
        <div className="max-w-2xl">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Question {current + 1} of {questions.length}</span>
                <span>{scoreSoFar} correct{video.quizBest != null ? ` · best ${video.quizBest}%` : ''}</span>
            </div>
            <div className="h-1.5 bg-gray-700 rounded-full mb-6 overflow-hidden">
                <div className="h-full bg-marker" style={{ width: `${((current + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
            </div>

            <div className="bg-gray-800 rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold mb-5">{q.question}</h2>
                <div className="flex flex-col gap-3">
                    {q.options.map((opt, j) => {
                        const isCorrect = j === q.answerIndex
                        const isPicked = j === picked
                        let style = 'border-gray-600 hover:border-marker hover:bg-gray-700'
                        if (answered) {
                            if (isCorrect) style = 'border-emerald-400 bg-emerald-500/20'
                            else if (isPicked) style = 'border-rose-400 bg-rose-500/20'
                            else style = 'border-gray-700 opacity-50'
                        }
                        return (
                            <button
                                key={j}
                                onClick={() => choose(j)}
                                disabled={answered}
                                className={`text-left px-4 py-3 rounded-xl border-2 flex items-center justify-between gap-3 transition-colors ${style}`}
                            >
                                <span>{opt}</span>
                                {answered && isCorrect && <span className="text-emerald-300 font-bold" aria-label="Correct answer">✓</span>}
                                {answered && isPicked && !isCorrect && <span className="text-rose-300 font-bold" aria-label="Your answer, incorrect">✗</span>}
                            </button>
                        )
                    })}
                </div>

                <div aria-live="polite">
                    {answered && (
                        <div className="mt-5">
                            <p className={`font-bold ${picked === q.answerIndex ? 'text-emerald-300' : 'text-rose-300'}`}>
                                {picked === q.answerIndex ? 'Correct' : `Not quite. The answer is: ${q.options[q.answerIndex]}`}
                            </p>
                            {q.explanation && <p className="text-gray-400 mt-1">{q.explanation}</p>}
                            <button onClick={next} className="mt-5 px-5 py-2.5 rounded-lg bg-marker hover:bg-marker-dark text-gray-900 font-bold">
                                {current + 1 < questions.length ? 'Next question' : 'See results'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Quiz