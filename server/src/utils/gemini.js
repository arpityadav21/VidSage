import Groq from 'groq-sdk'

const generateContent = async (prompt) => {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
    
    const completion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    })
    return completion.choices[0].message.content
}

export { generateContent }