const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const menuToggle = document.getElementById('menu-toggle');
const wrapper = document.getElementById('wrapper');

let messages = [];

menuToggle?.addEventListener('click', () => {
    wrapper.classList.toggle('toggled');
});

userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Clear welcome screen on first message
    const welcomeScreen = document.querySelector('.welcome-screen');
    if (welcomeScreen) welcomeScreen.remove();

    // Add user message to UI
    appendMessage('user', text);
    userInput.value = '';
    userInput.style.height = 'auto';

    // Prepare message for API
    messages.push({ role: 'user', content: text });

    // Show loading state
    const loadingId = appendMessage('assistant', '<i class="fas fa-circle-notch fa-spin"></i>');

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages })
        });

        const data = await response.json();
        
        // Remove loading and show actual response
        const loadingMsg = document.getElementById(loadingId);
        if (loadingMsg) {
            loadingMsg.querySelector('.content').innerText = data.content;
            messages.push(data);
        }
    } catch (error) {
        console.error('Error:', error);
        const loadingMsg = document.getElementById(loadingId);
        if (loadingMsg) {
            loadingMsg.querySelector('.content').innerText = 'Error: Could not connect to the server.';
        }
    }

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendMessage(role, text) {
    const id = 'msg-' + Date.now();
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    messageDiv.id = id;

    const avatar = role === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
    
    messageDiv.innerHTML = `
        <div class="max-w-3xl d-flex w-100">
            <div class="avatar me-3">${avatar}</div>
            <div class="content flex-grow-1">${text}</div>
        </div>
    `;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}