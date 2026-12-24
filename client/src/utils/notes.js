export function splitNotesAndChapters(video) {
    const notes = typeof video.notes === 'string' ? video.notes : ''
    const chapters = typeof video.chapters === 'string' ? video.chapters.trim() : ''
    if (chapters) return { notes, chapters }

    const match = notes.match(/^[#*\s_]*chapters?[*\s_]*:?[*\s_]*$/im)
    if (!match) return { notes, chapters: '' }
    return {
        notes: notes.slice(0, match.index).trim(),
        chapters: notes.slice(match.index + match[0].length).trim()
    }
}
