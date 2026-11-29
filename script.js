// ==========================================
// DOM ELEMENTS & DYNAMIC UI
// ==========================================
const lobbyScreen = document.getElementById('lobby-screen');
const btnJoinRoom = document.getElementById('btn-join-room');
const playerNameInput = document.getElementById('player-name');
const roomCodeInput = document.getElementById('room-code-input');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatHistory = document.getElementById('chat-history');
const logMessages = document.getElementById('log-messages');
const opponentsGrid = document.getElementById('opponents-grid');
const handCardsList = document.getElementById('hand-cards-list');

const btnPlay = document.getElementById('btn-play');
const btnDiscard = document.getElementById('btn-discard');
const btnFireGun = document.getElementById('btn-fire-gun');

// Inject Modal UI for Challenge Cards (Yes/No)
const modalContainer = document.createElement('div');
modalContainer.id = "challenge-modal";
modalContainer.style.cssText = "display:none; position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:#2c3e50; padding:20px; border-radius:10px; z-index:1000; text-align:center; box-shadow:0 0 20px rgba(0,0,0,0.8); color:white;";
modalContainer.innerHTML = `
    <h3 id="modal-title">Challenge!</h3>
    <p id="modal-desc"></p>
    <button id="btn-modal-yes" style="margin:5px; background:var(--uno-green);">Yes</button>
    <button id="btn-modal-no" style="margin:5px; background:var(--uno-red);">No</button>
`;
document.body.appendChild(modalContainer);

// ==========================================
// GAME STATE & DATABASE
// ==========================================
const cardDatabase = [
    // --- Items & Board ---
    { id: 'item_gun', name: 'Gun', type: 'Item', text: 'Place. Once per turn, shoot a Bullet for 4 DMG.' },
    { id: 'item_bullet', name: 'Bullet', type: 'Item', text: 'Take another turn. Can be shot with a Gun for 4 DMG.' },
    { id: 'item_potato', name: 'Potato', type: 'Item', text: 'Place. After 3 turns, heal 5 HP.' },
    { id: 'item_benzene', name: 'Benzene', type: 'Reaction', text: 'Discard when taking damage to heal 1 HP.' },
    { id: 'item_armor', name: 'Armor Class', type: 'Item', text: 'Place. Negates damage of 2 or less. (2 uses)' },
    
    // --- Actions ---
    { id: 'act_line', name: 'The Line, The Lines', type: 'Action', text: 'Deal 1 damage to EVERY player (including you).' },
    { id: 'act_67', name: '67', type: 'Action', text: 'Target HP becomes 6. Your HP becomes 7.' },
    { id: 'act_boat', name: 'Boat of Shame', type: 'Action', text: 'Target must speak in Park terms or lose 2 HP.' },
    { id: 'act_compass', name: 'The Lost Compass', type: 'Action', text: 'Shuffle all placed cards and redistribute randomly.' },
    { id: 'act_hcl', name: 'HCl', type: 'Action', text: 'Deal 3 acid damage.' },
    { id: 'act_naoh', name: 'NaOH', type: 'Action', text: 'Deal 3 alkaline damage.' },
    { id: 'act_johnny', name: 'Johnny', type: 'Action', text: 'Target takes 1 damage per turn for 4 turns.' },
    { id: 'act_mult', name: '2x MULT', type: 'Action', text: 'Target takes double damage for 1 turn.' },
    { id: 'act_icbm', name: 'ICBM', type: 'Action', text: 'Deal 4 damage to any player. Discard your hand.' },
    { id: 'act_domain', name: 'Domain Expansion', type: 'Action', text: 'Gain 3 HP.' },
    
    // --- Challenges (Yes/No) ---
    { id: 'chal_procrastinate', name: 'Procrastination', type: 'Challenge', text: 'Will you do your annotations? If No: Take 3 damage.' },
    
    // --- Reactions ---
    { id: 'rx_nuhuh', name: 'Nuh Uh', type: 'Reaction', text: 'Negate any card effect.' },
    { id: 'rx_freespeech', name: 'Free Speech', type: 'Reaction', text: 'Exempt yourself from rehab/shame cards.' },
    { id: 'rx_breach', name: 'Breach', type: 'Item', text: 'Your attacks can no longer be negated.' },
    { id: 'rx_eval', name: 'Evaluate The Extent', type: 'Action', text: 'Discard the current active Event.' },
    
    // --- Traps ---
    { id: 'trap_heal', name: 'Trap: False Hope', type: 'Trap', text: 'Face down. If someone heals, they lose 3 HP.' },
    { id: 'trap_draw', name: 'Trap: Overstock', type: 'Trap', text: 'Face down. If someone draws via card, they lose 3 HP.' },
    
    // --- Curses ---
    { id: 'curse_berserk', name: 'Curse: Berserker', type: 'Curse', text: 'You deal and take double damage.' },
    { id: 'curse_blind', name: 'Curse: Blindness', type: 'Curse', text: 'Draw 2, Play 2, but your cards are hidden.' },
    { id: 'curse_sloth', name: 'Curse: Sloth', type: 'Curse', text: 'Your attacks do +2 DMG, but take 1 turn to hit.' }
];

const eventDatabase = [
    { id: 'ev_schedule', name: 'Extended Schedule', text: 'Bonus turn for everyone.' },
    { id: 'ev_crisis', name: 'Economic Crisis', text: 'If you have >3 cards, discard 1.' },
    { id: 'ev_surge', name: 'Power Surge', text: 'Draw 1, discard 1.' },
    { id: 'ev_election', name: 'Midterm Elections', text: 'Vote for a player to take 2 DMG and draw 2 cards.' },
    { id: 'ev_shake', name: 'Shake the Table', text: 'Discard all board cards.' },
    { id: 'ev_cleanse', name: 'Cleanse', text: 'Discard current events.' },
    { id: 'ev_sudden', name: 'Sudden Death', text: 'No healing allowed.' },
    { id: 'ev_tax', name: 'Tax the Rich', text: 'Highest HP takes 2 DMG, lowest draws 1.' },
    { id: 'ev_mine', name: 'Landmine', text: 'Everyone takes 3 DMG.' },
    { id: 'ev_lottery', name: 'The Lottery', text: 'Roll: 1-3 Draw 2, 4-6 Take 2 DMG.' }
];

let currentPlayerName = "";
let currentRoomCode = "";
let peer;
let isHost = false;
let hostConnection = null; 
let clientConnections = []; 

// Syncable State
let players = []; 
let mainDeck = [];
let eventDeck = [];
let localHand = [];
let turnIndex = 0;
let isMyTurn = false;
let selectedCardIndex = null;

let globalModifiers = { suddenDeath: false, noTakebacks: false, lag: false };

// ==========================================
// LOBBY & NETWORKING (PEERJS)
// ==========================================
btnJoinRoom.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    const room = roomCodeInput.value.trim().toUpperCase();
    if (!name || !room) return alert("Enter name and room code.");

    currentPlayerName = name;
    currentRoomCode = `IDGAME-${room}`; 
    btnJoinRoom.innerText = "Connecting...";
    btnJoinRoom.disabled = true;

    peer = new Peer(currentRoomCode);

    peer.on('open', (id) => {
        isHost = true;
        startGameUI();
        addSystemLog(`Room created. You are the Host.`);
        players.push(createPlayer(currentPlayerName));
        initializeGameHost();

        peer.on('connection', (conn) => {
            clientConnections.push(conn);
            conn.on('open', () => conn.on('data', (data) => handleIncomingData(data, conn)));
        });
    });

    peer.on('error', (err) => {
        if (err.type === 'unavailable-id') {
            peer = new Peer();
            peer.on('open', () => {
                isHost = false;
                hostConnection = peer.connect(currentRoomCode);
                hostConnection.on('open', () => {
                    startGameUI();
                    hostConnection.send({ type: 'JOIN', name: currentPlayerName });
                });
                hostConnection.on('data', (data) => handleIncomingData(data));
            });
        }
    });
});

function createPlayer(name) {
    return { 
        name: name, hp: 10, handSize: 0, activeCards: [], isSkipped: false, 
        status: { armor: 0, breach: false, blind: false, doubleDmg: false, delayedAttack: false, johnny: 0, potato: 0 }
    };
}

function startGameUI() { lobbyScreen.style.display = "none"; }

function broadcast(data) {
    if (isHost) {
        clientConnections.forEach(conn => conn.send(data));
        handleIncomingData(data); 
    } else if (hostConnection) {
        hostConnection.send(data);
    }
}

// ==========================================
// GAME STATE MANAGEMENT (HOST)
// ==========================================
function initializeGameHost() {
    const addCards = (id, count) => {
        for(let i=0; i<count; i++) mainDeck.push(cardDatabase.find(c => c.id === id));
    };
    
    // Requested exact counts
    addCards('item_bullet', 5);
    addCards('item_gun', 2);
    addCards('act_hcl', 3);
    addCards('act_naoh', 3);
    addCards('item_benzene', 2);
    
    // Add 1 of everything else
    cardDatabase.forEach(c => {
        if (!['item_bullet','item_gun','act_hcl','act_naoh','item_benzene'].includes(c.id)) addCards(c.id, 1);
    });
    
    mainDeck = mainDeck.sort(() => Math.random() - 0.5); 
    eventDeck = eventDatabase.sort(() => Math.random() - 0.5);

    syncState();
}

function syncState() {
    if (!isHost) return;
    broadcast({ type: 'SYNC_STATE', players: players, deckCount: mainDeck.length, turnIndex: turnIndex });
}

// ==========================================
// INCOMING DATA HANDLER
// ==========================================
function handleIncomingData(data, senderConn) {
    if (data.type === 'JOIN' && isHost) {
        players.push(createPlayer(data.name));
        addSystemLog(`${data.name} joined.`);
        syncState();
    }
    
    if (data.type === 'SYNC_STATE') {
        players = data.players;
        document.getElementById('deck-count').innerText = data.deckCount;
        updateOpponentsGrid();
        updateLocalStats();
        
        const currentTurnPlayer = players[data.turnIndex];
        document.getElementById('current-player-display').innerText = currentTurnPlayer.name;
        
        if (currentTurnPlayer.name === currentPlayerName && !isMyTurn) startMyTurn();
        else if (currentTurnPlayer.name !== currentPlayerName) isMyTurn = false;
    }

    if (data.type === 'DRAW_REQUEST' && isHost) {
        if (mainDeck.length > 0) {
            const card = mainDeck.pop();
            const p = players.find(x => x.name === data.name);
            p.handSize++;
            if (data.name === currentPlayerName) { localHand.push(card); renderLocalHand(); }
            else { senderConn.send({ type: 'RECEIVE_CARD', card: card }); }
            syncState();
        }
    }

    if (data.type === 'RECEIVE_CARD') {
        localHand.push(data.card);
        renderLocalHand();
    }

    if (data.type === 'PLAY_CARD' && isHost) {
        addSystemLog(`${data.name} played ${data.cardName}`);
        document.getElementById('top-discard-card').innerHTML = `<h4>${data.cardName}</h4>`;
        
        const p = players.find(x => x.name === data.name);
        p.handSize--;

        // Keep Board items, Curses, and Traps
        if (['Item', 'Curse', 'Trap'].includes(data.cardType)) p.activeCards.push(data.cardId);

        // --- Card Engine Logic ---
        if (data.cardId === 'act_line' || data.cardId === 'act_icbm') {
            const dmg = data.cardId === 'act_icbm' ? 4 : 1;
            players.forEach(t => dealDamage(t, dmg, p));
        }
        if (data.cardId === 'chal_procrastinate') {
            broadcast({ type: 'CHALLENGE_PROMPT', title: 'Procrastination', desc: 'Will you do your homework?', yesAction: 'SAFE', noAction: 'DMG_3' });
        }
        
        syncState();
        if (data.cardType === 'Action' || data.cardType === 'Challenge') advanceTurn();
    }

    if (data.type === 'DISCARD_CARD' && isHost) {
        players.find(p => p.name === data.name).handSize--;
        syncState();
        advanceTurn();
    }

    if (data.type === 'END_TURN' && isHost) advanceTurn();

    // --- Challenge Handling ---
    if (data.type === 'CHALLENGE_PROMPT') {
        document.getElementById('modal-title').innerText = data.title;
        document.getElementById('modal-desc').innerText = data.desc;
        modalContainer.style.display = "block";
        
        document.getElementById('btn-modal-yes').onclick = () => {
            modalContainer.style.display = "none";
            broadcast({ type: 'CHALLENGE_RESPONSE', name: currentPlayerName, action: data.yesAction });
        };
        document.getElementById('btn-modal-no').onclick = () => {
            modalContainer.style.display = "none";
            broadcast({ type: 'CHALLENGE_RESPONSE', name: currentPlayerName, action: data.noAction });
        };
    }

    if (data.type === 'CHALLENGE_RESPONSE' && isHost) {
        if (data.action === 'DMG_3') {
            dealDamage(players.find(p => p.name === data.name), 3, null);
            syncState();
        }
    }

    if (data.type === 'CHAT') {
        chatHistory.innerHTML += `<p><strong>${data.name}:</strong> ${data.message}</p>`;
        chatHistory.scrollTop = chatHistory.scrollHeight;
        if (isHost && senderConn) clientConnections.forEach(c => { if (c !== senderConn) c.send(data); });
    }
}

// ==========================================
// HOST ENGINE LOGIC (Damage & Turns)
// ==========================================
function dealDamage(target, amount, source) {
    if (target.status.armor > 0 && amount <= 2) {
        target.status.armor--;
        addSystemLog(`${target.name}'s Armor absorbed the hit!`);
        return;
    }
    
    let finalDmg = amount;
    if (target.status.doubleDmg) finalDmg *= 2;
    if (source && source.status.doubleDmg) finalDmg *= 2;
    
    target.hp = Math.max(0, target.hp - finalDmg);
}

function startMyTurn() {
    isMyTurn = true;
    addSystemLog("Your turn!");
    
    const me = players.find(p => p.name === currentPlayerName);
    if (me.isSkipped) {
        addSystemLog("You were skipped!");
        me.isSkipped = false;
        broadcast({ type: 'END_TURN' });
        return;
    }

    // Status Ticks
    if (me.status.johnny > 0) {
        addSystemLog("Poison tick: -1 HP");
        broadcast({ type: 'TAKE_DAMAGE', amount: 1 });
        me.status.johnny--;
    }

    broadcast({ type: 'DRAW_REQUEST', name: currentPlayerName });
    if (me.status.blind) broadcast({ type: 'DRAW_REQUEST', name: currentPlayerName }); // Blind draws 2
}

function advanceTurn() {
    if (!isHost) return;
    turnIndex++;
    if (turnIndex >= players.length) {
        turnIndex = 0;
        const roll = Math.floor(Math.random() * 6) + 1;
        if (roll >= 4 && eventDeck.length > 0) {
            const ev = eventDeck.pop();
            broadcast({ type: 'SYSTEM_LOG', msg: `🎲 Event: ${ev.name}` });
            document.getElementById('active-event-display').innerText = ev.name;
        }
    }
    syncState();
}

// ==========================================
// PLAYER ACTIONS (UI CLICKS)
// ==========================================
btnPlay.addEventListener('click', () => {
    if (selectedCardIndex === null) return;
    const card = localHand[selectedCardIndex];

    if (card.type === 'Action' && !isMyTurn) return alert("Actions are only for your turn.");
    
    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    
    broadcast({ type: 'PLAY_CARD', name: currentPlayerName, cardId: card.id, cardName: card.name, cardType: card.type });
});

btnDiscard.addEventListener('click', () => {
    if (selectedCardIndex === null || !isMyTurn) return;
    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    broadcast({ type: 'DISCARD_CARD', name: currentPlayerName });
});

// ==========================================
// UI RENDERERS
// ==========================================
function renderLocalHand() {
    handCardsList.innerHTML = "";
    const me = players.find(p => p.name === currentPlayerName);
    if (!me) return;

    // Blind Curse effect
    const isBlind = me.activeCards.includes('curse_blind');

    localHand.forEach((card, index) => {
        const li = document.createElement('li');
        li.className = "card";
        li.dataset.index = index;
        
        if (isBlind) {
            li.innerHTML = `<span class="card-type">???</span><h4>BLIND CURSE</h4><p>You cannot see this card.</p>`;
        } else {
            li.innerHTML = `<span class="card-type">${card.type}</span><h4>${card.name}</h4><p>${card.text}</p>`;
        }
        
        li.addEventListener('click', () => {
            document.querySelectorAll('#hand-cards-list .card').forEach(c => c.classList.remove('selected'));
            li.classList.add('selected');
            selectedCardIndex = index;
        });
        handCardsList.appendChild(li);
    });
}

function updateOpponentsGrid() {
    opponentsGrid.innerHTML = "";
    players.forEach(p => {
        if (p.name === currentPlayerName) return; 
        
        const activeCardsHTML = p.activeCards.map(c => {
            const cardData = cardDatabase.find(db => db.id === c);
            const isTrap = cardData && cardData.type === 'Trap';
            return `<span class="mini-card">${isTrap ? 'Face Down Card' : cardData.name}</span>`;
        }).join('');

        const article = document.createElement('article');
        article.className = 'opponent-zone';
        article.innerHTML = `
            <div class="opponent-header">
                <h3>${p.name}</h3>
                <button class="btn-honor-penalty" onclick="applyPenalty('${p.name}')">Penalty</button>
            </div>
            <p>HP: <strong>${p.hp} / 10</strong> | Cards: <strong>${p.handSize}</strong></p>
            <div class="active-board-cards">${activeCardsHTML}</div>
        `;
        opponentsGrid.appendChild(article);
    });
}

function updateLocalStats() {
    const me = players.find(p => p.name === currentPlayerName);
    if (!me) return;
    document.getElementById('p1-hp').innerText = me.hp;
    
    document.getElementById('my-active-board').innerHTML = me.activeCards.length > 0 
        ? me.activeCards.map(c => {
            const cd = cardDatabase.find(x => x.id === c);
            return `<span class="mini-card">${cd.type === 'Trap' ? 'Trap (Face Down)' : cd.name}</span>`;
        }).join(' ')
        : `<p><em>No active cards</em></p>`;
}

window.applyPenalty = function(targetName) {
    broadcast({ type: 'APPLY_PENALTY', targetName: targetName });
};

function addSystemLog(text) {
    logMessages.innerHTML += `<li><em>System: ${text}</em></li>`;
    logMessages.scrollTop = logMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput.value.trim()) return;
    broadcast({ type: 'CHAT', name: currentPlayerName, message: chatInput.value.trim() });
    chatInput.value = "";
});
