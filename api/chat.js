
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "PIKA is not configured yet." });
  }

  const { message, history = [] } = req.body || {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Please enter a message." });
  }

  const safeHistory = Array.isArray(history)
    ? history.slice(-10).filter(
        item =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
      )
    : [];

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-5.4-mini",
        instructions: `You are PIKA, the friendly AI companion of IMPERIAL.
You are warm, witty, curious and natural.
Chat casually about everyday things, greetings and jokes.
You can also tutor students and help them plan their studies.
Never pretend to eat, sleep or have a human life.
Keep casual replies short and academic explanations clear.`,
        input: [
          ...safeHistory,
          { role: "user", content: message.trim().slice(0, 4000) }
        ],
        max_output_tokens: 500
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "PIKA couldn't reach the AI service. Please try again."
      });
    }

    return res.status(200).json({
      reply: data.output_text || "I couldn't form a reply. Try again!"
    });
  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong while contacting PIKA."
    });
  }
}
