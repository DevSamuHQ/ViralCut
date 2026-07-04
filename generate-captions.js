export default async function handler(req, res) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { content, vibe } = req.body;

    // Validate input
    if (!content || !vibe) {
        return res.status(400).json({ error: 'Missing content or vibe' });
    }

    try {
        // Get Google Gemini API key from environment
        const apiKey = process.env.GOOGLE_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ error: 'API key not configured' });
        }

        // Call Google Gemini API
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `You are a social media expert who writes viral captions. Generate exactly 5 different captions for TikTok/Instagram. Each caption should be ${vibe} in tone, include relevant emojis, and be under 150 characters. Output ONLY the 5 captions, one per line, numbered 1-5. No explanations.

Content to caption: ${content}`
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 500,
                    },
                })
            }
        );

        if (!response.ok) {
            const error = await response.json();
            console.error('Google Gemini API error:', error);
            return res.status(500).json({ error: 'Failed to generate captions' });
        }

        const data = await response.json();
        
        // Extract text from Gemini response
        const textContent = data.candidates[0].content.parts[0].text;

        // Parse the captions
        const captions = textContent
            .split('\n')
            .filter(line => line.trim())
            .map(line => line.replace(/^\d+\.\s*/, '').trim())
            .filter(line => line.length > 0 && line.length < 200);

        res.status(200).json({ captions });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}