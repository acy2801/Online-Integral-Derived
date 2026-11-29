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

// --- Game State & Networking ---
let currentPlayerName = "";
let currentRoomCode = "";
let peer; 
let isHost = false;
let hostConnection = null; // Used if you are a client joining a host
let clientConnections = []; // Used if you are the host to track players

// --- Lobby Logic ---
btnJoinRoom.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    const room = roomCodeInput.value.trim().toUpperCase();

    if (name === "" || room === "") {
        showError("Please enter a name and room code.");
        return;
    }

    currentPlayerName = name;
    currentRoomCode = `TAANK-${room}`; // Prefix to avoid global ID collisions
    
    btnJoinRoom.innerText = "Connecting...";
    btnJoinRoom.disabled = true;

    // Initialize PeerJS
    peer = new Peer(currentRoomCode); // Try to claim the room code as a Host

    // If the ID is successfully claimed, YOU are the Host
    peer.on('open', (id) => {
        isHost = true;
        startGameUI();
        addSystemLog(`Room created. You are the Host. Waiting for players...`);
        
        // Listen for other players joining
        peer.on('connection', (conn) => {
            clientConnections.push(conn);
            
            conn.on('open', () => {
                // When a client connects, they send their name
                conn.on('data', (data) => {
                    handleIncomingData(data, conn);
                });
            });
        });
    });

    // If the ID is already taken, YOU are a Client joining the Host
    peer.on('error', (err) => {
        if (err.type === 'unavailable-id') {
            // Re-initialize as a client with a random ID
            peer = new Peer();
            peer.on('open', (id) => {
                isHost = false;
                // Connect to the Host's room code
                hostConnection = peer.connect(currentRoomCode);
                
                hostConnection.on('open', () => {
                    startGameUI();
                    // Tell the host your name
                    hostConnection.send({ type: 'JOIN', name: currentPlayerName });
                });

                hostConnection.on('data', (data) => {
                    handleIncomingData(data);
                });
            });
        } else {
            showError("Network error. Try again.");
            btnJoinRoom.innerText = "Create / Join Room";
            btnJoinRoom.disabled = false;
        }
    });
});

function startGameUI() {
    lobbyScreen.style.display = "none";
    addSystemLog(`Welcome ${currentPlayerName}! You joined room: ${currentRoomCode.replace('TAANK-', '')}`);
}

function showError(msg) {
    lobbyError.innerText = msg;
    lobbyError.style.display = "block";
}

// --- Networking Functions ---
// Send data to everyone (Host broadcasts to clients, Clients send to Host)
function broadcast(data) {
    if (isHost) {
        clientConnections.forEach(conn => conn.send(data));
        handleIncomingData(data); // Host runs the action locally too
    } else if (hostConnection) {
        hostConnection.send(data);
    }
}

// Handle incoming data packets
function handleIncomingData(data, senderConn) {
    if (data.type === 'JOIN' && isHost) {
        addSystemLog(`${data.name} has joined the game!`);
        // Host tells all other clients about the new player
        broadcast({ type: 'SYSTEM_LOG', msg: `${data.name} has joined the game!` });
    }
    
    if (data.type === 'SYSTEM_LOG' && !isHost) {
        addSystemLog(data.msg);
    }

    if (data.type === 'CHAT') {
        const chatBubble = document.createElement('p');
        chatBubble.innerHTML = `<strong>${data.name}:</strong> ${data.message}`;
        chatHistory.appendChild(chatBubble);
        chatHistory.scrollTop = chatHistory.scrollHeight;

        // If you are the host, forward this chat to everyone else
        if (isHost && senderConn) {
            clientConnections.forEach(conn => {
                if (conn !== senderConn) conn.send(data);
            });
        }
    }
}

// --- Chat Logic ---
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();
    if (message === "") return;

    // Send chat packet
    broadcast({ type: 'CHAT', name: currentPlayerName, message: message });
    chatInput.value = "";
});

// Helper function for system logs
function addSystemLog(text) {
    const logItem = document.createElement('li');
    logItem.innerHTML = `<em>System: ${text}</em>`;
    logMessages.appendChild(logItem);
    logMessages.scrollTop = logMessages.scrollHeight;
}
