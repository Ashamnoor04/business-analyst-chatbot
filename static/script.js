document.addEventListener('DOMContentLoaded', () => {
    // --- Get references to the HTML elements ---
    const chatForm = document.getElementById('chat-form');
    const messageInput = document.getElementById('message-input');
    const chatWindow = document.getElementById('chat-window');
    const typingIndicator = document.getElementById('typing-indicator');
    const clearBtn = document.getElementById('clear-btn');

    // --- Store the conversation history ---
    let conversationHistory = [];

    // --- Function to add a message to the chat window ---
    function addMessage(sender, message) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${sender}-message`);
        
        // Use the 'marked' library to render Markdown from the bot
        if (sender === 'bot') {
            messageElement.innerHTML = marked.parse(message);
        } else {
            messageElement.textContent = message;
        }
        
        chatWindow.appendChild(messageElement);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    // --- Function to handle form submission ---
    async function handleSubmit(event) {
        event.preventDefault();
        const userMessage = messageInput.value.trim();
        if (userMessage === '') return;

        addMessage('user', userMessage);
        conversationHistory.push({ "role": "user", "parts": [{ "text": userMessage }] });
        messageInput.value = '';
        typingIndicator.style.display = 'flex';

        try {
            const response = await fetch('/diagnose', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ history: conversationHistory }),
            });

            if (!response.ok) throw new Error('Network response was not ok.');

            const data = await response.json();
            const botMessage = data.response;

            addMessage('bot', botMessage);
            conversationHistory.push({ "role": "model", "parts": [{ "text": botMessage }] });

        } catch (error) {
            console.error('Error:', error);
            addMessage('bot', 'Sorry, something went wrong. Please try again.');
        } finally {
            typingIndicator.style.display = 'none';
        }
    }

    // --- Function to start a new chat ---
    async function startNewChat() {
        chatWindow.innerHTML = ''; // Clear the chat window
        typingIndicator.style.display = 'flex';
        try {
            const response = await fetch('/start');
            const data = await response.json();
            const botMessage = data.response;
            addMessage('bot', botMessage);
            // We don't add the intro to history, so the context is clean
            conversationHistory = []; 
        } catch (error) {
            console.error('Error starting new chat:', error);
            addMessage('bot', 'Could not start a new session. Please refresh the page.');
        } finally {
            typingIndicator.style.display = 'none';
        }
    }

    // --- Add event listeners ---
    chatForm.addEventListener('submit', handleSubmit);
    clearBtn.addEventListener('click', startNewChat);

    // --- Initial action when the page loads ---
    startNewChat();
});