const stripLetter = (t) => String(t).replace(/^[A-D][).:]\s+/, '').trim()

export function normalizeQuiz(quiz = []) {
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
