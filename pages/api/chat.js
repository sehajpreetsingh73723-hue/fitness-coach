// API proxy — sends messages to n8n webhook and returns the AI response
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST requests allowed" });
  }

  const { message, sessionId } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const webhookUrl = process.env.NEXT_PUBLIC_WEBHOOK_URL;

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, sessionId }),
    });

    if (!response.ok) {
      throw new Error(`n8n returned status ${response.status}`);
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error("Chat API error:", error);
    return res.status(500).json({
      response: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
    });
  }
}
