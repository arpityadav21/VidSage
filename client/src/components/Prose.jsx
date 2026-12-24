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
    const blocks = []
    lines.forEach(line => {
        if (line.startsWith('|')) {
            const last = blocks[blocks.length - 1]
            if (last && last.table) last.rows.push(line)
            else blocks.push({ table: true, rows: [line] })
        } else {
            blocks.push({ line })
        }
    })

    return (
        <div className="font-serif text-lg leading-8 text-gray-300 space-y-2 max-w-[68ch]">
            {blocks.map((block, i) => {
                if (block.table) {
                    const rows = block.rows
                        .filter(r => !/^\|[\s:|-]+\|?$/.test(r))
                        .map(r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim()))
                    return (
                        <div key={i} className="overflow-x-auto my-3">
                            <table className="font-sans text-sm border-collapse">
                                <tbody>
                                    {rows.map((cells, r) => (
                                        <tr key={r} className={r === 0 ? 'text-white font-semibold' : ''}>
                                            {cells.map((c, k) => <td key={k} className="border border-gray-700 px-3 py-2 align-top">{inline(c)}</td>)}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                }
                const line = block.line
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