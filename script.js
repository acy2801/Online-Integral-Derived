const lobbyScreen = document.getElementById('lobby-screen');
const gameScreen = document.getElementById('game-screen');

const viewInit = document.getElementById('view-init');
const viewHost = document.getElementById('view-host');
const viewJoin = document.getElementById('view-join');
const viewWaiting = document.getElementById('view-waiting');

const playerNameInput = document.getElementById('player-name');
const btnGotoHost = document.getElementById('btn-goto-host');
const btnGotoJoin = document.getElementById('btn-goto-join');
const btnPlayBots = document.getElementById('btn-play-bots');
const btnsBack = document.querySelectorAll('.btn-back');

const hostRoomCodeInput = document.getElementById('host-room-code');
const btnCreateRoom = document.getElementById('btn-create-room');
const joinRoomCodeInput = document.getElementById('join-room-code');
const btnJoinRoom = document.getElementById('btn-join-room');

const lobbyTitle = document.getElementById('lobby-room-title');
const lobbyPlayersList = document.getElementById('lobby-players-list');
const btnStartGame = document.getElementById('btn-start-game');
const lobbyWaitingMsg = document.getElementById('lobby-waiting-msg');

const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatHistory = document.getElementById('chat-history');
const logMessages = document.getElementById('log-messages');
const opponentsGrid = document.getElementById('opponents-grid');
const handCardsList = document.getElementById('hand-cards-list');

const btnPlay = document.getElementById('btn-play');
const btnDiscard = document.getElementById('btn-discard');

// Create Pass Turn button dynamically if not in HTML, or hook it up
const actionBar = document.querySelector('.action-bar');
let btnPass = document.getElementById('btn-pass');
if (!btnPass && actionBar) {
    btnPass = document.createElement('button');
    btnPass.id = 'btn-pass';
    btnPass.className = 'action-btn pass';
    btnPass.innerText = 'Pass Turn';
    actionBar.appendChild(btnPass);
}

const cardDatabase = [
    { id: 'item_gun', name: 'Gun', type: 'Item', text: 'Stays in hand. Discards a Bullet in front of you & deals 4 DMG to a chosen player.' },
    { id: 'item_bullet', name: 'Bullet', type: 'Item', text: 'Take another turn (draw & play). Can shoot with Gun for 4 DMG.' },
    { id: 'item_potato', name: 'Potato', type: 'Item', text: 'Place. After 3 turns, heal 5 HP.' },
    { id: 'item_benzene', name: 'Benzene', type: 'Reaction', text: 'Discard when taking damage to heal 1 HP.' },
    { id: 'item_armor', name: 'Armor Class', type: 'Item', text: 'Place. Negates damage of 2 or less. (2 uses).' },
    { id: 'act_line', name: 'The Line', type: 'Action', text: 'Deal 1 damage to EVERY player.' },
    { id: 'act_stage', name: 'Break the Stage', type: 'Action', text: 'Deals 2 DMG to left and right players (4 DMG if 2 players).' },
    { id: 'act_67', name: '67', type: 'Action', text: 'Target HP becomes 6. Your HP becomes 7.' },
    { id: 'act_boat', name: 'Boat of Shame', type: 'Action', text: 'Target speaks in Park terms or loses 2 HP.' },
    { id: 'act_compass', name: 'The Lost Compass', type: 'Action', text: 'Shuffle all placed cards.' },
    { id: 'act_hcl', name: 'HCl', type: 'Action', text: 'Place in front of target. Deal 3 DMG at end of their turn.' },
    { id: 'act_naoh', name: 'NaOH', type: 'Action', text: 'Place in front of target. Deal 3 DMG at end of their turn.' },
    { id: 'act_jeremiah', name: 'Jeremiah', type: 'Action', text: 'Revive dead player, draw 2. Takes turn after owner.' },
    { id: 'act_dumpster', name: 'Dumpster Dive', type: 'Action', text: 'Take a card from top 10 of discard pile.' },
    { id: 'act_domain_exp', name: 'Domain Expansion', type: 'Action', text: 'Passive hand: If held when you die, revive with 5 HP & draw 2.' },
    { id: 'act_range_exp', name: 'Range Expansion', type: 'Action', text: 'Passive hand: If held when you die, everyone else takes 2 DMG.' },
    { id: 'act_martyrdom', name: 'Martyrdom', type: 'Action', text: 'If you lose to someone, the attacker takes damage as well.' },
    { id: 'act_heist', name: 'Ultimate Taank Table Heist', type: 'Action', text: 'Steal all cards in front of another player.' },
    { id: 'item_memosprite', name: 'Memosprite', type: 'Item', text: '3 HP mini-bot companion that randomly plays actions.' },
    { id: 'act_reality_check', name: 'Reality Check', type: 'Action', text: 'Deletes all DE, RE, Memosprite, and Monodrama cards everywhere.' },
    { id: 'act_gofish', name: 'Go Fish', type: 'Action', text: 'Type a card name. If another player has it, steal it.' },
    { id: 'act_dis_one', name: 'Card (Dis +1)', type: 'Action', text: 'Discard a card from someone\'s hand.' },
    { id: 'item_mace', name: 'Mace', type: 'Item', text: 'If you have more cards than target, deal 4 DMG & discard down.' },
    { id: 'act_johnny', name: 'Johnny', type: 'Action', text: 'Target takes 1 damage per turn for 4 turns.' },
    { id: 'act_mult', name: '2x MULT', type: 'Action', text: 'Target takes double damage for 1 turn.' },
    { id: 'act_icbm', name: 'ICBM', type: 'Action', text: 'Play ANYTIME. Deal 5 damage to target. Discard whole hand.' },
    { id: 'act_domain', name: 'Domain Expansion (Heal)', type: 'Action', text: 'Gain 3 HP.' },
    { id: 'rx_nuhuh', name: 'Nuh Uh', type: 'Reaction', text: 'Negate any card effect.' },
    { id: 'rx_freespeech', name: 'Free Speech', type: 'Reaction', text: 'Exempt from rehab/shame.' },
    { id: 'rx_breach', name: 'Breach', type: 'Item', text: 'Attacks pierce Armor & cannot be negated.' },
    { id: 'curse_berserk', name: 'Curse: Berserker', type: 'Curse', text: 'Double damage dealt and taken.' }
];

const eventDatabase = [
    { id: 'ev_schedule', name: 'Extended Schedule', text: 'Bonus turn for everyone.' },
    { id: 'ev_crisis', name: 'Economic Crisis', text: 'If >3 cards, discard 1.' },
    { id: 'ev_surge', name: 'Power Surge', text: 'Everyone draws 1, discards 1.' },
    { id: 'ev_election', name: 'Midterm Elections', text: 'Vote for someone to take 2 DMG.' },
    { id: 'ev_shake', name: 'Shake the Table', text: 'Discard all board cards.' },
    { id: 'ev_cleanse', name: 'Cleanse', text: 'Discard events.' },
    { id: 'ev_sudden', name: 'Sudden Death', text: 'No healing.' },
    { id: 'ev_tax', name: 'Tax the Rich', text: 'Highest HP takes 2 DMG.' },
    { id: 'ev_mine', name: 'Landmine', text: 'Everyone takes 3 DMG.' },
    { id: 'ev_lottery', name: 'The Lottery', text: '50% Draw 2, 50% Take 2 DMG.' }
];

let currentPlayerName = "";
let currentRoomCode = "";
let peer;
let isHost = false;
let isSinglePlayer = false;
let hostConnection = null; 
let clientConnections = []; 

let players = []; 
let botHands = {}; 
let mainDeck = [];
let discardPile = [];
let eventDeck = [];
let localHand = [];
let turnIndex = 0;
let isMyTurn = false;
let selectedCardIndex = null;
let activeEvent = null;
let botTurnInProgress = false;
let turnSerial = 0, lastDrawTurn = -1, hostDrawSerial = -1;

function sanitizeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

btnGotoHost.addEventListener('click', () => {
    if (!playerNameInput.value.trim()) return alert("Enter player name.");
    if (/^bot/i.test(playerNameInput.value.trim())) return alert("Names beginning with Bot are reserved.");
    currentPlayerName = sanitizeHTML(playerNameInput.value.trim());
    viewInit.style.display = 'none';
    viewHost.style.display = 'block';
});

btnGotoJoin.addEventListener('click', () => {
    if (!playerNameInput.value.trim()) return alert("Enter player name.");
    if (/^bot/i.test(playerNameInput.value.trim())) return alert("Names beginning with Bot are reserved.");
    currentPlayerName = sanitizeHTML(playerNameInput.value.trim());
    viewInit.style.display = 'none';
    viewJoin.style.display = 'block';
});

btnPlayBots.addEventListener('click', () => {
    if (!playerNameInput.value.trim()) return alert("Enter player name.");
    if (/^bot/i.test(playerNameInput.value.trim())) return alert("Names beginning with Bot are reserved.");
    currentPlayerName = sanitizeHTML(playerNameInput.value.trim());
    isSinglePlayer = true;
    isHost = true;
    
    players = [
        createPlayer(currentPlayerName),
        createPlayer("Bot Alpha"),
        createPlayer("Bot Beta")
    ];
    
    botHands["Bot Alpha"] = [];
    botHands["Bot Beta"] = [];

    initializeGameHost();
    launchGameUI();
    addSystemLog("Solo mode vs AI Bots initialized!");
});

const connectionStatus = document.getElementById('connection-status');
let attempt = 0, connectionTimer, gameStarted = false, endingGame = false;
const peerNames = new Map();
function status(message, error = false) {
    connectionStatus.textContent = message;
    connectionStatus.style.display = message ? 'block' : 'none';
    connectionStatus.style.color = error ? '#ff6688' : 'var(--neon-green)';
}
function resetButtons() {
    btnCreateRoom.innerText = 'Create Lobby'; btnCreateRoom.disabled = false;
    btnJoinRoom.innerText = 'Connect'; btnJoinRoom.disabled = false;
}
function cleanupNetwork() {
    attempt++; clearTimeout(connectionTimer);
    const old = peer; peer = undefined; hostConnection = null; clientConnections = []; peerNames.clear();
    if (old && !old.destroyed) old.destroy();
    gameStarted = false; endingGame = false; resetButtons();
}
function failNetwork(message, role) {
    cleanupNetwork(); isHost = false; isMyTurn = false; players = [];
    gameScreen.style.display = 'none'; lobbyScreen.style.display = 'flex';
    viewInit.style.display = 'none'; viewWaiting.style.display = 'none';
    viewHost.style.display = role === 'host' ? 'block' : 'none';
    viewJoin.style.display = role === 'join' ? 'block' : 'none';
    status(message, true);
}
function describeError(err) {
    switch (err?.type) {
        case 'peer-unavailable': return 'Room not found or host disconnected. Check the code and make sure the host created the lobby.';
        case 'unavailable-id': return 'Room code already in use. Try another code.';
        case 'invalid-id': return 'Use 1–10 letters, numbers or hyphens.';
        case 'library': return err.message;
        case 'room-full': return 'This room is full or already connected.';
        default: return `Connection failed (${err?.type || 'network'}). ${err?.message || 'Check your internet connection and retry.'}`;
    }
}
function showWaiting(room, host) {
    clearTimeout(connectionTimer); resetButtons();
    viewHost.style.display = 'none'; viewJoin.style.display = 'none'; viewWaiting.style.display = 'block';
    lobbyTitle.innerText = `Room: ${room}`;
    btnStartGame.style.display = host ? 'block' : 'none';
    lobbyWaitingMsg.style.display = host ? 'none' : 'block';
    updateLobbyList(); status(host ? 'Room created. Share the code with your friends.' : 'Connected to host.');
}
btnsBack.forEach(btn => btn.addEventListener('click', () => {
    cleanupNetwork(); status(''); viewHost.style.display = 'none'; viewJoin.style.display = 'none'; viewInit.style.display = 'block';
}));
function removeGuest(conn) {
    const name = peerNames.get(conn); peerNames.delete(conn); clientConnections = clientConnections.filter(c => c !== conn);
    if (!name || endingGame) return;
    if (!gameStarted) { players = players.filter(p => p.name !== name); broadcast({type:'LOBBY_UPDATE', players}); }
    else failNetwork(`${name} disconnected. Start a new room to play again.`, 'host');
}
async function connectRoom(role) {
    const host = role === 'host';
    const room = (host ? hostRoomCodeInput : joinRoomCodeInput).value.trim().toUpperCase();
    if (!/^[A-Z0-9-]{1,10}$/.test(room)) { status('Use a room code with 1–10 letters, numbers or hyphens.', true); return; }
    cleanupNetwork(); const token = attempt; const valid = () => attempt === token;
    const fail = message => {if (valid()) failNetwork(message, role);};
    currentRoomCode = `IDGAME-${room}`; isHost = host; isSinglePlayer = false;
    const button = host ? btnCreateRoom : btnJoinRoom;
    button.innerText = host ? 'Creating...' : 'Connecting...'; button.disabled = true;
    status('Connecting to multiplayer service...');
    connectionTimer = setTimeout(() => fail('Connection timed out. Check the code and network. If using GitHub Pages, try the relay-hosted version.'), 25000);
    try {
        const candidate = await window.createGamePeer(host ? currentRoomCode : undefined);
        if (!valid()) {candidate.destroy(); return;}
        peer = candidate;
        candidate.on('error', err => {if (valid()) fail(describeError(err));});
        candidate.on('disconnected', () => fail('Multiplayer service disconnected. Please reconnect.'));
        candidate.on('close', () => fail('Multiplayer session closed. Please reconnect.'));
        if (host) candidate.on('connection', conn => {
            if (!valid()) {conn.close(); return;}
            clientConnections.push(conn);
            const joinTimer = setTimeout(() => {if (!peerNames.has(conn)) {conn.close(); removeGuest(conn);}}, 15000);
            conn.on('data', data => {
                if (!valid()) return;
                if (data?.type === 'JOIN') {
                    if (peerNames.has(conn)) return;
                    const name = typeof data.name === 'string' ? data.name.trim() : '';
                    const reason = gameStarted ? 'Game has already started.' : !name || name.length > 100 || /[<>]/.test(name) ? 'Enter a valid player name.' : /^Bot/i.test(name) ? 'Names beginning with Bot are reserved.' : players.some(p => p.name.toLowerCase() === name.toLowerCase()) ? 'That player name is already taken.' : players.length >= 6 ? 'Room is full.' : '';
                    if (reason) {conn.send({type:'JOIN_REJECT',reason}); clearTimeout(joinTimer); setTimeout(()=>{conn.close();removeGuest(conn);}, 1000); return;}
                    clearTimeout(joinTimer); peerNames.set(conn,name); players.push(createPlayer(name));
                    conn.send({type:'JOIN_ACCEPT',players}); broadcast({type:'LOBBY_UPDATE',players}); return;
                }
                const name = peerNames.get(conn);
                if (!name || !gameStarted || !['DRAW_REQUEST','PLAY_CARD','DISCARD_CARD','PASS_TURN','CHAT'].includes(data?.type)) return;
                handleIncomingData({...data,name},conn);
            });
            const ended = () => {clearTimeout(joinTimer); if (valid()) removeGuest(conn);};
            conn.on('close', ended); conn.on('error', ended);
        });
        candidate.on('open', () => {
            if (!valid()) return;
            if (host) {players = [createPlayer(currentPlayerName)]; showWaiting(room,true);}
            else {
                status('Room lookup started. Opening connection to host...');
                const conn = candidate.connect(currentRoomCode, {reliable:true}); hostConnection = conn;
                conn.on('data', data => {
                    if (!valid()) return;
                    if (data?.type === 'JOIN_REJECT') {fail(data.reason || 'Host rejected the connection.'); return;}
                    if (data?.type === 'JOIN_ACCEPT') {players = data.players; showWaiting(room,false); return;}
                    if (['LOBBY_UPDATE','START_GAME','RETURN_LOBBY','SYNC_STATE','RECEIVE_CARD','TRIGGER_SHAKE','SYSTEM_LOG','CHAT'].includes(data?.type)) handleIncomingData(data);
                });
                conn.on('open', () => {if (valid()) {status('Connected to host. Waiting for lobby confirmation...'); conn.send({type:'JOIN',name:currentPlayerName});}});
                conn.on('error', err => fail(describeError(err)));
                conn.on('close', () => fail('Host disconnected. Check that the room is still open.'));
            }
        });
    } catch (err) {fail(describeError(err));}
}
document.getElementById('btn-leave-room').addEventListener('click', () => {cleanupNetwork(); isHost = false; players = []; status(''); viewWaiting.style.display = 'none'; viewInit.style.display = 'block';});
btnCreateRoom.addEventListener('click', () => connectRoom('host'));
btnJoinRoom.addEventListener('click', () => connectRoom('join'));
btnStartGame.addEventListener('click', () => {
    if (!isHost || gameStarted || players.length < 2) return;
    gameStarted = true; broadcast({type:'START_GAME'}); launchGameUI(); initializeGameHost();
});

function createPlayer(name) {
    return { 
        name: name, hp: 10, handSize: 0, activeCards: [], isSkipped: false, 
        cardsPlayedThisTurn: 0, delayedAttacks: [], delayedChemicals: [], 
        isRevivedJeremiah: false, extraTurnPending: false, hasMartyrdom: false,
        memospriteHp: 0,
        status: { armor: 0, doubleDmg: false, johnny: 0, potato: 0 }
    };
}

function updateLobbyList() {
    lobbyPlayersList.innerHTML = players.map(p => `<li>${p.name}</li>`).join('');
    btnStartGame.disabled = players.length < 2;
    btnStartGame.innerText = players.length < 2 ? 'WAITING FOR ANOTHER PLAYER' : 'LAUNCH MISSION';
}

function launchGameUI() {
    lobbyScreen.style.display = "none";
    gameScreen.style.display = "flex";
}

function returnToLobby() {
    cleanupNetwork(); status(''); isMyTurn = false; turnIndex = 0;
    gameScreen.style.display = "none";
    lobbyScreen.style.display = "flex";
    viewWaiting.style.display = 'none';
    viewInit.style.display = 'block';
    isSinglePlayer = false;
    isHost = false;
    players = [];
    localHand = [];
    botTurnInProgress = false;
    addSystemLog("Returned to lobby. Start a new game!");
}

function broadcast(data) {
    if (isSinglePlayer) {
        handleIncomingData(data);
    } else if (isHost) {
        if (data.type === 'RETURN_LOBBY') endingGame = true;
        clientConnections.forEach(conn => {if (conn.open && peerNames.has(conn) && (data.type !== 'RECEIVE_CARD' || data.target === peerNames.get(conn))) conn.send(data);});
        if (data.type === 'RETURN_LOBBY') {
            const current = attempt;
            // Let queued relay messages / PeerJS data-channel messages leave before closing.
            if (peer?.queue) peer.queue.finally(() => {if (attempt === current) handleIncomingData(data);});
            else setTimeout(() => {if (attempt === current) handleIncomingData(data);}, 250);
        } else handleIncomingData(data);
    } else if (hostConnection) {
        hostConnection.send(data);
    }
}

function initializeGameHost() {
    mainDeck = []; localHand = []; turnIndex = 0; isMyTurn = false; activeEvent = null; selectedCardIndex = null;
    gameStarted = true; lastDrawTurn = -1; hostDrawSerial = -1; turnSerial = 0;
    const addCards = (id, count) => { for(let i=0; i<count; i++) mainDeck.push(cardDatabase.find(c => c.id === id)); };
    
    addCards('item_gun', 3);
    addCards('item_bullet', 5);
    addCards('item_benzene', 2);
    addCards('act_hcl', 3);
    addCards('act_naoh', 3);
    addCards('act_jeremiah', 2);
    addCards('act_dumpster', 3);
    addCards('act_domain_exp', 2);
    addCards('act_range_exp', 2);
    addCards('act_martyrdom', 2);
    addCards('act_heist', 2);
    addCards('item_memosprite', 2);
    addCards('act_reality_check', 2);
    addCards('act_gofish', 2);
    addCards('act_dis_one', 2);
    addCards('item_mace', 2);
    addCards('act_stage', 3);

    cardDatabase.forEach(c => { 
        if (!['item_gun','item_bullet','item_benzene','act_hcl','act_naoh','act_jeremiah','act_dumpster','act_domain_exp','act_range_exp','act_martyrdom','act_heist','item_memosprite','act_reality_check','act_gofish','act_dis_one','item_mace','act_stage'].includes(c.id)) {
            addCards(c.id, 1); 
        }
    });
    
    mainDeck = mainDeck.sort(() => Math.random() - 0.5); 
    discardPile = [];
    eventDeck = eventDatabase.sort(() => Math.random() - 0.5);
    botTurnInProgress = false;

    players.forEach(p => {
        p.hp = 10;
        p.activeCards = [];
        p.delayedChemicals = [];
        p.isRevivedJeremiah = false;
        p.extraTurnPending = false;
        p.hasMartyrdom = false;
        p.memospriteHp = 0;
        if (isSinglePlayer && p.name !== currentPlayerName) {
            botHands[p.name] = [mainDeck.pop(), mainDeck.pop()];
            p.handSize = 2;
        } else if (p.name === currentPlayerName) {
            localHand = [mainDeck.pop(), mainDeck.pop()];
            p.handSize = 2;
            renderLocalHand();
        } else {
            p.handSize = 2;
            for (let i = 0; i < 2; i++) broadcast({type:'RECEIVE_CARD',card:mainDeck.pop(),target:p.name});
        }
    });

    syncState();
}

function drawCardForHostPlayer(pName, amount = 1) {
    for(let i=0; i<amount; i++) {
        if (mainDeck.length === 0 && discardPile.length > 0) {
            mainDeck = discardPile.sort(() => Math.random() - 0.5);
            discardPile = [];
            addSystemLog("Deck was empty! Reshuffled discard pile into deck.");
        }
        if (mainDeck.length > 0) {
            const card = mainDeck.pop();
            const p = players.find(x => x.name === pName);
            if (!p) continue;
            p.handSize++;
            if (pName === currentPlayerName) { 
                localHand.push(card); 
                renderLocalHand(); 
            } else if (isSinglePlayer && botHands[pName]) {
                botHands[pName].push(card);
            } else { 
                broadcast({ type: 'RECEIVE_CARD', card: card, target: pName }); 
            }
        }
    }
    syncState();
}

function syncState() {
    if (!isHost) return;
    broadcast({ 
        type: 'SYNC_STATE', 
        players: players, 
        deckCount: mainDeck.length, 
        turnIndex: turnIndex,
        turnSerial: turnSerial,
        activeEvent: activeEvent ? activeEvent.name : "None"
    });
}

function checkEliminations(attacker = null) {
    players.forEach(p => {
        if (p.hp <= 0 && p.hp !== 'ELIMINATED' && !p.isRevivedJeremiah) {
            let handToCheck = (p.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[p.name] ? botHands[p.name] : []);
            
            let hasDE = handToCheck.some(c => c.id === 'act_domain_exp');
            let hasRE = handToCheck.some(c => c.id === 'act_range_exp');

            if (hasDE) {
                p.hp = 5;
                p.isRevivedJeremiah = true;
                let deIndex = handToCheck.findIndex(c => c.id === 'act_domain_exp');
                if (deIndex > -1) {
                    if (p.name === currentPlayerName) { localHand.splice(deIndex, 1); renderLocalHand(); }
                    else { botHands[p.name].splice(deIndex, 1); p.handSize--; }
                }
                addSystemLog(`🌀 Domain Expansion triggered in hand! ${p.name} revives with 5 HP and draws 2 cards!`);
                drawCardForHostPlayer(p.name, 2);
                return;
            }

            if (hasRE) {
                let reIndex = handToCheck.findIndex(c => c.id === 'act_range_exp');
                if (reIndex > -1) {
                    if (p.name === currentPlayerName) { localHand.splice(reIndex, 1); renderLocalHand(); }
                    else { botHands[p.name].splice(reIndex, 1); p.handSize--; }
                }
                addSystemLog(`💥 Range Expansion triggered from ${p.name}'s hand upon death! Dealing 2 DMG to all others!`);
                players.forEach(other => { if (other.name !== p.name) dealDamage(other, 2, null); });
            }

            p.hp = 0;
            addSystemLog(`☠️ ${p.name} has been eliminated from the mission!`);

            if (p.hasMartyrdom && attacker && attacker.name !== p.name) {
                addSystemLog(`⚡ Martyrdom triggered! ${attacker.name} also takes lethal damage from ${p.name}!`);
                dealDamage(attacker, 10, null);
            }
        }
    });

    const activePlayers = players.filter(p => p.hp > 0 && !p.isRevivedJeremiah);
    if (activePlayers.length === 1) {
        addSystemLog(`🏆 MISSION ACCOMPLISHED! ${activePlayers[0].name} wins the game!`);
        const current = attempt;
        setTimeout(() => {
            if (attempt === current && gameStarted && !endingGame) broadcast({ type: 'RETURN_LOBBY' });
        }, 4000);
    }
}

function dealDamage(target, amount, source) {
    if (!target || target.hp <= 0) return;
    let finalDmg = amount;
    const isBreach = source && source.activeCards.includes('rx_breach');
    
    if (target.status.doubleDmg || target.activeCards.includes('curse_berserk')) finalDmg *= 2;
    if (source && (source.status.doubleDmg || source.activeCards.includes('curse_berserk'))) finalDmg *= 2;
    
    if (source && source.activeCards.includes('curse_sloth') && amount > 0) {
        addSystemLog(`Sloth: ${source.name}'s attack is delayed!`);
        target.delayedAttacks.push({ dmg: finalDmg + 2, source: source.name });
        return; 
    }

    if (target.status.armor > 0 && finalDmg <= 2 && !isBreach) {
        target.status.armor--;
        addSystemLog(`${target.name}'s Armor absorbed the hit!`);
        if (target.status.armor <= 0) target.activeCards = target.activeCards.filter(c => c !== 'item_armor');
        return;
    }

    target.hp = Math.max(0, target.hp - finalDmg);
    broadcast({ type: 'TRIGGER_SHAKE', targetName: target.name });
    checkEliminations(source);
}

function processCardEffect(p, cardId, targetName, extraParam = null) {
    const target = targetName ? players.find(x => x.name === targetName) : (players.find(x => x.name !== p.name && x.hp > 0) || p);
    const cardData = cardDatabase.find(c => c.id === cardId);
    if (cardData && !['act_dumpster','act_gofish','act_dis_one','item_gun'].includes(cardId)) discardPile.push(cardData);

    if (['Item', 'Curse', 'Trap'].includes(cardData?.type) && cardId !== 'rx_breach' && cardId !== 'item_memosprite' && cardId !== 'item_mace' && cardId !== 'item_gun') {
        p.activeCards.push(cardId);
    }
    if (cardId === 'rx_breach') p.activeCards.push(cardId);
    if (cardId === 'item_armor') p.status.armor = 2;

    switch(cardId) {
        case 'item_gun':
            let bulletCard = cardDatabase.find(c => c.id === 'item_bullet');
            if (bulletCard) discardPile.push(bulletCard);
            addSystemLog(`🔫 ${p.name} used a Gun, discarding a Bullet in front of them and firing at ${target ? target.name : 'someone'} for 4 DMG!`);
            if (target) dealDamage(target, 4, p);
            break;
        case 'item_bullet':
            if (p.activeCards.includes('item_gun')) {
                if (target) {
                    addSystemLog(`💥 ${p.name} fired a Bullet from their Gun at ${target.name}!`);
                    dealDamage(target, 4, p);
                }
            } else {
                addSystemLog(`${p.name} played a Bullet! Extra turn granted (draw & play)!`);
                p.extraTurnPending = true;
                drawCardForHostPlayer(p.name, 1);
            }
            break;
        case 'act_stage':
            let pIndex = players.findIndex(x => x.name === p.name);
            let alivePlayers = players.filter(x => x.hp > 0 || x.isRevivedJeremiah);
            if (alivePlayers.length === 2) {
                let other = alivePlayers.find(x => x.name !== p.name);
                if (other) {
                    addSystemLog(`🎭 Break the Stage! (2-Player) Dealing 4 DMG to ${other.name}!`);
                    dealDamage(other, 4, p);
                }
            } else {
                let leftIdx = (pIndex - 1 + players.length) % players.length;
                let rightIdx = (pIndex + 1) % players.length;
                let leftPlayer = players[leftIdx];
                let rightPlayer = players[rightIdx];
                addSystemLog(`🎭 Break the Stage! Dealing 2 DMG to left (${leftPlayer.name}) and right (${rightPlayer.name})!`);
                dealDamage(leftPlayer, 2, p);
                dealDamage(rightPlayer, 2, p);
            }
            break;
        case 'act_hcl': 
            if(target) {
                target.delayedChemicals.push({ name: 'HCl', dmg: 3, source: p.name });
                addSystemLog(`${p.name} placed HCl in front of ${target.name}. Triggers at end of their turn!`);
            }
            break;
        case 'act_naoh': 
            if(target) {
                target.delayedChemicals.push({ name: 'NaOH', dmg: 3, source: p.name });
                addSystemLog(`${p.name} placed NaOH in front of ${target.name}. Triggers at end of their turn!`);
            }
            break;
        case 'act_dumpster':
            if (discardPile.length > 0) {
                let top10 = discardPile.slice(-10);
                let chosenCard = top10[Math.floor(Math.random() * top10.length)];
                let idx = discardPile.indexOf(chosenCard);
                if (idx > -1) discardPile.splice(idx, 1);
                
                addSystemLog(`♻️ ${p.name} dumpster dived and retrieved ${chosenCard.name}!`);
                if (p.name === currentPlayerName) { localHand.push(chosenCard); renderLocalHand(); }
                else if (isSinglePlayer && botHands[p.name]) { botHands[p.name].push(chosenCard); }
                else { broadcast({ type: 'RECEIVE_CARD', card: chosenCard, target: p.name }); }
            } else {
                addSystemLog(`${p.name} dumpster dived, but the discard pile was empty!`);
            }
            break;
        case 'act_jeremiah':
            if (target && target.hp <= 0) {
                target.hp = 5; 
                target.isRevivedJeremiah = true;
                addSystemLog(`✨ Jeremiah played by ${p.name}! ${target.name} revived with 5 HP & draws 2!`);
                drawCardForHostPlayer(target.name, 2);
            } else {
                addSystemLog(`${p.name} played Jeremiah, but target was not dead! Wasted.`);
            }
            break;
        case 'act_martyrdom':
            p.hasMartyrdom = true;
            addSystemLog(`⚠️ ${p.name} activated Martyrdom! If they die, their killer dies too.`);
            break;
        case 'act_heist':
            if (target && target.activeCards.length > 0) {
                let stolen = target.activeCards;
                target.activeCards = [];
                p.activeCards = p.activeCards.concat(stolen);
                addSystemLog(`🦹 Taank Table Heist! ${p.name} stole all active cards from ${target.name}!`);
            } else {
                addSystemLog(`${p.name} attempted a heist, but ${target.name} had no active cards!`);
            }
            break;
        case 'item_memosprite':
            p.memospriteHp = 3;
            p.activeCards.push('item_memosprite');
            addSystemLog(`🤖 Memosprite summoned with 3 HP for ${p.name}!`);
            break;
        case 'act_reality_check':
            addSystemLog(`🛑 REALITY CHECK! All Domain Expansions, Range Expansions, Memosprites, and Monodramas wiped!`);
            players.forEach(pl => {
                pl.activeCards = pl.activeCards.filter(c => c !== 'item_memosprite');
            });
            break;
        case 'act_gofish':
            let cardNameQuery = extraParam ? extraParam.toLowerCase() : prompt("Type exact card name to fish for:")?.toLowerCase();
            if (cardNameQuery) {
                let foundCard = null;
                let victim = null;
                players.forEach(pl => {
                    if (pl.name !== p.name) {
                        let h = (pl.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[pl.name] ? botHands[pl.name] : []);
                        let cardMatchIdx = h.findIndex(c => c.name.toLowerCase() === cardNameQuery);
                        if (cardMatchIdx > -1) {
                            foundCard = h.splice(cardMatchIdx, 1)[0];
                            pl.handSize--;
                            victim = pl;
                        }
                    }
                });
                if (foundCard && victim) {
                    addSystemLog(`🎣 Go Fish successful! ${p.name} stole ${foundCard.name} from ${victim.name}!`);
                    if (p.name === currentPlayerName) { localHand.push(foundCard); renderLocalHand(); }
                    else if (isSinglePlayer && botHands[p.name]) { botHands[p.name].push(foundCard); }
                    else { broadcast({ type: 'RECEIVE_CARD', card: foundCard, target: p.name }); }
                } else {
                    addSystemLog(`🎣 Go Fish! Nobody had "${cardNameQuery}".`);
                }
            }
            break;
        case 'act_dis_one':
            if (target && target.name !== p.name) {
                let victimHand = (target.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[target.name] ? botHands[target.name] : []);
                if (victimHand.length > 0) {
                    let discCard = victimHand.splice(Math.floor(Math.random() * victimHand.length), 1)[0];
                    target.handSize--;
                    discardPile.push(discCard);
                    addSystemLog(`🗑️ Card (Dis +1): ${p.name} forced ${target.name} to discard ${discCard.name}!`);
                    if (target.name === currentPlayerName) renderLocalHand();
                }
            }
            break;
        case 'item_mace':
            if (target && target.name !== p.name) {
                let myHandCount = (p.name === currentPlayerName) ? localHand.length : (isSinglePlayer && botHands[p.name] ? botHands[p.name].length : p.handSize);
                if (myHandCount > target.handSize) {
                    addSystemLog(`🔨 Mace strike! ${p.name} deals 4 damage to ${target.name} and discards down!`);
                    dealDamage(target, 4, p);
                    let handRef = (p.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[p.name] ? botHands[p.name] : null);
                    while (handRef && handRef.length > target.handSize) {
                        let discarded = handRef.pop();
                        discardPile.push(discarded);
                        p.handSize--;
                    }
                    if (p.name === currentPlayerName) renderLocalHand();
                } else {
                    addSystemLog(`${p.name} tried using Mace, but didn't have more cards than ${target.name}.`);
                }
            }
            break;
        case 'act_line': players.forEach(t => dealDamage(t, 1, p)); break;
        case 'act_icbm': 
            if(target) {
                addSystemLog(`🚀 ICBM LAUNCHED! ${p.name} hits ${target.name} for 5 DMG and discards hand!`);
                dealDamage(target, 5, p);
                if (p.name === currentPlayerName) { localHand = []; renderLocalHand(); }
                else { p.handSize = 0; }
            }
            break;
        case 'act_domain': p.hp = Math.min(10, p.hp + 3); break;
    }
}

function runBotTurn(bot) {
    if (botTurnInProgress) return;
    if (bot.hp <= 0 && !bot.isRevivedJeremiah) {
        advanceTurn();
        return;
    }

    botTurnInProgress = true;
    addSystemLog(`${bot.name} (AI) is thinking...`);

    setTimeout(() => {
        if (!isHost) {
            botTurnInProgress = false;
            return;
        }

        drawCardForHostPlayer(bot.name, 1);
        
        setTimeout(() => {
            let hand = botHands[bot.name];
            if (hand && hand.length > 0) {
                let cardIdx = Math.floor(Math.random() * hand.length);
                let card = hand.splice(cardIdx, 1)[0];
                bot.handSize--;

                let validTargets = players.filter(x => x.name !== bot.name && (x.hp > 0 || x.isRevivedJeremiah));
                let randomTarget = validTargets.length > 0 ? validTargets[Math.floor(Math.random() * validTargets.length)] : bot;

                addSystemLog(`${bot.name} plays ${card.name}!`);
                document.getElementById('top-discard-card').innerHTML = `<h4>${card.name}</h4>`;
                processCardEffect(bot, card.id, randomTarget.name);
            }
            syncState();
            botTurnInProgress = false;
            advanceTurn();
        }, 1200);
    }, 1500);
}

function handleIncomingData(data, senderConn) {
    if (data.type === 'LOBBY_UPDATE') {
        players = data.players;
        updateLobbyList();
    }
    if (data.type === 'START_GAME' && !isHost) {
        gameStarted = true; localHand = []; isMyTurn = false; lastDrawTurn = -1; selectedCardIndex = null; renderLocalHand(); launchGameUI();
    }
    if (data.type === 'RETURN_LOBBY') {
        returnToLobby();
    }
    
    if (data.type === 'SYNC_STATE') {
        if (!gameStarted || endingGame) return;
        if (!isHost) {players = data.players; turnIndex = data.turnIndex; turnSerial = data.turnSerial;}
        if (lastDrawTurn !== turnSerial) isMyTurn = false;
        document.getElementById('deck-count').innerText = data.deckCount;
        if(document.getElementById('active-event-display')) document.getElementById('active-event-display').innerText = data.activeEvent;
        
        updateOpponentsGrid();
        updateLocalStats();
        
        const currentTurnPlayer = players[turnIndex];
        if (currentTurnPlayer && currentTurnPlayer.hp <= 0 && !currentTurnPlayer.isRevivedJeremiah) {
            if (isHost) advanceTurn();
            return;
        }

        if (currentTurnPlayer && currentTurnPlayer.name === currentPlayerName && !isMyTurn) {
            startMyTurn();
        } else if (currentTurnPlayer && currentTurnPlayer.name !== currentPlayerName) {
            isMyTurn = false;
            if (isHost && currentTurnPlayer.name.startsWith("Bot") && !botTurnInProgress) {
                runBotTurn(currentTurnPlayer);
            }
        }
    }

    if (data.type === 'DRAW_REQUEST' && isHost) {
        if (players[turnIndex]?.name !== data.name || data.turnSerial !== turnSerial || hostDrawSerial === turnSerial) return;
        hostDrawSerial = turnSerial; drawCardForHostPlayer(data.name, 1);
    }

    if (data.type === 'RECEIVE_CARD') {
        if (!data.target || data.target === currentPlayerName) {
            localHand.push(data.card);
            renderLocalHand();
        }
    }

    if (data.type === 'PLAY_CARD' && isHost) {
        const p = players.find(x => x.name === data.name);
        if (!p || (p.hp <= 0 && !p.isRevivedJeremiah)) return;

        const currentTurnPlayer = players[turnIndex];
        if (!cardDatabase.some(c => c.id === data.cardId) || (data.cardId !== 'act_icbm' && (currentTurnPlayer.name !== p.name || data.turnSerial !== turnSerial))) return;

        data.cardName = cardDatabase.find(c=>c.id===data.cardId).name;
        p.handSize--;
        addSystemLog(`${data.name} played ${data.cardName}`);
        document.getElementById('top-discard-card').innerHTML = `<h4>${data.cardName}</h4>`;
        processCardEffect(p, data.cardId, data.target, data.extraParam);
        syncState();

        if (data.cardId !== 'act_icbm' && currentTurnPlayer.name === p.name) {
            if (p.extraTurnPending) {
                p.extraTurnPending = false;
                addSystemLog(`${p.name} takes their extra turn!`);
                turnSerial++; hostDrawSerial = turnSerial; syncState();
            } else {
                advanceTurn();
            }
        }
    }

    if (data.type === 'DISCARD_CARD' && isHost) {
        const p = players.find(x => x.name === data.name);
        if (p && (p.hp > 0 || p.isRevivedJeremiah) && players[turnIndex]?.name === p.name && data.turnSerial === turnSerial) {
            p.handSize--;
            syncState();
            advanceTurn();
        }
    }

    if (data.type === 'PASS_TURN' && isHost) {
        const p = players.find(x => x.name === data.name);
        if (p && players[turnIndex].name === p.name && data.turnSerial === turnSerial) {
            addSystemLog(`${p.name} passed their turn.`);
            advanceTurn();
        }
    }

    if (data.type === 'END_TURN' && isHost) advanceTurn();

    if (data.type === 'TRIGGER_SHAKE') triggerShake(data.targetName);
    if (data.type === 'SYSTEM_LOG') addSystemLog(data.msg);
    if (data.type === 'CHAT') {
        const cleanName = sanitizeHTML(data.name);
        const cleanMsg = sanitizeHTML(String(data.message || '').slice(0,100));
        chatHistory.innerHTML += `<p><span class="chat-time">[${sanitizeHTML(String(data.time || ''))}]</span> <strong>${cleanName}:</strong> ${cleanMsg}</p>`;
        chatHistory.scrollTop = chatHistory.scrollHeight;
        if (isHost && senderConn) clientConnections.forEach(c => { if (c.open && peerNames.has(c)) c.send(data); });
    }
}

function startMyTurn() {
    isMyTurn = true;
    if (lastDrawTurn === turnSerial) return;
    lastDrawTurn = turnSerial;
    addSystemLog("Your turn!");
    const me = players.find(p => p.name === currentPlayerName);
    if (!me || (me.hp <= 0 && !me.isRevivedJeremiah)) return;
    if (me.isSkipped) { broadcast({ type: 'END_TURN' }); return; }
    broadcast({ type: 'DRAW_REQUEST', name: currentPlayerName, turnSerial });
}

function advanceTurn() {
    if (!isHost || !gameStarted || endingGame) return;
    const prevPlayer = players[turnIndex];

    if (prevPlayer) {
        if (prevPlayer.delayedChemicals && prevPlayer.delayedChemicals.length > 0) {
            prevPlayer.delayedChemicals.forEach(chem => {
                addSystemLog(`🧪 ${chem.name} triggered on ${prevPlayer.name} for 3 DMG!`);
                dealDamage(prevPlayer, 3, null);
            });
            prevPlayer.delayedChemicals = [];
        }
    }

    let attempts = 0;
    do {
        turnIndex++;
        if (turnIndex >= players.length) turnIndex = 0;
        attempts++;
    } while (players[turnIndex].hp <= 0 && !players[turnIndex].isRevivedJeremiah && attempts < players.length);

    turnSerial++; syncState();
}

btnPlay.addEventListener('click', () => {
    if (selectedCardIndex === null) return;
    const card = localHand[selectedCardIndex];
    const me = players.find(p => p.name === currentPlayerName);
    if (!me || (me.hp <= 0 && !me.isRevivedJeremiah)) return;

    if (card.id !== 'act_icbm' && !isMyTurn) return alert("Not your turn!");

    let targetName = null;
    if (['item_gun', 'act_hcl', 'act_naoh', 'act_icbm', 'act_67', 'act_jeremiah', 'act_boat', 'act_johnny', 'act_mult', 'act_heist', 'act_dis_one', 'item_mace'].includes(card.id)) {
        targetName = prompt("Enter exact target player name:");
        if (!targetName) return; 
    }

    let extraParam = null;
    if (card.id === 'act_gofish') {
        extraParam = prompt("Type the exact card name you want to fish for:");
        if (!extraParam) return;
    }

    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    broadcast({ type: 'PLAY_CARD', name: currentPlayerName, turnSerial, cardId: card.id, cardName: card.name, cardType: card.type, target: targetName, extraParam: extraParam });
});

btnDiscard.addEventListener('click', () => {
    if (selectedCardIndex === null || !isMyTurn) return;
    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    broadcast({ type: 'DISCARD_CARD', name: currentPlayerName, turnSerial });
});

if (btnPass) {
    btnPass.addEventListener('click', () => {
        if (!isMyTurn) return alert("Not your turn!");
        isMyTurn = false;
        selectedCardIndex = null;
        broadcast({ type: 'PASS_TURN', name: currentPlayerName, turnSerial });
    });
}

function renderLocalHand() {
    handCardsList.innerHTML = "";
    localHand.forEach((card, index) => {
        const li = document.createElement('li');
        li.className = "card anim-draw";
        li.style.animationDelay = `${index * 0.05}s`;
        li.innerHTML = `<span class="card-type">${card.type}</span><h4>${card.name}</h4><p>${card.text}</p>`;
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
    const turnP = players[turnIndex];

    players.forEach(p => {
        if (p.name === currentPlayerName) return; 
        const cardsHTML = p.activeCards.map(c => `<span class="mini-card">${cardDatabase.find(db => db.id === c)?.name || c}</span>`).join('');
        const chemHTML = p.delayedChemicals.map(ch => `<span class="mini-card" style="color:#d60047; font-weight:bold;">${ch.name} (3)</span>`).join('');
        const isTheirTurn = turnP && turnP.name === p.name;
        
        const article = document.createElement('article');
        article.className = `opponent-zone ${isTheirTurn ? 'active-turn' : ''}`;
        const hpDisplay = (p.hp <= 0 && !p.isRevivedJeremiah) ? 'ELIMINATED' : `${p.hp} HP`;
        article.innerHTML = `<h3>${p.name}</h3><p class="health-badge">${hpDisplay}</p><p>Cards: ${p.handSize}</p><div>${cardsHTML} ${chemHTML}</div>`;
        opponentsGrid.appendChild(article);
    });

    const localZone = document.getElementById('local-player-zone');
    if (localZone && turnP && turnP.name === currentPlayerName) localZone.classList.add('active-turn');
    else if (localZone) localZone.classList.remove('active-turn');
}

function updateLocalStats() {
    const me = players.find(p => p.name === currentPlayerName);
    if (!me) return;
    document.getElementById('my-hp').innerText = (me.hp <= 0 && !me.isRevivedJeremiah) ? 'ELIMINATED' : me.hp;
    
    let boardHTML = me.activeCards.map(c => `<span class="mini-card">${cardDatabase.find(x => x.id === c)?.name || c}</span>`).join(' ');
    let chemHTML = me.delayedChemicals.map(ch => `<span class="mini-card" style="color:#d60047; font-weight:bold;">${ch.name} (3)</span>`).join(' ');
    
    document.getElementById('my-active-board').innerHTML = (boardHTML || chemHTML) ? (boardHTML + ' ' + chemHTML) : `<p><em>Empty board</em></p>`;
}

function triggerShake(tName) {
    let el = (tName === currentPlayerName) ? document.getElementById('local-player-zone') : document.getElementById(`zone-${tName.replace(/\s+/g, '-')}`);
    if (el) {
        el.style.transform = "translateX(5px)";
        setTimeout(() => el.style.transform = "translateX(-5px)", 100);
        setTimeout(() => el.style.transform = "translateX(5px)", 200);
        setTimeout(() => el.style.transform = "translateX(0)", 300);
    }
}

function addSystemLog(text) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    logMessages.innerHTML += `<li><em>[${time}] System: ${sanitizeHTML(String(text))}</em></li>`;
    logMessages.scrollTop = logMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput.value.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    broadcast({ type: 'CHAT', name: currentPlayerName, message: chatInput.value.trim(), time: time });
    chatInput.value = "";
});
