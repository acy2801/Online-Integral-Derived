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

const tableArea = document.getElementById('table-area');
let targetPromptBanner = document.getElementById('target-prompt-banner');
if (!targetPromptBanner && tableArea) {
    targetPromptBanner = document.createElement('div');
    targetPromptBanner.id = 'target-prompt-banner';
    targetPromptBanner.style.cssText = 'position:absolute; top:15px; left:50%; transform:translateX(-50%); color:yellow; font-family:Orbitron,sans-serif; font-size:1.2rem; font-weight:bold; text-shadow:0 0 10px yellow; z-index:100; display:none; background:rgba(0,0,0,0.8); padding:8px 20px; border-radius:20px; border:1px solid yellow;';
    tableArea.appendChild(targetPromptBanner);
}

let reactionModal = document.getElementById('reaction-modal');
if (!reactionModal && tableArea) {
    reactionModal = document.createElement('div');
    reactionModal.id = 'reaction-modal';
    reactionModal.style.cssText = 'position:fixed; top:20%; left:50%; transform:translateX(-50%); background:rgba(15,15,25,0.95); border:2px solid var(--neon-pink); box-shadow:0 0 25px var(--neon-pink); border-radius:12px; padding:25px; z-index:1100; display:none; flex-direction:column; align-items:center; text-align:center; font-family:Orbitron,sans-serif;';
    reactionModal.innerHTML = `
        <h3 id="reaction-title" style="color:var(--neon-pink); margin-bottom:10px; font-size:1.4rem;">REACTION WINDOW</h3>
        <p id="reaction-desc" style="color:#fff; font-family:Roboto,sans-serif; margin-bottom:20px; font-size:1rem;"></p>
        <div style="display:flex; gap:15px;">
            <button id="btn-use-nuhuh" class="neon-btn join-btn" style="padding:10px 20px;">Play Nuh Uh!</button>
            <button id="btn-skip-nuhuh" class="neon-btn btn-back" style="padding:10px 20px;">Allow</button>
        </div>
    `;
    document.body.appendChild(reactionModal);
}

let gameOverModal = document.getElementById('game-over-modal');
if (!gameOverModal && gameScreen) {
    gameOverModal = document.createElement('div');
    gameOverModal.id = 'game-over-modal';
    gameOverModal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.88); display:none; flex-direction:column; justify-content:center; align-items:center; z-index:1000; font-family:Orbitron,sans-serif; text-align:center;';
    gameOverModal.innerHTML = `
        <h1 id="game-over-title" style="font-size:3.5rem; margin-bottom:20px; text-shadow:0 0 20px currentColor;"></h1>
        <p id="game-over-subtitle" style="font-size:1.2rem; color:#aaa; margin-bottom:30px;"></p>
        <button id="btn-return-lobby" class="neon-btn host-btn" style="width:220px;">Return to Lobby</button>
    `;
    document.body.appendChild(gameOverModal);
    document.getElementById('btn-return-lobby').addEventListener('click', () => {
        gameOverModal.style.display = 'none';
        broadcast({ type: 'RETURN_LOBBY' });
    });
}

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
    { id: 'item_50bmg', name: '.50 BMG', type: 'Item', text: 'Discard a card in front of another player OR pull all active placed bullets in front of you.' },
    { id: 'item_potato', name: 'Potato', type: 'Item', text: 'Place. After 3 turns, heal 5 HP.' },
    { id: 'item_benzene', name: 'Benzene', type: 'Reaction', text: 'Discard when taking damage to heal 1 HP.' },
    { id: 'item_armor', name: 'Armor Class', type: 'Item', text: 'Place. Negates damage of 2 or less. (2 uses).' },
    { id: 'rx_reflection', name: 'Reflection Sword', type: 'Reaction', text: 'Reflects incoming damage for 2 HP back at attacker & you take 0.' },
    { id: 'act_line', name: 'The Line', type: 'Action', text: 'Deal 1 damage to EVERY player.' },
    { id: 'act_stage', name: 'Break the Stage', type: 'Action', text: 'Deals 2 DMG to left and right players (4 DMG if 2 players).' },
    { id: 'act_67', name: '67', type: 'Action', text: 'Target HP becomes 6. Your HP becomes 7.' },
    { id: 'act_boat', name: 'Boat of Shame', type: 'Action', text: 'Target speaks in Park terms or loses 2 HP.' },
    { id: 'act_compass', name: 'The Lost Compass', type: 'Action', text: 'Shuffle all placed cards.' },
    { id: 'act_hcl', name: 'HCl', type: 'Action', text: 'Place in front of target. Neutralizes NaOH. Deals 3 DMG at end of turn.' },
    { id: 'act_naoh', name: 'NaOH', type: 'Action', text: 'Place in front of target. Neutralizes HCl. Deals 3 DMG at end of turn.' },
    { id: 'act_jeremiah', name: 'Jeremiah', type: 'Action', text: 'Revive a chosen dead player with 0 HP (Loyal to owner).' },
    { id: 'act_dumpster', name: 'Dumpster Dive', type: 'Action', text: 'Take a card from top 10 of discard pile.' },
    { id: 'act_domain_exp', name: 'Domain Expansion', type: 'Action', text: 'Passive hand: If held when you die, revive with 5 HP & draw 2.' },
    { id: 'act_range_exp', name: 'Range Expansion', type: 'Action', text: 'Passive hand: If held when you die, everyone else takes 2 DMG.' },
    { id: 'act_martyrdom', name: 'Martyrdom', type: 'Trap', text: 'Place in front of target. If they die, their killer dies as well.' },
    { id: 'act_heist', name: 'Ultimate Taank Table Heist', type: 'Action', text: 'Steal all cards in front of another player.' },
    { id: 'item_memosprite', name: 'Memosprite', type: 'Item', text: 'Summoned to board with 3 HP. Takes its own independent turns.' },
    { id: 'act_reality_check', name: 'Reality Check', type: 'Action', text: 'Deletes all DE, RE, Memosprites, and Monodramas everywhere.' },
    { id: 'act_gofish', name: 'Go Fish', type: 'Action', text: 'Type a card name. If another player has it, steal it.' },
    { id: 'act_dis_one', name: 'Card (Dis +1)', type: 'Action', text: 'Discard a card from someone\'s hand.' },
    { id: 'item_mace', name: 'Mace', type: 'Item', text: 'If you have more cards than target, deal 4 DMG & discard down.' },
    { id: 'chal_procrastinate', name: 'Procrastination', type: 'Challenge', text: 'Everyone else answers: Do annotations? (Yes/No). Wrong = 3 HP DMG.' },
    { id: 'chal_orchestra', name: 'Orchestra Private Lesson', type: 'Challenge', text: 'Everyone else answers: Practice scales? (Yes/No). Wrong = 3 HP DMG.' },
    { id: 'item_gen_luck', name: 'Generational Luck', type: 'Item', text: 'Place in front of you: Immune to Challenge cards.' },
    { id: 'act_johnny', name: 'Johnny', type: 'Action', text: 'Target takes 1 damage per turn for 4 turns.' },
    { id: 'act_mult', name: '2x MULT', type: 'Action', text: 'Target takes double damage for 1 turn.' },
    { id: 'act_icbm', name: 'ICBM', type: 'Action', text: 'Play ANYTIME. Deal 5 damage to target. Discard whole hand.' },
    { id: 'act_domain', name: 'Domain Expansion (Heal)', type: 'Action', text: 'Gain 3 HP.' },
    { id: 'rx_nuhuh', name: 'Nuh Uh', type: 'Reaction', text: 'Play anytime someone plays a card to negate its effect.' },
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
let gameEnded = false;

let isWaitingForTarget = false;
let pendingCardToPlay = null;
let targetTimer = null;
let targetSecondsLeft = 20;

let pendingReactionAction = null;
let reactionTimeout = null;

function sanitizeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

btnGotoHost.addEventListener('click', () => {
    if (!playerNameInput.value.trim()) return alert("Enter player name.");
    currentPlayerName = sanitizeHTML(playerNameInput.value.trim());
    viewInit.style.display = 'none';
    viewHost.style.display = 'block';
});

btnGotoJoin.addEventListener('click', () => {
    if (!playerNameInput.value.trim()) return alert("Enter player name.");
    currentPlayerName = sanitizeHTML(playerNameInput.value.trim());
    viewInit.style.display = 'none';
    viewJoin.style.display = 'block';
});

btnPlayBots.addEventListener('click', () => {
    if (!playerNameInput.value.trim()) return alert("Enter player name.");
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

btnsBack.forEach(btn => btn.addEventListener('click', () => {
    viewHost.style.display = 'none';
    viewJoin.style.display = 'none';
    viewInit.style.display = 'block';
}));

btnCreateRoom.addEventListener('click', () => {
    const room = sanitizeHTML(hostRoomCodeInput.value.trim().toUpperCase());
    if (!room) return alert("Enter room code.");
    currentRoomCode = `IDGAME-${room}`;
    btnCreateRoom.innerText = "Creating...";
    btnCreateRoom.disabled = true;

    peer = new Peer(currentRoomCode);
    peer.on('open', () => {
        isHost = true;
        players = [createPlayer(currentPlayerName)];
        viewHost.style.display = 'none';
        viewWaiting.style.display = 'block';
        lobbyTitle.innerText = `Room: ${room}`;
        btnStartGame.style.display = 'block';
        updateLobbyList();

        peer.on('connection', (conn) => {
            clientConnections.push(conn);
            conn.on('open', () => conn.on('data', (data) => handleIncomingData(data, conn)));
        });
    });
    peer.on('error', () => {
        alert("Room code taken.");
        btnCreateRoom.innerText = "Create Lobby";
        btnCreateRoom.disabled = false;
    });
});

btnJoinRoom.addEventListener('click', () => {
    const room = sanitizeHTML(joinRoomCodeInput.value.trim().toUpperCase());
    if (!room) return alert("Enter room code.");
    currentRoomCode = `IDGAME-${room}`;
    btnJoinRoom.innerText = "Connecting...";
    btnJoinRoom.disabled = true;

    peer = new Peer();
    peer.on('open', () => {
        isHost = false;
        hostConnection = peer.connect(currentRoomCode);
        hostConnection.on('open', () => {
            viewJoin.style.display = 'none';
            viewWaiting.style.display = 'block';
            lobbyTitle.innerText = `Room: ${room}`;
            lobbyWaitingMsg.style.display = 'block';
            hostConnection.send({ type: 'JOIN', name: currentPlayerName });
        });
        hostConnection.on('data', (data) => handleIncomingData(data));
        hostConnection.on('error', () => {
            alert("Connection failed.");
            btnJoinRoom.innerText = "Connect";
            btnJoinRoom.disabled = false;
        });
    });
});

btnStartGame.addEventListener('click', () => {
    if (!isHost) return;
    initializeGameHost();
    broadcast({ type: 'START_GAME' });
    launchGameUI();
});

function createPlayer(name, isMemosprite = false, ownerName = null) {
    return { 
        name: name, hp: isMemosprite ? 3 : 10, handSize: 0, activeCards: [], isSkipped: false, 
        cardsPlayedThisTurn: 0, delayedAttacks: [], delayedChemicals: [], 
        isRevivedJeremiah: false, ownerName: ownerName, isMemosprite: isMemosprite, extraTurnPending: false, hasMartyrdom: false,
        status: { armor: 0, doubleDmg: false, johnny: 0, potato: 0 }
    };
}

function updateLobbyList() {
    lobbyPlayersList.innerHTML = players.map(p => `<li>${p.name}</li>`).join('');
}

function launchGameUI() {
    lobbyScreen.style.display = "none";
    gameScreen.style.display = "flex";
    if (gameOverModal) gameOverModal.style.display = 'none';
    gameEnded = false;
}

function returnToLobby() {
    gameScreen.style.display = "none";
    lobbyScreen.style.display = "flex";
    viewWaiting.style.display = 'none';
    viewInit.style.display = 'block';
    if (gameOverModal) gameOverModal.style.display = 'none';
    isSinglePlayer = false;
    isHost = false;
    players = [];
    localHand = [];
    botTurnInProgress = false;
    gameEnded = false;
    addSystemLog("Returned to lobby. Start a new game!");
}

function broadcast(data) {
    if (isSinglePlayer) {
        handleIncomingData(data);
    } else if (isHost) {
        clientConnections.forEach(conn => conn.send(data));
        handleIncomingData(data); 
    } else if (hostConnection) {
        hostConnection.send(data);
    }
}

function initializeGameHost() {
    const addCards = (id, count) => { for(let i=0; i<count; i++) mainDeck.push(cardDatabase.find(c => c.id === id)); };
    
    mainDeck = [];
    addCards('item_gun', 3);
    addCards('item_bullet', 5);
    addCards('item_50bmg', 2);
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
    addCards('rx_reflection', 2);
    addCards('chal_procrastinate', 2);
    addCards('chal_orchestra', 2);
    addCards('item_gen_luck', 2);
    addCards('rx_nuhuh', 4);

    cardDatabase.forEach(c => { 
        if (!['item_gun','item_bullet','item_50bmg','item_benzene','act_hcl','act_naoh','act_jeremiah','act_dumpster','act_domain_exp','act_range_exp','act_martyrdom','act_heist','item_memosprite','act_reality_check','act_gofish','act_dis_one','item_mace','act_stage','rx_reflection','chal_procrastinate','chal_orchestra','item_gen_luck','rx_nuhuh'].includes(c.id)) {
            addCards(c.id, 1); 
        }
    });
    
    mainDeck = mainDeck.sort(() => Math.random() - 0.5); 
    discardPile = [];
    eventDeck = eventDatabase.sort(() => Math.random() - 0.5);
    botTurnInProgress = false;
    gameEnded = false;
    turnIndex = 0;

    players.forEach(p => {
        p.hp = 10;
        p.activeCards = [];
        p.delayedChemicals = [];
        p.isRevivedJeremiah = false;
        p.ownerName = null;
        p.extraTurnPending = false;
        p.hasMartyrdom = false;
        if (isSinglePlayer && p.name !== currentPlayerName) {
            botHands[p.name] = [mainDeck.pop(), mainDeck.pop()];
            p.handSize = 2;
        } else if (p.name === currentPlayerName) {
            localHand = [mainDeck.pop(), mainDeck.pop()];
            p.handSize = 2;
            renderLocalHand();
        } else {
            p.handSize = 2;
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
        activeEvent: activeEvent ? activeEvent.name : "None"
    });
}

function tryDomainExpansionRevive(target) {
    let handToCheck = (target.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[target.name] ? botHands[target.name] : []);
    let deIndex = handToCheck.findIndex(c => c.id === 'act_domain_exp');
    
    if (deIndex > -1) {
        let deCard = handToCheck.splice(deIndex, 1)[0];
        discardPile.push(deCard);
        target.hp = 5;
        if (target.name === currentPlayerName) {
            target.handSize = localHand.length;
            renderLocalHand();
        } else {
            target.handSize--;
        }
        addSystemLog(`🌀 Domain Expansion triggered in hand! ${target.name} avoided elimination, revived with 5 HP, and draws 2 cards!`);
        drawCardForHostPlayer(target.name, 2);
        return true;
    }
    return false;
}

function checkEliminations(attacker = null) {
    if (gameEnded) return;

    players.forEach(p => {
        if (p.hp <= 0 && !p.isRevivedJeremiah) {
            if (tryDomainExpansionRevive(p)) return;

            let handToCheck = (p.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[p.name] ? botHands[p.name] : []);
            let reIndex = handToCheck.findIndex(c => c.id === 'act_range_exp');

            if (reIndex > -1) {
                let reCard = handToCheck.splice(reIndex, 1)[0];
                discardPile.push(reCard);
                if (p.name === currentPlayerName) {
                    p.handSize = localHand.length;
                    renderLocalHand();
                } else {
                    p.handSize--;
                }
                addSystemLog(`💥 Range Expansion triggered from ${p.name}'s hand upon death! Dealing 2 DMG to all others!`);
                players.forEach(other => { if (other.name !== p.name && other.hp > 0) dealDamage(other, 2, null); });
            }

            p.hp = 0;
            addSystemLog(`☠️ ${p.name} has been eliminated from the mission!`);

            if (p.hasMartyrdom && attacker && attacker.name !== p.name) {
                addSystemLog(`⚡ Martyrdom triggered! ${attacker.name} also takes lethal damage from ${p.name}!`);
                dealDamage(attacker, 10, null);
            }

            if (p.name === currentPlayerName && !gameEnded) {
                gameEnded = true;
                syncState();
                broadcast({ type: 'SHOW_LOSE_SCREEN', targetName: currentPlayerName });
                return;
            }
        }
    });

    if (gameEnded) return;

    const activePlayers = players.filter(x => (x.hp > 0 || x.isRevivedJeremiah) && !x.isMemosprite);
    if (activePlayers.length === 1) {
        gameEnded = true;
        let winner = activePlayers[0];
        syncState();
        addSystemLog(`🏆 MISSION ACCOMPLISHED! ${winner.name} wins the game!`);
        broadcast({ type: 'SHOW_WIN_SCREEN', winnerName: winner.name });
    }
}

function dealDamage(target, amount, source) {
    if (!target || (target.hp <= 0 && !target.isRevivedJeremiah)) return;

    if (target.isRevivedJeremiah && source && source.name === target.ownerName) {
        addSystemLog(`🛡️ Jeremiah is loyal to ${target.ownerName} and refuses to take damage from them!`);
        return;
    }

    let finalDmg = amount;

    let targetHand = (target.name === currentPlayerName) ? localHand : (isSinglePlayer && botHands[target.name] ? botHands[target.name] : []);
    let reflectionIdx = targetHand.findIndex(c => c.id === 'rx_reflection');
    if (reflectionIdx > -1) {
        targetHand.splice(reflectionIdx, 1);
        if (target.name === currentPlayerName) renderLocalHand();
        else target.handSize--;
        addSystemLog(`🛡️ ${target.name} used Reflection Sword! Reflected 2 damage back at ${source ? source.name : 'attacker'} and took 0!`);
        if (source) {
            dealDamage(source, 2, null);
        }
        return;
    }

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

    if (target.hp <= 0 && !target.isRevivedJeremiah && !target.isMemosprite) {
        if (tryDomainExpansionRevive(target)) {
            syncState();
            return;
        }
    }

    checkEliminations(source);
}

// Helper to check if someone can/will play Nuh Uh before executing a card effect
function resolveCardWithReactions(p, cardId, cardName, targetName, extraParam, onComplete) {
    const cardData = cardDatabase.find(c => c.id === cardId);
    const hasBreach = p.activeCards.includes('rx_breach');

    if (cardId === 'rx_nuhuh') {
        addSystemLog(`${p.name} played Nuh Uh, but there was nothing to negate!`);
        discardPile.push(cardData);
        if (onComplete) onComplete();
        return;
    }

    if (!hasBreach) {
        // 1. Check if a bot holds Nuh Uh and wants to negate the player's card
        if (isSinglePlayer && p.name === currentPlayerName) {
            for (let bot of players) {
                if (bot.name.startsWith("Bot") && (bot.hp > 0 || bot.isRevivedJeremiah)) {
                    let bHand = botHands[bot.name] || [];
                    let nuhIdx = bHand.findIndex(c => c.id === 'rx_nuhuh');
                    if (nuhIdx > -1 && Math.random() < 0.65) {
                        let nuhCard = bHand.splice(nuhIdx, 1)[0];
                        bot.handSize--;
                        discardPile.push(nuhCard);
                        if (cardData) discardPile.push(cardData);
                        addSystemLog(`🚫 ${bot.name} played "Nuh Uh!" and negated ${p.name}'s ${cardName}!`);
                        syncState();
                        if (onComplete) onComplete();
                        return;
                    }
                }
            }
        }

        // 2. Check if local player holds Nuh Uh when another player/bot plays a card
        if (p.name !== currentPlayerName) {
            let myNuhIdx = localHand.findIndex(c => c.id === 'rx_nuhuh');
            if (myNuhIdx > -1) {
                reactionModal.style.display = 'flex';
                document.getElementById('reaction-desc').innerText = `${p.name} is playing "${cardName}". Negate it with Nuh Uh? (5s)`;

                let resolved = false;
                const finishReaction = (negated) => {
                    if (resolved) return;
                    resolved = true;
                    clearTimeout(reactionTimeout);
                    reactionModal.style.display = 'none';

                    if (negated) {
                        let idx = localHand.findIndex(c => c.id === 'rx_nuhuh');
                        if (idx > -1) {
                            let nuhCard = localHand.splice(idx, 1)[0];
                            const me = players.find(x => x.name === currentPlayerName);
                            if (me) me.handSize = localHand.length;
                            renderLocalHand();
                            discardPile.push(nuhCard);
                        }
                        if (cardData) discardPile.push(cardData);
                        addSystemLog(`🚫 ${currentPlayerName} played "Nuh Uh!" and completely negated ${p.name}'s ${cardName}!`);
                        syncState();
                        if (onComplete) onComplete();
                    } else {
                        processCardEffect(p, cardId, targetName, extraParam);
                        syncState();
                        if (onComplete) onComplete();
                    }
                };

                document.getElementById('btn-use-nuhuh').onclick = () => finishReaction(true);
                document.getElementById('btn-skip-nuhuh').onclick = () => finishReaction(false);
                reactionTimeout = setTimeout(() => finishReaction(false), 5000);
                return;
            }
        }
    } else {
        addSystemLog(`⚡ Breach active: ${p.name}'s ${cardName} cannot be negated by Nuh Uh!`);
    }

    processCardEffect(p, cardId, targetName, extraParam);
    syncState();
    if (onComplete) onComplete();
}

function processCardEffect(p, cardId, targetName, extraParam = null) {
    const target = targetName ? players.find(x => x.name === targetName) : (players.find(x => x.name !== p.name && x.hp > 0) || p);
    const cardData = cardDatabase.find(c => c.id === cardId);
    if (cardData && !['act_dumpster','act_gofish','act_dis_one','item_gun','rx_reflection','item_50bmg','chal_procrastinate','chal_orchestra','item_memosprite','act_jeremiah','rx_nuhuh'].includes(cardId)) discardPile.push(cardData);

    if (['Item', 'Curse', 'Trap'].includes(cardData?.type) && cardId !== 'rx_breach' && cardId !== 'item_memosprite' && cardId !== 'item_mace' && cardId !== 'item_gun' && cardId !== 'rx_reflection' && cardId !== 'item_50bmg' && cardId !== 'act_martyrdom' && cardId !== 'item_gen_luck' && cardId !== 'act_hcl' && cardId !== 'act_naoh') {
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
        case 'item_50bmg':
            let choice = extraParam || prompt("Choose .50 BMG effect: type '1' to discard a card in front of another player, or '2' to pull all active placed bullets in front of you:");
            if (choice === '1' || choice?.toLowerCase().includes('discard')) {
                if (target && (target.activeCards.length > 0 || target.isMemosprite)) {
                    if (target.isMemosprite) {
                        players = players.filter(pl => pl !== target);
                        addSystemLog(`💥 .50 BMG: ${p.name} destroyed ${target.name}!`);
                    } else {
                        let removedCardId = target.activeCards.pop();
                        discardPile.push(cardDatabase.find(c => c.id === removedCardId));
                        addSystemLog(`💥 .50 BMG: ${p.name} destroyed a card in front of ${target.name}!`);
                    }
                } else {
                    addSystemLog(`${p.name} played .50 BMG to discard a card, but target had none!`);
                }
            } else {
                let pulledCount = 0;
                players.forEach(pl => {
                    let bullets = pl.activeCards.filter(c => c === 'item_bullet');
                    pl.activeCards = pl.activeCards.filter(c => c !== 'item_bullet');
                    pulledCount += bullets.length;
                    for(let i=0; i<bullets.length; i++) p.activeCards.push('item_bullet');
                });
                addSystemLog(`🎯 .50 BMG: ${p.name} pulled ${pulledCount} active placed bullets in front of them!`);
            }
            break;
        case 'chal_procrastinate':
        case 'chal_orchestra':
            discardPile.push(cardData);
            addSystemLog(`📣 ${p.name} triggered Challenge: ${cardData.name}! Everyone else must answer!`);
            players.forEach(other => {
                if (other.name === p.name || other.isMemosprite || (other.hp <= 0 && !other.isRevivedJeremiah)) return;

                if (other.activeCards.includes('item_gen_luck')) {
                    addSystemLog(`🍀 Generational Luck: ${other.name} is immune to Challenge cards!`);
                    return;
                }

                let ans = 'no';
                if (other.name.startsWith("Bot")) {
                    ans = Math.random() < 0.5 ? 'yes' : 'no';
                    addSystemLog(`🤖 ${other.name} answered "${ans}" to ${cardData.name}.`);
                } else {
                    ans = prompt(`${other.name}, Challenge (${cardData.name}): Answer 'yes' or 'no':`)?.toLowerCase();
                }

                if (ans !== 'yes') {
                    addSystemLog(`❌ ${other.name} failed the Challenge (${cardData.name}) and takes 3 HP damage!`);
                    dealDamage(other, 3, p);
                } else {
                    addSystemLog(`✅ ${other.name} passed the Challenge (${cardData.name})!`);
                }
            });
            break;
        case 'item_gen_luck':
            p.activeCards.push('item_gen_luck');
            addSystemLog(`🍀 ${p.name} placed Generational Luck in front of them! Immune to Challenges.`);
            break;
        case 'rx_reflection':
            addSystemLog(`${p.name} readied a Reflection Sword in hand.`);
            break;
        case 'act_stage':
            let pIndex = players.findIndex(x => x.name === p.name);
            let alivePlayers = players.filter(x => (x.hp > 0 || x.isRevivedJeremiah) && !x.isMemosprite);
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
                let naohIndex = target.delayedChemicals.findIndex(ch => ch.name === 'NaOH');
                if (naohIndex > -1) {
                    target.delayedChemicals.splice(naohIndex, 1);
                    discardPile.push(cardDatabase.find(c => c.id === 'act_naoh'));
                    addSystemLog(`🧪 Neutralization! HCl met NaOH in front of ${target.name}. Both chemicals neutralized and discarded!`);
                } else {
                    target.delayedChemicals.push({ name: 'HCl', dmg: 3, source: p.name });
                    addSystemLog(`${p.name} placed HCl in front of ${target.name}. Triggers at end of their turn!`);
                }
            }
            break;
        case 'act_naoh': 
            if(target) {
                let hclIndex = target.delayedChemicals.findIndex(ch => ch.name === 'HCl');
                if (hclIndex > -1) {
                    target.delayedChemicals.splice(hclIndex, 1);
                    discardPile.push(cardDatabase.find(c => c.id === 'act_hcl'));
                    addSystemLog(`🧪 Neutralization! NaOH met HCl in front of ${target.name}. Both chemicals neutralized and discarded!`);
                } else {
                    target.delayedChemicals.push({ name: 'NaOH', dmg: 3, source: p.name });
                    addSystemLog(`${p.name} placed NaOH in front of ${target.name}. Triggers at end of their turn!`);
                }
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
            let deadPlayers = players.filter(x => x.hp <= 0 && !x.isRevivedJeremiah && !x.isMemosprite);
            let deadTargetName = extraParam;
            if (!deadTargetName && deadPlayers.length > 0) {
                deadTargetName = prompt(`Pick a dead player to revive (${deadPlayers.map(d=>d.name).join(', ')}):`);
            }
            let deadTarget = deadPlayers.find(x => x.name.toLowerCase() === deadTargetName?.toLowerCase());
            if (deadTarget) {
                deadTarget.hp = 0; 
                deadTarget.isRevivedJeremiah = true;
                deadTarget.ownerName = p.name; 
                discardPile.push(cardData);
                addSystemLog(`✨ Jeremiah played by ${p.name}! ${deadTarget.name} revived with 0 HP (Loyal to ${p.name}, draws 2)!`);
                drawCardForHostPlayer(deadTarget.name, 2);
            } else {
                discardPile.push(cardData);
                addSystemLog(`${p.name} played Jeremiah, but no valid dead player was chosen. Wasted.`);
            }
            break;
        case 'act_martyrdom':
            if (target) {
                target.hasMartyrdom = true;
                target.activeCards.push('act_martyrdom');
                addSystemLog(`⚠️ ${p.name} placed Martyrdom in front of ${target.name}! If they die, their killer dies too.`);
            }
            break;
        case 'act_heist':
            if (target && (target.activeCards.length > 0 || target.isMemosprite)) {
                if (target.isMemosprite) {
                    target.ownerName = p.name;
                    addSystemLog(`🦹 Taank Table Heist! ${p.name} stole Memosprite from its previous owner!`);
                } else {
                    let stolen = target.activeCards;
                    target.activeCards = [];
                    p.activeCards = p.activeCards.concat(stolen);
                    addSystemLog(`🦹 Taank Table Heist! ${p.name} stole all active cards from ${target.name}!`);
                }
            } else {
                addSystemLog(`${p.name} attempted a heist, but ${target.name} had no active cards or Memosprite!`);
            }
            break;
        case 'item_memosprite':
            let memospriteName = `${p.name}'s Memosprite`;
            let newMemo = createPlayer(memospriteName, true, p.name);
            players.push(newMemo);
            addSystemLog(`🤖 Memosprite summoned with 3 HP for ${p.name}! It takes its own turns.`);
            break;
        case 'act_reality_check':
            addSystemLog(`🛑 REALITY CHECK! All Domain Expansions, Range Expansions, Memosprites, and Monodramas wiped!`);
            players = players.filter(pl => !pl.isMemosprite);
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
            if (target && target.name !== p.name && !target.isMemosprite) {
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
            if (target && target.name !== p.name && !target.isMemosprite) {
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
    if (botTurnInProgress || gameEnded) return;
    if (bot.hp <= 0 && !bot.isRevivedJeremiah) {
        advanceTurn();
        return;
    }

    botTurnInProgress = true;
    if (bot.isMemosprite) {
        addSystemLog(`${bot.name} takes its turn...`);
        setTimeout(() => {
            if (gameEnded) return;
            let validTargets = players.filter(x => x.name !== bot.name && (x.hp > 0 || x.isRevivedJeremiah));
            let randomTarget = validTargets.length > 0 ? validTargets[Math.floor(Math.random() * validTargets.length)] : bot;
            dealDamage(randomTarget, 1, bot);
            botTurnInProgress = false;
            if (!gameEnded) advanceTurn();
        }, 3000);
        return;
    }

    addSystemLog(`${bot.name} (AI) is thinking...`);

    // Slower AI draw & think phase (3.5 seconds)
    setTimeout(() => {
        if (!isHost || gameEnded) {
            botTurnInProgress = false;
            return;
        }

        drawCardForHostPlayer(bot.name, 1);
        
        // Slower AI play decision phase (3.5 seconds)
        setTimeout(() => {
            if (gameEnded) {
                botTurnInProgress = false;
                return;
            }
            let hand = botHands[bot.name];
            // Filter out Nuh Uh so bots keep it for reactions rather than wasting it on their turn
            let playableIndices = hand.map((c, idx) => c.id !== 'rx_nuhuh' ? idx : -1).filter(idx => idx !== -1);

            if (hand && playableIndices.length > 0) {
                let cardIdx = playableIndices[Math.floor(Math.random() * playableIndices.length)];
                let card = hand.splice(cardIdx, 1)[0];
                bot.handSize--;

                let validTargets = players.filter(x => x.name !== bot.name && (x.hp > 0 || x.isRevivedJeremiah));
                let randomTarget = validTargets.length > 0 ? validTargets[Math.floor(Math.random() * validTargets.length)] : bot;

                addSystemLog(`${bot.name} plays ${card.name}!`);
                document.getElementById('top-discard-card').innerHTML = `<h4>${card.name}</h4>`;

                resolveCardWithReactions(bot, card.id, card.name, randomTarget.name, null, () => {
                    botTurnInProgress = false;
                    if (!gameEnded) advanceTurn();
                });
            } else {
                addSystemLog(`${bot.name} passes.`);
                syncState();
                botTurnInProgress = false;
                if (!gameEnded) advanceTurn();
            }
        }, 3500);
    }, 3500);
}

function handleIncomingData(data, senderConn) {
    if (data.type === 'JOIN' && isHost) {
        players.push(createPlayer(data.name));
        broadcast({ type: 'LOBBY_UPDATE', players: players });
    }
    if (data.type === 'LOBBY_UPDATE') {
        players = data.players;
        updateLobbyList();
    }
    if (data.type === 'START_GAME' && !isHost) {
        launchGameUI();
    }
    if (data.type === 'RETURN_LOBBY') {
        returnToLobby();
    }
    
    if (data.type === 'SHOW_WIN_SCREEN') {
        gameEnded = true;
        document.getElementById('game-over-title').innerText = "YOU WIN!";
        document.getElementById('game-over-title').style.color = "var(--neon-green)";
        document.getElementById('game-over-subtitle').innerText = `${data.winnerName} conquered the table.`;
        gameOverModal.style.display = 'flex';
    }

    if (data.type === 'SHOW_LOSE_SCREEN') {
        if (!data.targetName || data.targetName === currentPlayerName) {
            gameEnded = true;
            document.getElementById('game-over-title').innerText = "YOU LOSE";
            document.getElementById('game-over-title').style.color = "var(--neon-pink)";
            document.getElementById('game-over-subtitle').innerText = "Your mission has ended in failure.";
            gameOverModal.style.display = 'flex';
        }
    }

    if (data.type === 'SYNC_STATE') {
        players = data.players;
        document.getElementById('deck-count').innerText = data.deckCount;
        if(document.getElementById('active-event-display')) document.getElementById('active-event-display').innerText = data.activeEvent;
        
        updateOpponentsGrid();
        updateLocalStats();
        
        if (gameEnded) return;

        const currentTurnPlayer = players[turnIndex];
        if (currentTurnPlayer && currentTurnPlayer.hp <= 0 && !currentTurnPlayer.isRevivedJeremiah && !currentTurnPlayer.isMemosprite) {
            if (isHost) advanceTurn();
            return;
        }

        if (currentTurnPlayer && currentTurnPlayer.name === currentPlayerName && !isMyTurn) {
            startMyTurn();
        } else if (currentTurnPlayer && currentTurnPlayer.name !== currentPlayerName) {
            isMyTurn = false;
            if (isHost && (currentTurnPlayer.name.startsWith("Bot") || currentTurnPlayer.isMemosprite) && !botTurnInProgress) {
                runBotTurn(currentTurnPlayer);
            }
        }
    }

    if (data.type === 'DRAW_REQUEST' && isHost) {
        drawCardForHostPlayer(data.name, 1);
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
        if (data.cardId !== 'act_icbm' && data.cardId !== 'rx_nuhuh' && currentTurnPlayer.name !== p.name) return;

        p.handSize--;
        addSystemLog(`${data.name} played ${data.cardName}`);
        document.getElementById('top-discard-card').innerHTML = `<h4>${data.cardName}</h4>`;

        resolveCardWithReactions(p, data.cardId, data.cardName, data.target, data.extraParam, () => {
            if (!gameEnded && data.cardId !== 'act_icbm' && data.cardId !== 'rx_nuhuh' && currentTurnPlayer.name === p.name) {
                if (p.extraTurnPending) {
                    p.extraTurnPending = false;
                    addSystemLog(`${p.name} takes their extra turn!`);
                    if (p.name === currentPlayerName) {
                        startMyTurn();
                    } else if (isHost && p.name.startsWith("Bot")) {
                        runBotTurn(p);
                    }
                } else {
                    advanceTurn();
                }
            }
        });
    }

    if (data.type === 'DISCARD_CARD' && isHost) {
        const p = players.find(x => x.name === data.name);
        if (p && (p.hp > 0 || p.isRevivedJeremiah)) {
            p.handSize--;
            syncState();
            advanceTurn();
        }
    }

    if (data.type === 'PASS_TURN' && isHost) {
        const p = players.find(x => x.name === data.name);
        if (p && players[turnIndex].name === p.name) {
            addSystemLog(`${p.name} passed their turn.`);
            advanceTurn();
        }
    }

    if (data.type === 'END_TURN' && isHost) advanceTurn();

    if (data.type === 'TRIGGER_SHAKE') triggerShake(data.targetName);
    if (data.type === 'SYSTEM_LOG') addSystemLog(data.msg);
    if (data.type === 'CHAT') {
        const cleanName = sanitizeHTML(data.name);
        const cleanMsg = sanitizeHTML(data.message);
        chatHistory.innerHTML += `<p><span class="chat-time">[${data.time}]</span> <strong>${cleanName}:</strong> ${cleanMsg}</p>`;
        chatHistory.scrollTop = chatHistory.scrollHeight;
        if (isHost && senderConn) clientConnections.forEach(c => { if (c !== senderConn) c.send(data); });
    }
}

function startMyTurn() {
    if (gameEnded) return;
    isMyTurn = true;
    addSystemLog("Your turn!");
    const me = players.find(p => p.name === currentPlayerName);
    if (!me || (me.hp <= 0 && !me.isRevivedJeremiah)) return;
    if (me.isSkipped) { broadcast({ type: 'END_TURN' }); return; }
    broadcast({ type: 'DRAW_REQUEST', name: currentPlayerName });
}

function advanceTurn() {
    if (!isHost || gameEnded) return;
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

    if (gameEnded) return;

    let attempts = 0;
    do {
        let currentP = players[turnIndex];
        let jeremiahRevived = players.find(x => x.isRevivedJeremiah && x.ownerName === currentP.name && (x.hp > 0 || x.hp === 0));
        
        if (jeremiahRevived && turnIndex !== players.indexOf(jeremiahRevived) && attempts === 0) {
            turnIndex = players.indexOf(jeremiahRevived);
            break;
        }

        turnIndex++;
        if (turnIndex >= players.length) turnIndex = 0;
        attempts++;
    } while (players[turnIndex].hp <= 0 && !players[turnIndex].isRevivedJeremiah && !players[turnIndex].isMemosprite && attempts < players.length);

    syncState();
}

btnPlay.addEventListener('click', () => {
    if (selectedCardIndex === null || gameEnded) return;
    const card = localHand[selectedCardIndex];
    const me = players.find(p => p.name === currentPlayerName);
    if (!me || (me.hp <= 0 && !me.isRevivedJeremiah)) return;

    if (card.id === 'rx_nuhuh') {
        return alert("Nuh Uh is a reaction card! Wait until an opponent plays a card to use it.");
    }

    if (card.id !== 'act_icbm' && !isMyTurn) return alert("Not your turn!");

    const needsTarget = ['item_gun', 'item_50bmg', 'act_hcl', 'act_naoh', 'act_icbm', 'act_67', 'act_boat', 'act_johnny', 'act_mult', 'act_heist', 'act_dis_one', 'item_mace', 'act_martyrdom'].includes(card.id);

    if (needsTarget) {
        isWaitingForTarget = true;
        pendingCardToPlay = card;
        targetSecondsLeft = 20;
        targetPromptBanner.innerText = `Pick a player (${targetSecondsLeft}s)`;
        targetPromptBanner.style.display = 'block';

        document.querySelectorAll('.opponent-zone').forEach(el => {
            el.style.border = '2px solid yellow';
            el.style.boxShadow = '0 0 15px yellow';
            el.style.cursor = 'pointer';
        });
        const localZone = document.getElementById('local-player-zone');
        if (localZone) {
            localZone.style.border = '2px solid yellow';
            localZone.style.boxShadow = '0 0 15px yellow';
            localZone.style.cursor = 'pointer';
        }

        targetTimer = setInterval(() => {
            targetSecondsLeft--;
            targetPromptBanner.innerText = `Pick a player (${targetSecondsLeft}s)`;
            if (targetSecondsLeft <= 0) {
                clearInterval(targetTimer);
                finishTargetSelection(null);
            }
        }, 1000);
        return;
    }

    let extraParam = null;
    if (card.id === 'act_gofish') {
        extraParam = prompt("Type the exact card name you want to fish for:");
        if (!extraParam) return;
    } else if (card.id === 'act_jeremiah') {
        let deads = players.filter(x => x.hp <= 0 && !x.isRevivedJeremiah && !x.isMemosprite);
        if (deads.length === 0) {
            alert("There are no dead players to revive!");
            return;
        }
        extraParam = prompt(`Pick a dead player to revive (${deads.map(d=>d.name).join(', ')}):`);
        if (!extraParam) return;
    }

    executePlayCard(card, null, extraParam);
});

function finishTargetSelection(chosenTargetName) {
    if (!isWaitingForTarget) return;
    clearInterval(targetTimer);
    isWaitingForTarget = false;
    targetPromptBanner.style.display = 'none';

    document.querySelectorAll('.opponent-zone').forEach(el => {
        el.style.border = '';
        el.style.boxShadow = '';
        el.style.cursor = '';
    });
    const localZone = document.getElementById('local-player-zone');
    if (localZone) {
        localZone.style.border = '';
        localZone.style.boxShadow = '';
        localZone.style.cursor = '';
    }

    let targetName = chosenTargetName;
    if (!targetName) {
        let allEligible = players.filter(x => x.hp > 0 || x.isRevivedJeremiah);
        let randTarget = allEligible[Math.floor(Math.random() * allEligible.length)];
        targetName = randTarget ? randTarget.name : currentPlayerName;
        addSystemLog(`⏰ Time expired! Randomly targeted ${targetName}.`);
    }

    let card = pendingCardToPlay;
    pendingCardToPlay = null;
    
    let extraParam = null;
    if (card.id === 'item_50bmg') {
        extraParam = prompt("Choose .50 BMG effect: type '1' to discard card in front of target, or '2' to pull all active bullets to you:");
    }

    executePlayCard(card, targetName, extraParam);
}

function executePlayCard(card, targetName, extraParam) {
    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    broadcast({ type: 'PLAY_CARD', name: currentPlayerName, cardId: card.id, cardName: card.name, cardType: card.type, target: targetName, extraParam: extraParam });
}

btnDiscard.addEventListener('click', () => {
    if (selectedCardIndex === null || !isMyTurn || gameEnded) return;
    localHand.splice(selectedCardIndex, 1);
    selectedCardIndex = null;
    renderLocalHand();
    broadcast({ type: 'DISCARD_CARD', name: currentPlayerName });
});

if (btnPass) {
    btnPass.addEventListener('click', () => {
        if (!isMyTurn || gameEnded) return alert("Not your turn!");
        isMyTurn = false;
        selectedCardIndex = null;
        broadcast({ type: 'PASS_TURN', name: currentPlayerName });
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
        article.id = `zone-${p.name.replace(/\s+/g, '-')}`;
        
        article.addEventListener('click', () => {
            if (isWaitingForTarget) {
                finishTargetSelection(p.name);
            }
        });

        const hpDisplay = p.isMemosprite ? `${p.hp} HP (Memosprite)` : (p.isRevivedJeremiah ? '0 HP (Loyal)' : (p.hp <= 0 ? 'ELIMINATED' : `${p.hp} HP`));
        article.innerHTML = `<h3>${p.name}</h3><p class="health-badge">${hpDisplay}</p><p>Cards: ${p.handSize}</p><div>${cardsHTML} ${chemHTML}</div>`;
        opponentsGrid.appendChild(article);
    });

    const localZone = document.getElementById('local-player-zone');
    if (localZone) {
        localZone.onclick = () => {
            if (isWaitingForTarget) {
                finishTargetSelection(currentPlayerName);
            }
        };
        if (turnP && turnP.name === currentPlayerName) localZone.classList.add('active-turn');
        else localZone.classList.remove('active-turn');
    }
}

function updateLocalStats() {
    const me = players.find(p => p.name === currentPlayerName);
    if (!me) return;
    document.getElementById('my-hp').innerText = me.isRevivedJeremiah ? '0 HP (Loyal)' : (me.hp <= 0 ? 'ELIMINATED' : me.hp);
    
    let boardHTML = me.activeCards.map(c => `<span class="mini-card">${cardDatabase.find(x => x.id === c)?.name || c}</span>`).join(' ');
    let chemHTML = me.delayedChemicals.map(ch => `<span class="mini-card" style="color:#d60047; font-weight:bold;">${ch.name} (3)</span>`).join(' ') || '';
    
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
    logMessages.innerHTML += `<li><em>[${time}] System: ${text}</em></li>`;
    logMessages.scrollTop = logMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput.value.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    broadcast({ type: 'CHAT', name: currentPlayerName, message: chatInput.value.trim(), time: time });
    chatInput.value = "";
});
