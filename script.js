// --- DOM Elements ---
const lobbyScreen = document.getElementById('lobby-screen');
const btnJoinRoom = document.getElementById('btn-join-room');
const playerNameInput = document.getElementById('player-name');
const roomCodeInput = document.getElementById('room-code-input');
const lobbyError = document.getElementById('lobby-error');

const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatHistory = document.getElementById('chat-history');
const logMessages = document.getElementById('log-messages');

// Game Buttons
const btnDraw = document.getElementById('btn-draw');
const btnEndTurn = document.getElementById('btn-end-turn');

// --- Game State ---
let currentPlayerName = "";
let currentRoomCode = "";

// --- Lobby Logic ---
btnJoinRoom.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    const room = roomCodeInput.value.trim().toUpperCase();

    if (name === "" || room === "") {
        lobbyError.style.display = "block";
        return;
    }

    currentPlayerName = name;
    currentRoomCode = room;

    // Hide lobby and show game
    lobbyScreen.style.display = "none";
    
    // Add to game log
    addSystemLog(`Welcome ${name}! You joined room: ${room}`);
    
    // TODO: In the future, this is where you tell Firebase: "Add player to this room code"
});

// --- Chat Logic ---
chatForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevents page from refreshing
    
    const message = chatInput.value.trim();
    if (message === "") return;

    // Display locally
    const chatBubble = document.createElement('p');
    chatBubble.innerHTML = `<strong>${currentPlayerName}:</strong> ${message}`;
    chatHistory.appendChild(chatBubble);
    
    // Scroll to bottom
    chatHistory.scrollTop = chatHistory.scrollHeight;
    
    // Clear input
    chatInput.value = "";

    // TODO: In the future, send 'message' and 'currentRoomCode' to Firebase here
});

// --- Game Action Logic ---
btnDraw.addEventListener('click', () => {
    addSystemLog(`${currentPlayerName} drew a card.`);
    // TODO: Pull a card from the deck array and add it to #hand-cards-list
});

btnEndTurn.addEventListener('click', () => {
    addSystemLog(`${currentPlayerName} ended their turn.`);
    // TODO: Tell Firebase to change the turn to the next player
});

// Helper function for system logs
function addSystemLog(text) {
    const logItem = document.createElement('li');
    logItem.innerHTML = `<em>System: ${text}</em>`;
    logMessages.appendChild(logItem);
    logMessages.scrollTop = logMessages.scrollHeight;
}
