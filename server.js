// GPT Bot Backend Server
// This server protects your API key by keeping it server-side

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files (HTML, CSS, JS)
app.use(express.static('.'));

// API configuration
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const IMAGE_API_URL = 'https://openrouter.ai/api/v1/images/generation';

// Check if API key is configured
if (!process.env.OPENROUTER_API_KEY) {
    console.error('ERROR: OPENROUTER_API_KEY is not set in .env file');
    process.exit(1);
}

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, conversationHistory } = req.body;

        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'GPT Bot'
            },
            body: JSON.stringify({
                model: 'openai/gpt-3.5-turbo',
                messages: conversationHistory,
                max_tokens: 1000,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
        }

        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('Chat API Error:', error);
        res.status(500).json({ error: { message: error.message } });
    }
});

// Image generation endpoint
app.post('/api/image', async (req, res) => {
    try {
        const { prompt } = req.body;

        const response = await fetch(IMAGE_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'GPT Bot'
            },
            body: JSON.stringify({
                model: 'stabilityai/stable-diffusion-xl-base-1.0',
                prompt: prompt,
                num_images: 1,
                size: '1024x1024'
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
        }

        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('Image API Error:', error);
        res.status(500).json({ error: { message: error.message } });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'GPT Bot API is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`GPT Bot server running on http://localhost:${PORT}`);
    console.log('API key is protected on the server side');
});
