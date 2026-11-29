/* UNO-Style Color Palette */
:root {
    --uno-red: #ED1C24;
    --uno-blue: #0072BC;
    --uno-yellow: #FFF200;
    --uno-green: #39B54A;
    --bg-dark: #1a1a1a;
    --text-light: #ffffff;
}

body {
    font-family: 'Roboto', sans-serif;
    background-color: var(--bg-dark);
    color: var(--text-light);
    margin: 0;
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
}

h1, h2, h3, h4 {
    font-weight: 900;
}

/* --- LOBBY SCREEN --- */
#lobby-screen {
    position: fixed;
    top: 0; left: 0; width: 100%; height: 100%;
    background-color: var(--uno-red);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.lobby-box {
    background: white;
    color: black;
    padding: 40px;
    border-radius: 20px;
    text-align: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    border: 8px solid var(--uno-yellow);
}

.lobby-box input, .lobby-box button {
    display: block;
    width: 90%;
    margin: 15px auto;
    padding: 15px;
    font-size: 18px;
    font-weight: bold;
    border-radius: 10px;
}

.lobby-box button {
    background-color: var(--uno-blue);
    color: white;
    border: none;
    cursor: pointer;
    text-transform: uppercase;
}

.lobby-box button:hover { background-color: var(--uno-green); }

/* --- MAIN GAME LAYOUT --- */
header {
    background-color: var(--uno-red);
    padding: 10px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 5px solid var(--uno-yellow);
}

header h1 { margin: 0; font-size: 24px; font-style: italic; }

.main-layout {
    display: grid;
    grid-template-columns: 3fr 1fr;
    flex: 1;
    overflow: hidden;
}

#game-container {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding-bottom: 20px;
}

/* --- CARDS & ZONES --- */
.player-zone {
    background: rgba(255,255,255,0.1);
    margin: 10px;
    padding: 10px;
    border-radius: 10px;
    border-left: 5px solid var(--uno-blue);
}

#center-board {
    display: flex;
    justify-content: space-around;
    padding: 20px;
    background: radial-gradient(circle, #333 0%, var(--bg-dark) 100%);
    border-bottom: 2px solid #444;
}

.card {
    background-color: white;
    color: black;
    border: 8px solid var(--uno-red);
    border-radius: 15px;
    padding: 15px;
    width: 150px;
    min-width: 150px;
    height: 220px;
    display: inline-block;
    margin: 10px;
    box-shadow: 2px 5px 10px rgba(0,0,0,0.3);
    vertical-align: top;
    cursor: pointer;
    transition: transform 0.2s;
    white-space: normal; /* Allows text inside the card to wrap */
    word-wrap: break-word;
    overflow-y: auto; /* Adds a scrollbar to the card if text is too long */
}

.card:hover {
    transform: translateY(-10px);
    border-color: var(--uno-yellow);
}

.card h4 {
    margin: 0 0 10px 0;
    text-transform: uppercase;
    text-align: center;
}

#my-hand {
    padding: 0 10px;
}

#hand-cards-list {
    list-style: none;
    padding: 0;
    display: flex;
    overflow-x: auto; /* Allows scrolling left/right through your hand */
    white-space: nowrap; /* Keeps all cards in a single horizontal line */
}

/* --- SIDEBAR (LOGS & CHAT) --- */
#sidebar {
    background: #222;
    border-left: 5px solid var(--uno-green);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

#action-log, #chat-system {
    flex: 1;
    padding: 10px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}

#log-messages {
    padding-left: 15px;
}

#chat-system { border-top: 2px solid #444; }

#chat-history {
    flex: 1;
    overflow-y: auto;
    margin-bottom: 10px;
}

#chat-form {
    display: flex;
    margin-top: auto;
}

#chat-input {
    flex: 1;
    padding: 10px;
    border-radius: 5px 0 0 5px;
    border: none;
    font-family: 'Roboto', sans-serif;
}

#btn-send-chat {
    background: var(--uno-green);
    color: white;
    border: none;
    font-weight: bold;
    padding: 10px;
    cursor: pointer;
    border-radius: 0 5px 5px 0;
}

/* Game Controls */
#game-controls {
    padding: 10px;
}

#game-controls button {
    background: var(--uno-blue);
    color: white;
    border: none;
    padding: 15px;
    margin: 5px;
    font-weight: bold;
    border-radius: 8px;
    cursor: pointer;
}
#game-controls button:hover { background: var(--uno-yellow); color: black; }
