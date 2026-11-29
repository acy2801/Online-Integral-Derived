// ==========================================
// DOM ELEMENTS & DYNAMIC UI INJECTIONS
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
const btnFireGun = document.getElementById('btn-fire-gun') || document.createElement('button'); // Fallback if missing from HTML

// 1. Generic Modal for Challenges & Elections
const modalContainer = document.createElement('div');
modalContainer.id = "game-modal";
modalContainer.style.cssText = "display:none; position:fixed; top:50%; left:50%; transform:translate(-50%, -50%); background:rgba(20, 25, 35, 0.95); padding:25px; border:2px solid var(--neon-blue); border-radius:15px; z-index:1000; text-align:center; box-shadow:0 0 30px var(--neon-blue); color:white; width: 300px;";
document.body.appendChild(modalContainer);

// 2. Interrupt Banner for "Nuh Uh"
const interruptBanner = document.createElement('div');
interruptBanner.style.cssText = "display:none; position:fixed; top:10%; left:50%; transform:translateX(-50%); background:var(--neon-pink); padding:15px 30px; border-radius:10px; z-index:2000; color:white; font-family:'Orbitron', sans-serif; box-shadow:0 0 20px var(--neon-pink); transition: 0.3s;";
document.body.appendChild(interruptBanner);

// ==========================================
// GAME STATE & DATABASE
// ==========================================
const cardDatabase = [
    { id: 'item_gun', name: 'Gun', type: 'Item', text: 'Place. Once per turn, shoot a Bullet for 4 DMG.' },
    { id: 'item_bullet', name: 'Bullet', type: 'Item', text: 'Take another turn. Can be shot with a Gun for 4 DMG.' },
    { id: 'item_potato', name: 'Potato', type: 'Item', text: 'Place. After 3 turns, heal 5 HP.' },
    { id: 'item_benzene', name: 'Benzene', type: 'Reaction', text: 'Discard when taking damage to heal 1 HP.' },
    { id: 'item_armor', name: 'Armor Class', type: 'Item', text: 'Place. Negates damage of 2 or less. (2 uses)' },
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
    { id: 'chal_procrastinate', name: 'Procrastination', type: 'Challenge', text: 'Will you do your annotations? If No: Take 3 damage.' },
    { id: 'rx_nuhuh', name: 'Nuh Uh', type: 'Reaction', text: 'Negate any card effect.' },
    { id: 'rx_freespeech', name: 'Free Speech', type: 'Reaction', text: 'Exempt yourself from rehab/shame cards.' },
    { id: 'rx_breach', name: 'Breach', type: 'Item', text: 'Your attacks can no longer be negated and pierce Armor.' },
    { id: 'rx_eval', name: 'Evaluate The Extent', type: 'Action', text: 'Discard the current active Event.' },
    { id: 'trap_heal', name: 'Trap: False Hope', type: 'Trap', text: 'Face down. If someone heals, they lose 3 HP.' },
    { id: 'trap_draw', name: 'Trap: Overstock', type: 'Trap', text: 'Face down. If someone draws via card, they lose 3 HP.' },
    { id: 'curse_berserk', name: 'Curse: Berserker', type: 'Curse', text: 'You deal and take double damage.' },
    { id: 'curse_blind', name: 'Curse: Blindness', type: 'Curse', text: 'Draw 2, Play 2, but your cards are hidden.' },
    { id: 'curse_sloth', name: 'Curse: Sloth', type: 'Curse', text: 'Your attacks do +2 DMG, but take 1 turn to hit.' }
];

const eventDatabase = [
    { id: 'ev_schedule', name: 'Extended Schedule', text: 'Bonus turn for everyone (Skipping normal turns this round).' },
    { id: 'ev_crisis', name: 'Economic Crisis', text: 'If you have >3 cards, discard 1.' },
    { id: 'ev_surge', name: 'Power Surge', text: 'Everyone draws 1, then discards 1.' },
    { id: 'ev_election', name: 'Midterm Elections', text: 'Vote for a player to take 2 DMG and draw 2 cards.' },
    { id: 'ev_shake', name: 'Shake the Table', text: 'Discard all board cards.' },
    { id: 'ev_cleanse', name: 'Cleanse', text: 'Discard current events.' },
    { id: 'ev_sudden', name: 'Sudden Death', text: 'No healing allowed.' },
    { id: 'ev_tax', name: 'Tax the Rich', text: 'Highest HP takes 2 DMG, lowest draws 1.' },
    { id: 'ev_mine', name: 'Landmine', text: 'Everyone takes 3 DMG.' },
    { id: 'ev_lottery', name: 'The Lottery', text: 'Roll: 50% Draw 2, 50% Take 2 DMG.' }
];

let currentPlayerName = "";
let currentRoomCode = "";
let peer;
let isHost = false;
let hostConnection = null; 
let clientConnections = []; 

let players = []; 
let mainDeck = [];
let eventDeck = [];
let localHand = [];
let turnIndex = 0;
let isMyTurn = false;
let selectedCardIndex = null;
let activeEvent = null;
let electionVotes = {};

// Interrupt Engine State (Host Only)
let pendingAction = null;
let interruptTimerId = null;

let globalModifiers = { suddenDeath: false, scheduleExtended: false };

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
        cardsPlayedThisTurn: 0, // For Blindness
        delayedAttacks: [],     // For Sloth
        status: { armor: 0, doubleDmg: false, johnny: 0, potato: 0 }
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

function drawCardForHostPlayer(pName, amount = 1) {
    for(let i=0; i<amount; i++) {
        if (mainDeck.length > 0) {
            const card = mainDeck.pop();
            const p = players.find(x => x.name === pName);
            p.handSize++;
            if (pName === currentPlayerName) { localHand.push(card); renderLocalHand(); }
            else { 
                const targetConn = clientConnections.find(c => c.peer === pName); // Approximate
                broadcast({ type: 'RECEIVE_CARD', card: card, target: pName });
            }
        }
    }
    syncState();
}

// ==========================================
// GAME STATE MANAGEMENT (HOST)
// ==========================================
function initializeGameHost() {
    const addCards = (id, count) => { for(let i=0; i<count; i++) mainDeck.push(cardDatabase.find(c => c.id === id)); };
    addCards('item_bullet', 5); addCards('item_gun', 2); addCards('act_hcl', 3); addCards('act_naoh', 3); addCards('item_benzene', 2);
    cardDatabase.forEach(c => { if (!['item_bullet','item_gun','act_hcl','act_naoh','item_benzene'].includes(c.id)) addCards(c.id, 1); });
    
    mainDeck = mainDeck.sort(() => Math.random() - 0.5); 
    eventDeck = eventDatabase.sort(() => Math.random() - 0.5);
    syncState();
}

function syncState() {
    if (!isHost) return;
    broadcast({ 
        type: 'SYNC_STATE', 
        players: players, 
        deckCount: mainDeck.length, 
        turnIndex: turnIndex,
        activeEvent: activeEvent ? activeEvent.name : "None"
    });
}

// ==========================================
// HOST ENGINE LOGIC (Damage, Heals, Events)
// ==========================================
function dealDamage(target, amount, source) {
    if (!target) return;

    let finalDmg = amount;
    const isBreach = source && source.activeCards.includes('rx_breach');
    
    // Status Modifiers
    if (target.status.doubleDmg || target.activeCards.includes('curse_berserk')) finalDmg *= 2;
    if (source && (source.status.doubleDmg || source.activeCards.includes('curse_berserk'))) finalDmg *= 2;
    
    // Sloth Check - Delay Attack
    if (source && source.activeCards.includes('curse_sloth') && amount > 0) {
        addSystemLog(`Sloth Curse: ${source.name}'s attack is delayed until ${target.name}'s turn!`);
        target.delayedAttacks.push({ dmg: finalDmg + 2, source: source.name });
        return; 
    }

    // Armor check (Breach bypasses armor)
    if (target.status.armor > 0 && finalDmg <= 2 && !isBreach) {
        target.status.armor--;
        addSystemLog(`${target.name}'s Armor absorbed the hit!`);
        if (target.status.armor <= 0) target.activeCards = target.activeCards.filter(c => c !== 'item_armor');
        return;
    }

    // Benzene Check
    if (target.activeCards.includes('item_benzene')) {
        target.activeCards = target.activeCards.filter(c => c !== 'item_benzene');
        addSystemLog(`${target.name} discarded Benzene to heal 1 HP!`);
        finalDmg = Math.max(0, finalDmg - 1);
    }
    
    target.hp = Math.max(0, target.hp - finalDmg);
    broadcast({ type: 'TRIGGER_SHAKE', targetName: target.name });
}

function healPlayer(target, amount) {
    if (globalModifiers.suddenDeath) {
        addSystemLog(`Sudden Death active! ${target.name} cannot heal.`);
        return;
    }
    
    // Trap Check
    let trapped = false;
    players.forEach(pl => {
        const trapIdx = pl.activeCards.indexOf('trap_heal');
        if (trapIdx !== -1) {
            pl.activeCards.splice(trapIdx, 1);
            addSystemLog(`Trap triggered! False Hope hits ${target.name} for 3 DMG.`);
            dealDamage(target, 3, pl);
            trapped = true;
        }
    });

    if (!trapped) target.hp += amount;
}

function processCardEffect(p, cardId, targetName) {
    const target = targetName ? players.find(x => x.name === targetName) : null;
    const cardData = cardDatabase.find(c => c.id === cardId);

    if (['Item', 'Curse', 'Trap'].includes(cardData.type) && cardId !== 'rx_breach') p.activeCards.push(cardId);
    if (cardId === 'rx_breach') p.activeCards.push(cardId); // Breach is item type in db

    if (cardId === 'item_potato') p.status.potato = 3;
    if (cardId === 'item_armor') p.status.armor = 2;

    switch(cardId) {
        case 'act_line': players.forEach(t => dealDamage(t, 1, p)); break;
        case 'act_67': if(target) { target.hp = 6; p.hp = 7; } break;
        case 'act_boat': 
            if(target && !target.activeCards.includes('rx_freespeech')) broadcast({ type: 'SYSTEM_LOG', msg: `${target.name} must speak in Park terms or lose 2 HP!` });
            break;
        case 'act_hcl': 
        case 'act_naoh': if(target) dealDamage(target, 3, p); break;
        case 'act_johnny': if(target) target.status.johnny = 4; break;
        case 'act_mult': if(target) target.status.doubleDmg = true; break;
        case 'act_icbm': 
            if(target) dealDamage(target, 4, p); 
            p.handSize = 0; 
            broadcast({ type: 'FORCE_DISCARD_ALL', target: p.name }); 
            break;
        case 'act_domain': healPlayer(p, 3); break;
        case 'act_compass': 
            let allCards = [];
            players.forEach(pl => { allCards.push(...pl.activeCards); pl.activeCards=[]; });
            allCards.sort(() => Math.random() - 0.5);
            allCards.forEach((c, i) => players[i % players.length].activeCards.push(c));
            break;
        case 'chal_procrastinate':
            broadcast({ type: 'UI_PROMPT', promptType: 'CHALLENGE', title: 'Procrastination', desc: 'Will you do your annotations?', yesAction: 'SAFE', noAction: 'DMG_3' });
            break;
        case 'rx_eval':
            activeEvent = null;
            broadcast({ type: 'SYSTEM_LOG', msg: `${p.name} evaluated the extent and destroyed the event!` });
            break;
        case 'item_bullet':
            p.isSkipped = false; 
            addSystemLog(`${p.name} loaded a Bullet. Turn extended!`);
            break;
    }
}

// ==========================================
// AUTOMATED EVENTS ENGINE
// ==========================================
function triggerEvent(ev) {
    activeEvent = ev;
    broadcast({ type: 'SYSTEM_LOG', msg: `🎲 Event Triggered: ${ev.name} - ${ev.text}` });
    
    switch(ev.id) {
        case 'ev_sudden': globalModifiers.suddenDeath = true; break;
        case 'ev_cleanse': activeEvent = null; break;
        case 'ev_mine': players.forEach(p => dealDamage(p, 3, null)); break;
        case 'ev_schedule': globalModifiers.scheduleExtended = true; break;
        case 'ev_surge':
            players.forEach(p => drawCardForHostPlayer(p.name, 1));
            broadcast({ type: 'FORCE_DISCARD_1' });
            break;
        case 'ev_crisis':
            players.forEach(p => {
                if(p.handSize > 3) broadcast({ type: 'FORCE_DISCARD_1', target: p.name });
            });
            break;
        case 'ev_tax':
            let maxHp = Math.max(...players.map(p => p.hp));
            let minHp = Math.min(...players.map(p => p.hp));
            players.forEach(p => {
                if (p.hp === maxHp) dealDamage(p, 2, null);
                if (p.hp === minHp) drawCardForHostPlayer(p.name, 1);
            });
            break;
        case 'ev_lottery':
            players.forEach(p => {
                if(Math.random() < 0.5) drawCardForHostPlayer(p.name, 2);
                else dealDamage(p, 2, null);
            });
            break;
        case 'ev_election':
            electionVotes = {};
            broadcast({ type: 'UI_PROMPT', promptType: 'ELECTION', title: 'Midterm Elections', desc: 'Vote for someone to take 2 DMG and Draw 2.', options: players.map(p=>p.name) });
            break;
        case 'ev_shake':
            players.forEach(p => p.activeCards = []);
            break;
    }
    syncState();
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
        if(document.getElementById('active-event-display')) document.getElementById('active-event-display').innerText = data.activeEvent;
        
        updateOpponentsGrid();
        updateLocalStats();
        
        const currentTurnPlayer = players[data.turnIndex];
        document.getElementById('current-player-display').innerText = currentTurnPlayer ? currentTurnPlayer.name : "";
        
        if (currentTurnPlayer && currentTurnPlayer.name === currentPlayerName && !isMyTurn) startMyTurn();
        else if (currentTurnPlayer && currentTurnPlayer.name !== currentPlayerName) isMyTurn = false;
    }

    if (data.type === 'DRAW_REQUEST' && isHost) {
        let trapped = false;
        players.forEach(pl => {
            const trapIdx = pl.activeCards.indexOf('trap_draw');
            if (trapIdx !== -1) {
                pl.activeCards.splice(trapIdx, 1);
                addSystemLog(`Trap triggered! Overstock hits ${data.name} for 3 DMG.`);
                dealDamage(players.find(x => x.name === data.name), 3, pl);
                trapped = true;
            }
        });
        drawCardForHostPlayer(data.name, 1);
    }

    if (data.type === 'RECEIVE_CARD') {
        if (!data.target || data.target === currentPlayerName) {
            localHand.push(data.card);
            renderLocalHand();
        }
    }

    // --- INTERRUPT ENGINE (NUH UH) ---
    if (data.type === 'PLAY_CARD' && isHost) {
        const p = players.find(x => x.name === data.name);
        
        // Handle Nuh Uh actively being played
        if (data.cardId === 'rx_nuhuh') {
            p.handSize--;
            document.getElementById('top-discard-card').innerHTML = `<h4>Nuh Uh</h4>`;
            if (pendingAction) {
                addSystemLog(`🛑 ${data.name} used Nuh Uh! ${pendingAction.name}'s action was canceled!`);
                clearTimeout(interruptTimerId);
                pendingAction = null;
                broadcast({ type: 'INTERRUPT_END' });
                syncState();
                advanceTurn(); // Proceed to next turn since action was blocked
            } else {
                addSystemLog(`${data.name} wasted a Nuh Uh on nothing.`);
                syncState();
            }
            return;
        }

        p.handSize--;
        p.cardsPlayedThisTurn++;

        const isBreach = p.activeCards.includes('rx_breach');
        const canBeNegated = ['Action', 'Trap', 'Curse', 'Item'].includes(data.cardType);
        
        if (canBeNegated && !isBreach) {
            // Enter Pending State
            pendingAction = { player: p, cardId: data.cardId, targetName: data.target, cardName: data.cardName, cardType: data.cardType };
            broadcast({ type: 'INTERRUPT_START', msg: `${data.name} played ${data.cardName}. 4 seconds to Nuh Uh!` });
            
            interruptTimerId = setTimeout(() => {
                if (pendingAction) {
                    addSystemLog(`${pendingAction.player.name}'s ${pendingAction.cardName} resolves!`);
                    document.getElementById('top-discard-card').innerHTML = `<h4>${pendingAction.cardName}</h4>`;
                    processCardEffect(pendingAction.player, pendingAction.cardId, pendingAction.targetName);
                    
                    const pType = pendingAction.cardType;
                    pendingAction = null;
                    broadcast({ type: 'INTERRUPT_END' });
                    syncState();
                    if (pType === 'Action' || pType === 'Challenge') advanceTurn();
                }
            }, 4000);
        } else {
            // Immediate Resolution (Breach active or un-negatable)
            if (isBreach) addSystemLog(`⚠️ BREACH ACTIVE: ${data.name}'s ${data.cardName} cannot be negated!`);
            else addSystemLog(`${data.name} played ${data.cardName}`);
            
            document.getElementById('top-discard-card').innerHTML = `<h4>${data.cardName}</h4>`;
            processCardEffect(p, data.cardId, data.target);
            syncState();
            if (data.cardType === 'Action' || data.cardType === 'Challenge') advanceTurn();
        }
    }

    if (data.type === 'INTERRUPT_START') {
        interruptBanner.innerText = data.msg;
        interruptBanner.style.display = "block";
    }
    if (data.type === 'INTERRUPT_END') {
        interruptBanner.style.display = "none";
    }

    // --- GUN FIRE ---
    if (data.type === 'FIRE_GUN' && isHost) {
        const p = players.find(x => x.name === data.name);
        const t = players.find(x => x.name === data.target);
        p.handSize--;
        if (t) dealDamage(t, 4, p);
        addSystemLog(`💥 ${p.name} fired their gun at ${t.name} for 4 DMG!`);
        syncState();
    }

    // --- FORCED DISCARDS ---
    if (data.type === 'FORCE_DISCARD_ALL' && data.target === currentPlayerName) {
        localHand = [];
        renderLocalHand();
        broadcast({ type: 'ACTION_LOG', msg: `${currentPlayerName} discarded their entire hand.` });
    }
    if (data.type === 'FORCE_DISCARD_1' && (!data.target || data.target === currentPlayerName)) {
        if (localHand.length > 0) {
            const discarded = localHand.pop();
            renderLocalHand();
            addSystemLog(`You were forced to discard a card.`);
            broadcast({ type: 'DISCARD_CARD', name: currentPlayerName, silent: true });
        }
    }

    if (data.type === 'DISCARD_CARD' && isHost) {
        players.find(p => p.name === data.name).handSize--;
        syncState();
        if (!data.silent) advanceTurn();
    }
    if (data.type === 'END_TURN' && isHost) advanceTurn();

    // --- MODALS & ELECTIONS ---
    if (data.type === 'UI_PROMPT') {
        modalContainer.innerHTML = `<h3 style="margin-bottom:10px;">${data.title}</h3><p style="margin-bottom:20px;">${data.desc}</p>`;
        
        if (data.promptType === 'CHALLENGE') {
            modalContainer.innerHTML += `
                <button id="btn-modal-yes" class="action-btn">Yes</button>
                <button id="btn-modal-no" class="action-btn danger-btn">No</button>
            `;
            modalContainer.style.display = "block";
            document.getElementById('btn-modal-yes').onclick = () => { modalContainer.style.display = "none"; broadcast({ type: 'CHALLENGE_RESPONSE', name: currentPlayerName, action: data.yesAction }); };
            document.getElementById('btn-modal-no').onclick = () => { modalContainer.style.display = "none"; broadcast({ type: 'CHALLENGE_RESPONSE', name: currentPlayerName, action: data.noAction }); };
        }
        else if (data.promptType === 'ELECTION') {
            data.options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = "action-btn";
                btn.style.margin = "5px";
                btn.innerText = opt;
                btn.onclick = () => { modalContainer.style.display = "none"; broadcast({ type: 'ELECTION_VOTE', target: opt }); };
                modalContainer.appendChild(btn);
            });
            modalContainer.style.display = "block";
        }
    }

    if (data.type === 'CHALLENGE_RESPONSE' && isHost) {
        if (data.action === 'DMG_3') {
            dealDamage(players.find(p => p.name === data.name), 3, null);
            addSystemLog(`${data.name} failed the challenge and took 3 DMG.`);
            syncState();
        }
    }

    if (data.type === 'ELECTION_VOTE' && isHost) {
        electionVotes[data.target] = (electionVotes[data.target] || 0) + 1;
        
        // Check if everyone voted
        let totalVotes = Object.values(electionVotes).reduce((a, b) => a + b, 0);
        if (totalVotes === players.length) {
            let highestVotes = 0;
            let loser = null;
            for (const [nominee, count] of Object.entries(electionVotes)) {
                if (count > highestVotes) { highestVotes = count; loser = nominee; }
            }
            if (loser) {
                addSystemLog(`🗳️ ${loser} won the Election with ${highestVotes} votes! Taking 2 DMG and Drawing 2.`);
                dealDamage(players.find(p=>p.name === loser), 2, null);
                drawCardForHostPlayer(loser, 2);
            }
        }
    }

    // --- UTILS ---
    if (data.type === 'TRIGGER_SHAKE') triggerShake(data.targetName);
    if (data.type === 'SYSTEM_LOG') addSystemLog(data.msg);
    if (data.type === 'CHAT') {
        chatHistory.innerHTML += `<p><strong>${data.name}:</strong> ${data.message}</p>`;
        chatHistory.scrollTop = chatHistory.scrollHeight;
        if (isHost && senderConn) clientConnections.forEach(c => { if (c !== senderConn) c.send(data); });
    }
}

// ==========================================
// TURN LOGIC (Host & Client)
// ==========================================
function startMyTurn() {
    isMyTurn = true;
    addSystemLog("Your turn!");
    
    const me = players.find(p => p.name === currentPlayerName);
    if (me.isSkipped) {
        addSystemLog("You were skipped!");
        broadcast({ type: 'END_TURN' });
        return;
    }

    broadcast({ type: 'DRAW_REQUEST', name: currentPlayerName });
    if (me.activeCards.includes('curse_blind')) broadcast({ type: 'DRAW_REQUEST', name: currentPlayerName });
}

function advanceTurn() {
    if (!isHost) return;
    
    const prevPlayer = players[turnIndex];
    if (prevPlayer) {
        prevPlayer.status.doubleDmg = false; 
        prevPlayer.cardsPlayedThisTurn = 0; 
        
        // Potato Tick
        if (prevPlayer.status.potato > 0) {
            prevPlayer.status.potato--;
            if (prevPlayer.status.potato === 0 && prevPlayer.activeCards.includes('item_potato')) {
                addSystemLog(`${prevPlayer.name}'s Potato matured! Healing 5 HP.`);
                healPlayer(prevPlayer, 5);
                prevPlayer.activeCards = prevPlayer.activeCards.filter(c => c !== 'item_potato');
            }
        }
    }
    
    // Advance Index unless Extended Schedule
    if (globalModifiers.scheduleExtended) {
        addSystemLog(`Extended Schedule: Skipping turn advancement. Same player goes again.`);
        globalModifiers.scheduleExtended = false; // Disable after one loop
    } else {
        turnIndex++;
    }

    // End of Round triggers
    if (turnIndex >= players.length) {
        turnIndex = 0;
        const roll = Math.floor(Math.random() * 6) + 1;
        if (roll >= 4 && eventDeck.length > 0) triggerEvent(eventDeck.pop());
    }

    const newPlayer = players[turnIndex];
    if (newPlayer) {
        // Johnny Poison Tick
        if (newPlayer.status.johnny > 0) {
            addSystemLog(`${newPlayer.name} took 1 Poison DMG from Johnny.`);
            dealDamage(newPlayer, 1, null);
            newPlayer.status.johnny--;
        }
        // Sloth Delayed Attacks
        if (newPlayer.delayedAttacks.length > 0) {
            newPlayer.delayedAttacks.forEach(atk => {
                addSystemLog(`Sloth Curse hits! ${newPlayer.name} takes ${atk.dmg} delayed DMG from ${atk.source}.`);
                dealDamage(newPlayer, atk.dmg, null);
            });
            newPlayer.delayedAttacks = [];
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
    const me = players.find(p => p.name === currentPlayerName);

    // Turn & Blindness Checks
    if (card.type !== 'Reaction' && !isMyTurn) return alert("You can only play this on your turn.");
    if (isMyTurn && me.activeCards.includes('curse_blind') && me.cardsPlayedThisTurn >= 2) return alert("Blindness limits you to 2 cards per turn.");
    
    // Target Selection
    let targetName = null;
    const targetedCards = ['act_67', 'act_boat', 'act_hcl', 'act_naoh', 'act_johnny', 'act_mult', 'act_icbm'];
    
    if (targetedCards.includes(card.id)) {
        targetName = prompt("Enter the exact name of your target:");
        if (!targetName) return; 
    }

    // If it's a reaction (Nuh Uh), it can be played out of turn
    if (card.id === 'rx_nuhuh') {
        const pendingBannerActive = interruptBanner.style.display === 'block';
        if (!pendingBannerActive) return alert("There is no active card to Nuh Uh!");
    }

    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    
    broadcast({ type: 'PLAY_CARD', name: currentPlayerName, cardId: card.id, cardName: card.name, cardType: card.type, target: targetName });
});

btnDiscard.addEventListener('click', () => {
    if (selectedCardIndex === null || !isMyTurn) return;
    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    broadcast({ type: 'DISCARD_CARD', name: currentPlayerName });
});

btnFireGun.addEventListener('click', () => {
    if (!isMyTurn) return alert("You can only shoot on your turn.");
    
    const me = players.find(p => p.name === currentPlayerName);
    if (!me.activeCards.includes('item_gun')) return alert("You don't have a Gun on the board.");
    
    const bulletIndex = localHand.findIndex(c => c.id === 'item_bullet');
    if (bulletIndex === -1) return alert("You need a Bullet in your hand to fire the Gun.");

    const targetName = prompt("Who are you shooting? (Enter exact name)");
    if (!targetName) return;

    localHand.splice(bulletIndex, 1);
    renderLocalHand();
    broadcast({ type: 'FIRE_GUN', name: currentPlayerName, target: targetName });
});

// ==========================================
// UI RENDERERS & ANIMATIONS
// ==========================================
function renderLocalHand() {
    handCardsList.innerHTML = "";
    const me = players.find(p => p.name === currentPlayerName);
    if (!me) return;

    const isBlind = me.activeCards.includes('curse_blind');

    localHand.forEach((card, index) => {
        const li = document.createElement('li');
        li.className = "card anim-draw";
        li.style.animationDelay = `${index * 0.05}s`;
        li.dataset.index = index;
        
        if (isBlind) li.innerHTML = `<span class="card-type">???</span><h4>BLIND CURSE</h4><p>You cannot see this card.</p>`;
        else li.innerHTML = `<span class="card-type">${card.type}</span><h4>${card.name}</h4><p>${card.text}</p>`;
        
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
    const currentTurnPlayer = players[turnIndex];

    players.forEach(p => {
        if (p.name === currentPlayerName) return; 
        
        const activeCardsHTML = p.activeCards.map(c => {
            const cd = cardDatabase.find(db => db.id === c);
            return `<span class="mini-card">${cd.type === 'Trap' ? 'Face Down Card' : cd.name}</span>`;
        }).join('');

        const isTheirTurn = currentTurnPlayer && currentTurnPlayer.name === p.name;
        
        const article = document.createElement('article');
        article.className = `opponent-zone ${isTheirTurn ? 'active-turn' : ''}`;
        article.id = `zone-${p.name.replace(/\s+/g, '-')}`;
        article.innerHTML = `
            <div class="opponent-header"><h3>${p.name}</h3></div>
            <p>HP: <strong>${p.hp} / 10</strong> | Cards: <strong>${p.handSize}</strong></p>
            <div class="active-board-cards">${activeCardsHTML}</div>
        `;
        opponentsGrid.appendChild(article);
    });

    const localZone = document.getElementById('local-player-zone');
    if (localZone && currentTurnPlayer && currentTurnPlayer.name === currentPlayerName) localZone.classList.add('active-turn');
    else if (localZone) localZone.classList.remove('active-turn');
}

function updateLocalStats() {
    const me = players.find(p => p.name === currentPlayerName);
    if (!me) return;
    
    const hpDisplay = document.getElementById('my-hp') || document.getElementById('p1-hp');
    if(hpDisplay) hpDisplay.innerText = me.hp;
    
    document.getElementById('my-active-board').innerHTML = me.activeCards.length > 0 
        ? me.activeCards.map(c => {
            const cd = cardDatabase.find(x => x.id === c);
            return `<span class="mini-card">${cd.type === 'Trap' ? 'Trap (Face Down)' : cd.name}</span>`;
        }).join(' ')
        : `<p><em>No active cards</em></p>`;
}

function triggerShake(targetName) {
    let el = (targetName === currentPlayerName) ? document.getElementById('local-player-zone') : document.getElementById(`zone-${targetName.replace(/\s+/g, '-')}`);
    if (el) {
        el.classList.remove('anim-shake');
        void el.offsetWidth; 
        el.classList.add('anim-shake');
        setTimeout(() => el.classList.remove('anim-shake'), 400);
    }
}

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
