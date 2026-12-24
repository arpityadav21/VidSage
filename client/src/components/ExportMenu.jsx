import { useEffect, useRef, useState } from 'react'
import Spinner from './Spinner'
import { FORMATS, exportKit } from '../utils/exportKit'

const SECTIONS = [
    { id: 'summary', label: 'Summary' },
    { id: 'notes', label: 'Notes' },
    { id: 'chapters', label: 'Chapters' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'quiz', label: 'Quiz with answers' },
]

function ExportMenu({ video }) {
    const [open, setOpen] = useState(false)
    const [include, setInclude] = useState({ summary: true, notes: true, chapters: true, flashcards: true, quiz: true })
    const [busy, setBusy] = useState('')
    const [error, setError] = useState('')
    const ref = useRef(null)

    useEffect(() => {
        if (!open) return
        const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
        const onKey = (e) => e.key === 'Escape' && setOpen(false)
        document.addEventListener('mousedown', onClick)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onClick)
            document.removeEventListener('keydown', onKey)
        }
    }, [open])

    const run = async (format) => {
        setBusy(format)
        setError('')
        try {
            await exportKit(video, include, format)
        } catch (err) {
            console.error(err)
            setError(err.message || 'Export failed. Please try again.')
        } finally {
            setBusy('')
        }
    }

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(o => !o)}
                aria-haspopup="dialog"
                aria-expanded={open}
                className="px-5 py-2.5 rounded-lg border border-gray-600 hover:border-marker font-semibold"
            >
                Export
            </button>

            {open && (
                <div role="dialog" aria-label="Export study kit" className="absolute right-0 mt-3 w-80 max-w-[90vw] bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-5 z-40">
                    <p className="font-bold mb-3">Include</p>
                    <div className="flex flex-col gap-2 mb-5">
                        {SECTIONS.map(s => (
                            <label key={s.id} className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={include[s.id]}
                                    onChange={() => setInclude(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
                                    className="w-4 h-4 accent-yellow-400"
                                />
                                <span>{s.label}</span>
                            </label>
                        ))}
                    </div>

                    <p className="font-bold mb-3">Download as</p>
                    <div className="grid grid-cols-2 gap-3">
                        {Object.entries(FORMATS).map(([key, f]) => (
                            <button
                                key={key}
                                onClick={() => run(key)}
                                disabled={busy !== ''}
                                className="px-3 py-2.5 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-60 font-semibold flex items-center justify-center gap-2"
                            >
                                {busy === key ? <><Spinner size={14} /> Building</> : f.label}
                            </button>
                        ))}
                    </div>
                    {error && <p className="text-rose-300 text-sm mt-3">{error}</p>}
                </div>
            )}
        </div>
    )
}

export default ExportMenu
