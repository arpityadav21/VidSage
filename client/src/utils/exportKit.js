import { normalizeQuiz } from './quiz'
import { splitNotesAndChapters } from './notes'

const clean = (t) => String(t ?? '').replace(/\*\*/g, '').replace(/`/g, '').trim()
const LETTERS = ['A', 'B', 'C', 'D']

export function parseBlocks(text) {
    const lines = String(text || '').split('\n').map(l => l.trim()).filter(Boolean)
    const out = []
    for (const line of lines) {
        if (/^\|[\s:|-]+\|?$/.test(line)) continue
        if (line.startsWith('|')) {
            out.push({ type: 'p', text: clean(line.replace(/^\||\|$/g, '').split('|').map(c => c.trim()).join('  |  ')) })
            continue
        }
        let m
        if ((m = line.match(/^#{1,4}\s+(.*)/))) out.push({ type: 'h', text: clean(m[1]) })
        else if ((m = line.match(/^[-*•]\s+(.*)/))) out.push({ type: 'bullet', text: clean(m[1]) })
        else if ((m = line.match(/^(\d+)[.)]\s+(.*)/))) out.push({ type: 'num', n: m[1], text: clean(m[2]) })
        else out.push({ type: 'p', text: clean(line) })
    }
    return out
}

export function buildModel(video, include) {
    const { notes, chapters } = splitNotesAndChapters(video)
    const sections = []
    if (include.summary && video.summary) sections.push({ id: 'summary', title: 'Summary', blocks: parseBlocks(video.summary) })
    if (include.notes && notes) sections.push({ id: 'notes', title: 'Notes', blocks: parseBlocks(notes) })
    if (include.chapters && chapters) sections.push({ id: 'chapters', title: 'Chapters', blocks: parseBlocks(chapters) })
    if (include.flashcards && video.flashcards?.length) {
        sections.push({ id: 'flashcards', title: 'Flashcards', cards: video.flashcards.map(c => ({ q: clean(c.question), a: clean(c.answer) })) })
    }
    if (include.quiz) {
        const questions = normalizeQuiz(video.quiz).map(q => ({
            question: clean(q.question),
            options: q.options.map(clean),
            answerIndex: q.answerIndex,
            explanation: clean(q.explanation)
        }))
        if (questions.length) sections.push({ id: 'quiz', title: 'Quiz', questions })
    }
    return { title: clean(video.title) || 'VidSage study kit', author: clean(video.authorName), url: video.youtubeUrl || '', sections }
}

export function fileName(title, ext) {
    const base = String(title || 'vidsage-study-kit').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
    return `${base || 'vidsage-study-kit'}.${ext}`
}

export function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* ---------------- Markdown ---------------- */
export function buildMarkdown(model) {
    const out = [`# ${model.title}`, '']
    if (model.author) out.push(`Channel: ${model.author}`)
    if (model.url) out.push(`Video: ${model.url}`)
    out.push('')
    for (const s of model.sections) {
        out.push(`## ${s.title}`, '')
        if (s.blocks) {
            for (const b of s.blocks) {
                if (b.type === 'h') out.push(`### ${b.text}`, '')
                else if (b.type === 'bullet') out.push(`- ${b.text}`)
                else if (b.type === 'num') out.push(`${b.n}. ${b.text}`)
                else out.push(b.text, '')
            }
            out.push('')
        }
        if (s.cards) s.cards.forEach((c, i) => out.push(`**${i + 1}. ${c.q}**`, '', c.a, ''))
        if (s.questions) {
            s.questions.forEach((q, i) => {
                out.push(`**${i + 1}. ${q.question}**`, '')
                q.options.forEach((o, j) => out.push(`- ${LETTERS[j]}. ${o}`))
                out.push('', `Answer: ${LETTERS[q.answerIndex]}. ${q.options[q.answerIndex]}`)
                if (q.explanation) out.push('', q.explanation)
                out.push('')
            })
        }
    }
    return new Blob([out.join('\n')], { type: 'text/markdown' })
}

/* ---------------- PDF ---------------- */
const pdfSafe = (t) => String(t)
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\u2022/g, '-')
    .replace(/[^\t\n\r -\u00FF]/g, '?')

export async function buildPdf(model) {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    const M = 50
    const maxW = W - 2 * M
    let y = M

    const ensure = (h) => { if (y + h > H - M) { doc.addPage(); y = M } }
    const write = (text, { size = 11, style = 'normal', indent = 0, color = [45, 52, 66], gap = 4 } = {}) => {
        doc.setFont('helvetica', style)
        doc.setFontSize(size)
        doc.setTextColor(...color)
        const lh = size * 1.4
        for (const line of doc.splitTextToSize(pdfSafe(text), maxW - indent)) {
            ensure(lh)
            doc.text(line, M + indent, y + size)
            y += lh
        }
        y += gap
    }
    const rule = () => {
        doc.setDrawColor(242, 193, 78)
        doc.setLineWidth(2.5)
        doc.line(M, y, M + 60, y)
        y += 14
    }

    write(model.title, { size: 22, style: 'bold', color: [15, 22, 35], gap: 6 })
    if (model.author) write(`Channel: ${model.author}`, { size: 10, color: [107, 122, 148], gap: 0 })
    if (model.url) write(model.url, { size: 10, color: [107, 122, 148], gap: 6 })
    y += 6
    rule()

    for (const s of model.sections) {
        ensure(60)
        y += 10
        write(s.title, { size: 16, style: 'bold', color: [15, 22, 35], gap: 2 })
        rule()

        for (const b of s.blocks || []) {
            if (b.type === 'h') { y += 4; write(b.text, { size: 12.5, style: 'bold', color: [15, 22, 35] }) }
            else if (b.type === 'bullet') {
                ensure(16)
                doc.setFillColor(220, 169, 53)
                doc.circle(M + 4, y + 8, 2, 'F')
                write(b.text, { indent: 16 })
            }
            else if (b.type === 'num') write(`${b.n}. ${b.text}`, { indent: 16 })
            else write(b.text, { gap: 6 })
        }

        for (const [i, c] of (s.cards || []).entries()) {
            ensure(60)
            write(`${i + 1}. ${c.q}`, { style: 'bold', color: [15, 22, 35], gap: 2 })
            write(c.a, { indent: 16, gap: 10 })
        }

        for (const [i, q] of (s.questions || []).entries()) {
            ensure(90)
            write(`${i + 1}. ${q.question}`, { style: 'bold', color: [15, 22, 35], gap: 2 })
            q.options.forEach((o, j) => write(`${LETTERS[j]}. ${o}`, { indent: 16, gap: 1 }))
            write(`Answer: ${LETTERS[q.answerIndex]}. ${q.options[q.answerIndex]}`, { indent: 16, style: 'bold', color: [20, 120, 80], gap: 2 })
            if (q.explanation) write(q.explanation, { indent: 16, size: 10, color: [107, 122, 148], gap: 10 })
        }
    }

    const pages = doc.getNumberOfPages()
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(150, 160, 175)
        doc.text(pdfSafe(`VidSage study kit  |  ${model.title}`).slice(0, 90), M, H - 24)
        doc.text(`${i} / ${pages}`, W - M, H - 24, { align: 'right' })
    }
    return doc.output('blob')
}

/* ---------------- PowerPoint ---------------- */
function chunkBlocks(blocks, maxItems = 8, maxChars = 1000) {
    const chunks = []
    let cur = []
    let chars = 0
    for (const b of blocks) {
        if (cur.length && (cur.length >= maxItems || chars + b.text.length > maxChars)) {
            chunks.push(cur); cur = []; chars = 0
        }
        cur.push(b); chars += b.text.length
    }
    if (cur.length) chunks.push(cur)
    return chunks
}

export async function buildPptx(model) {
    const mod = await import('pptxgenjs')
    const PptxGenJS = mod.default || mod
    const pptx = new PptxGenJS()
    pptx.layout = 'LAYOUT_WIDE'
    pptx.title = model.title

    const BG = '0F1623', PANEL = '172134', GOLD = 'F2C14E', TEXT = 'E6EBF2', MUTED = '98A5BB', GREEN = '34D399'
    const FONT = 'Calibri'
    const slide = (heading) => {
        const s = pptx.addSlide()
        s.background = { color: BG }
        s.addText(heading, { x: 0.6, y: 0.35, w: 12.1, h: 0.8, fontFace: FONT, fontSize: 28, bold: true, color: GOLD })
        return s
    }

    const cover = pptx.addSlide()
    cover.background = { color: BG }
    cover.addText(model.title, { x: 0.8, y: 1.9, w: 11.7, h: 2.2, fontFace: FONT, fontSize: 38, bold: true, color: 'FFFFFF', valign: 'middle' })
    cover.addShape(pptx.ShapeType.rect, { x: 0.8, y: 4.25, w: 1.6, h: 0.08, fill: { color: GOLD }, line: { color: GOLD } })
    cover.addText(model.author ? `Study kit from ${model.author}` : 'Study kit', { x: 0.8, y: 4.5, w: 11.7, h: 0.5, fontFace: FONT, fontSize: 18, color: MUTED })
    cover.addText('Made with VidSage', { x: 0.8, y: 6.6, w: 6, h: 0.4, fontFace: FONT, fontSize: 12, color: MUTED })

    for (const s of model.sections) {
        if (s.blocks) {
            const chunks = chunkBlocks(s.blocks)
            chunks.forEach((chunk, i) => {
                const sl = slide(chunks.length > 1 ? `${s.title} (${i + 1}/${chunks.length})` : s.title)
                const runs = chunk.map((b) => {
                    if (b.type === 'h') return { text: b.text, options: { bold: true, color: GOLD, breakLine: true, paraSpaceBefore: 6 } }
                    if (b.type === 'bullet') return { text: b.text, options: { bullet: { indent: 18 }, breakLine: true, paraSpaceAfter: 6 } }
                    if (b.type === 'num') return { text: `${b.n}. ${b.text}`, options: { breakLine: true, paraSpaceAfter: 6 } }
                    return { text: b.text, options: { breakLine: true, paraSpaceAfter: 8 } }
                })
                sl.addText(runs, { x: 0.8, y: 1.4, w: 11.7, h: 5.4, fontFace: FONT, fontSize: 20, color: TEXT, valign: 'top' })
            })
        }
        for (const [i, c] of (s.cards || []).entries()) {
            const sl = slide(`Flashcard ${i + 1} of ${s.cards.length}`)
            sl.addShape(pptx.ShapeType.roundRect, { x: 0.8, y: 1.5, w: 11.7, h: 2.2, fill: { color: PANEL }, line: { color: '22304A' }, rectRadius: 0.1 })
            sl.addText(c.q, { x: 1.1, y: 1.6, w: 11.1, h: 2.0, fontFace: FONT, fontSize: 24, bold: true, color: 'FFFFFF', valign: 'middle' })
            sl.addShape(pptx.ShapeType.roundRect, { x: 0.8, y: 4.0, w: 11.7, h: 2.6, fill: { color: PANEL }, line: { color: GOLD, width: 1.5 }, rectRadius: 0.1 })
            sl.addText(c.a, { x: 1.1, y: 4.1, w: 11.1, h: 2.4, fontFace: FONT, fontSize: 20, color: TEXT, valign: 'middle' })
        }
        for (const [i, q] of (s.questions || []).entries()) {
            const sl = slide(`Quiz ${i + 1} of ${s.questions.length}`)
            sl.addText(q.question, { x: 0.8, y: 1.3, w: 11.7, h: 1.3, fontFace: FONT, fontSize: 24, bold: true, color: 'FFFFFF', valign: 'top' })
            const runs = q.options.map((o, j) => ({ text: `${LETTERS[j]}.  ${o}`, options: { breakLine: true, paraSpaceAfter: 8 } }))
            sl.addText(runs, { x: 0.8, y: 2.7, w: 11.7, h: 2.5, fontFace: FONT, fontSize: 20, color: TEXT, valign: 'top' })
            sl.addText(`Answer: ${LETTERS[q.answerIndex]}. ${q.options[q.answerIndex]}`, { x: 0.8, y: 5.35, w: 11.7, h: 0.5, fontFace: FONT, fontSize: 20, bold: true, color: GREEN })
            if (q.explanation) sl.addText(q.explanation, { x: 0.8, y: 5.9, w: 11.7, h: 0.9, fontFace: FONT, fontSize: 16, color: MUTED, valign: 'top' })
        }
    }
    return pptx.write({ outputType: 'blob' })
}

/* ---------------- Word ---------------- */
export async function buildDocx(model) {
    const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx')
    const kids = [
        new Paragraph({ text: model.title, heading: HeadingLevel.TITLE }),
    ]
    if (model.author) kids.push(new Paragraph({ children: [new TextRun({ text: `Channel: ${model.author}`, color: '6B7A94' })] }))
    if (model.url) kids.push(new Paragraph({ children: [new TextRun({ text: model.url, color: '6B7A94' })], spacing: { after: 200 } }))

    for (const s of model.sections) {
        kids.push(new Paragraph({ text: s.title, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 120 } }))
        for (const b of s.blocks || []) {
            if (b.type === 'h') kids.push(new Paragraph({ text: b.text, heading: HeadingLevel.HEADING_2 }))
            else if (b.type === 'bullet') kids.push(new Paragraph({ text: b.text, bullet: { level: 0 } }))
            else if (b.type === 'num') kids.push(new Paragraph({ text: `${b.n}. ${b.text}`, indent: { left: 360 } }))
            else kids.push(new Paragraph({ text: b.text, spacing: { after: 120 } }))
        }
        for (const [i, c] of (s.cards || []).entries()) {
            kids.push(new Paragraph({ children: [new TextRun({ text: `${i + 1}. ${c.q}`, bold: true })], spacing: { before: 160 } }))
            kids.push(new Paragraph({ text: c.a, indent: { left: 360 } }))
        }
        for (const [i, q] of (s.questions || []).entries()) {
            kids.push(new Paragraph({ children: [new TextRun({ text: `${i + 1}. ${q.question}`, bold: true })], spacing: { before: 200 } }))
            q.options.forEach((o, j) => kids.push(new Paragraph({ text: `${LETTERS[j]}. ${o}`, indent: { left: 360 } })))
            kids.push(new Paragraph({ children: [new TextRun({ text: `Answer: ${LETTERS[q.answerIndex]}. ${q.options[q.answerIndex]}`, bold: true, color: '147850' })], indent: { left: 360 } }))
            if (q.explanation) kids.push(new Paragraph({ children: [new TextRun({ text: q.explanation, italics: true, color: '6B7A94' })], indent: { left: 360 } }))
        }
    }
    return Packer.toBlob(new Document({ creator: 'VidSage', title: model.title, sections: [{ children: kids }] }))
}

export const FORMATS = {
    pdf: { label: 'PDF', ext: 'pdf', build: buildPdf },
    pptx: { label: 'PowerPoint', ext: 'pptx', build: buildPptx },
    docx: { label: 'Word', ext: 'docx', build: buildDocx },
    md: { label: 'Markdown', ext: 'md', build: async (m) => buildMarkdown(m) },
}

export async function exportKit(video, include, format) {
    const model = buildModel(video, include)
    if (model.sections.length === 0) throw new Error('Select at least one section that has content.')
    const f = FORMATS[format]
    const blob = await f.build(model)
    downloadBlob(blob, fileName(model.title, f.ext))
}
