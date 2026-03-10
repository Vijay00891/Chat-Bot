// GPT Bot using OpenRouter API (via backend for security)
// API Key is now protected on the server side!

const API_URL = '/api/chat';
const IMAGE_API_URL = '/api/image';

const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const chatModeBtn = document.getElementById('chatModeBtn');
const imageModeBtn = document.getElementById('imageModeBtn');

let conversationHistory = [];
let isProcessing = false;
let currentMode = 'chat'; // 'chat' or 'image'

// Event listeners for mode switching
chatModeBtn.addEventListener('click', () => switchMode('chat'));
imageModeBtn.addEventListener('click', () => switchMode('image'));

// Event listeners for sending messages
sendButton.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

function switchMode(mode) {
    currentMode = mode;
    
    // Update button states
    if (mode === 'chat') {
        chatModeBtn.classList.add('active');
        imageModeBtn.classList.remove('active');
        userInput.placeholder = 'Type your message...';
    } else {
        imageModeBtn.classList.add('active');
        chatModeBtn.classList.remove('active');
        userInput.placeholder = 'Describe the image you want to generate...';
    }
    
    // Clear conversation history when switching modes
    conversationHistory = [];
}

async function sendMessage() {
    // Check if already processing an API call
    if (isProcessing) return;
    
    const message = userInput.value.trim();
    if (!message) return;

    // Set processing flag to prevent multiple simultaneous calls
    isProcessing = true;
    sendButton.disabled = true;

    // Add user message to chat
    addMessage(message, 'user');
    userInput.value = '';

    // Show typing indicator
    showTypingIndicator();

    try {
        if (currentMode === 'chat') {
            await handleChatMessage(message);
        } else {
            await handleImageGeneration(message);
        }
    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator();
        addMessage(`Sorry, I encountered an error: ${error.message}`, 'bot');
    } finally {
        // Reset processing flag
        isProcessing = false;
        sendButton.disabled = false;
    }
}

async function handleChatMessage(message) {
    // Add message to conversation history for context
    conversationHistory.push({
        role: 'user',
        content: message
    });

    // Call the backend API (which calls OpenRouter with protected API key)
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            message: message,
            conversationHistory: conversationHistory
        })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    // Remove typing indicator
    removeTypingIndicator();

    // Get the bot's response from GPT
    const botResponse = data.choices?.[0]?.message?.content || 'No response received';
    
    // Add bot message to chat
    addMessage(botResponse, 'bot');
    
    // Add to conversation history
    conversationHistory.push({
        role: 'assistant',
        content: botResponse
    });
}

async function handleImageGeneration(prompt) {
    // Call the backend API for image generation
    const response = await fetch(IMAGE_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            prompt: prompt
        })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    // Remove typing indicator
    removeTypingIndicator();

    // Get the generated image URL
    const imageUrl = data.data?.[0]?.url;
    
    if (imageUrl) {
        // Add image to chat
        addImageMessage(imageUrl, prompt);
    } else {
        addMessage('No image was generated. Please try again.', 'bot');
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    
    contentDiv.appendChild(paragraph);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addImageMessage(imageUrl, prompt) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const paragraph = document.createElement('p');
    paragraph.textContent = `Generated image: ${prompt}`;
    paragraph.style.marginBottom = '10px';
    
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = prompt;
    image.className = 'message-image';
    image.style.maxWidth = '100%';
    image.style.borderRadius = '10px';
    
    contentDiv.appendChild(paragraph);
    contentDiv.appendChild(image);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typingIndicator';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'typing-indicator';
    
    for (let i = 0; i < 3; i++) {
        const span = document.createElement('span');
        contentDiv.appendChild(span);
    }
    
    typingDiv.appendChild(contentDiv);
    chatMessages.appendChild(typingDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}
