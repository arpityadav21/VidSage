function inline(text) {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') && part.endsWith('**')
            ? <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>
            : part
    )
}

function Prose({ text }) {
    const raw = typeof text === 'string' ? text : JSON.stringify(text, null, 2)
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean)

    return (
        <div className="font-serif text-lg leading-8 text-gray-300 space-y-2 max-w-[68ch]">
            {lines.map((line, i) => {
                if (/^#{1,4}\s/.test(line)) {
                    return <h3 key={i} className="font-sans font-bold text-white text-xl pt-4">{inline(line.replace(/^#{1,4}\s+/, ''))}</h3>
                }
                if (/^[-*•]\s+/.test(line)) {
                    return (
                        <p key={i} className="relative pl-6">
                            <span className="absolute left-1 text-marker">•</span>
                            {inline(line.replace(/^[-*•]\s+/, ''))}
                        </p>
                    )
                }
                if (/^\d+[.)]\s+/.test(line)) {
                    const num = line.match(/^\d+/)[0]
                    return (
                        <p key={i} className="relative pl-8">
                            <span className="absolute left-0 text-marker font-sans font-bold">{num}.</span>
                            {inline(line.replace(/^\d+[.)]\s+/, ''))}
                        </p>
                    )
                }
                return <p key={i}>{inline(line)}</p>
            })}
        </div>
    )
}

export default Prose