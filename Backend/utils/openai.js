import "dotenv/config";

const getAIResponse = async (messages) => {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
            model: "openai/gpt-oss-120b",
            messages: messages.map(({ role, content }) => ({ role, content }))
        })
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error?.message || `AI request failed (${response.status})`);
    }
    return data.choices[0].message.content;
};

export default getAIResponse;