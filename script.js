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

const cardDatabase = [
    { id: 'item_gun', name: 'Gun', type: 'Item', text: 'Place. Once per turn, shoot a Bullet for 4 DMG.' },
    { id: 'item_bullet', name: 'Bullet', type: 'Item', text: 'Take another turn. Can be shot with a Gun for 4 DMG.' },
    { id: 'item_potato', name: 'Potato', type: 'Item', text: 'Place. After 3 turns, heal 5 HP.' },
    { id: 'item_benzene', name: 'Benzene', type: 'Reaction', text: 'Discard when taking damage to heal 1 HP.' },
    { id: 'item_armor', name: 'Armor Class', type: 'Item', text: 'Place. Negates damage of 2 or less. (2 uses)' },
    { id: 'act_line', name: 'The Line', type: 'Action', text: 'Deal 1 damage to EVERY player.' },
    { id: 'act_67', name: '67', type: 'Action', text: 'Target HP becomes 6. Your HP becomes 7.' },
    { id: 'act_boat', name: 'Boat of Shame', type: 'Action', text: 'Target speaks in Park terms or loses 2 HP.' },
    { id: 'act_compass', name: 'The Lost Compass', type: 'Action', text: 'Shuffle all placed cards.' },
    { id: 'act_hcl', name: 'HCl', type: 'Action', text: 'Place in front of target. Deal 3 DMG at end of their turn.' },
    { id: 'act_naoh', name: 'NaOH', type: 'Action', text: 'Place in front of target. Deal 3 DMG at end of their turn.' },
    { id: 'act_johnny', name: 'Johnny', type: 'Action', text: 'Target takes 1 damage per turn for 4 turns.' },
    { id: 'act_mult', name: '2x MULT', type: 'Action', text: 'Target takes double damage for 1 turn.' },
    { id: 'act_icbm', name: 'ICBM', type: 'Action', text: 'Play ANYTIME. Deal 5 damage to target. Discard whole hand.' },
    { id: 'act_domain', name: 'Domain Expansion', type: 'Action', text: 'Gain 3 HP.' },
    { id: 'chal_procrastinate', name: 'Procrastination', type: 'Challenge', text: 'Do annotations? If No: Take 3 damage.' },
    { id: 'rx_nuhuh', name: 'Nuh Uh', type: 'Reaction', text: 'Negate any card effect.' },
    { id: 'rx_freespeech', name: 'Free Speech', type: 'Reaction', text: 'Exempt from rehab/shame.' },
    { id: 'rx_breach', name: 'Breach', type: 'Item', text: 'Attacks pierce Armor & cannot be negated.' },
    { id: 'rx_eval', name: 'Evaluate The Extent', type: 'Action', text: 'Discard current active Event.' },
    { id: 'trap_heal', name: 'Trap: False Hope', type: 'Trap', text: 'If someone heals, lose 3 HP.' },
    { id: 'trap_draw', name: 'Trap: Overstock', type: 'Trap', text: 'If someone draws, lose 3 HP.' },
    { id: 'curse_berserk', name: 'Curse: Berserker', type: 'Curse', text: 'Double damage dealt and taken.' },
    { id: 'curse_blind', name: 'Curse: Blindness', type: 'Curse', text: 'Draw 2, Play 2, cards hidden.' },
    { id: 'curse_sloth', name: 'Curse: Sloth', type: 'Curse', text: 'Attacks take 1 turn to hit.' }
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

// Host-authoritative room and game protocol. Guests only receive their own hand.
const VERSION = 1;
const MAX_PLAYERS = 6;
const $ = id => document.getElementById(id);
const networkStatus = $('network-status');
const targetSelect = $('target-select');
const btnPass = $('btn-pass');
const supported = new Set(['item_gun','item_bullet','item_potato','item_armor','act_line','act_67','act_hcl','act_naoh','act_johnny','act_mult','act_icbm','act_domain','rx_breach','curse_berserk','curse_sloth']);
const cardById = Object.fromEntries(cardDatabase.map(c => [c.id,c]));
const counts = {item_gun:3,item_bullet:5,act_hcl:3,act_naoh:3};
let peer, hostConnection, isHost = false, myId = '', myName = '', roomCode = '';
let connections = new Map(), roster = [], game = null, snapshot = null;
let selected = null, pending = false, connectionTimer, botTimer, serial = 0, failed = false;
function say(s) { networkStatus.textContent = s; }
function showView(view) { [viewInit,viewHost,viewJoin,viewWaiting].forEach(v=>v.style.display=v===view?'block':'none'); }
function nameInput() { const n=playerNameInput.value.trim().slice(0,15); if(!n){say('Enter a player name.');return false;} myName=n; return true; }
function roomInput(el) { const r=el.value.trim().toUpperCase(); if(!/^[A-Z0-9-]{1,10}$/.test(r)){say('Use 1–10 letters, numbers or hyphens for the room code.');return null;} return r; }
function send(conn,msg) { if(conn?.open) { try {conn.send(msg);} catch(e) {console.warn(e);} } }
function multicast(msg) { for(const c of connections.values()) send(c,msg); }
function fail(message) {
    if(failed)return; failed=true; clearTimeout(connectionTimer); clearTimeout(botTimer);
    say(message); pending=false;
    if(peer && !peer.destroyed) peer.destroy();
    if(gameScreen.style.display==='flex') { $('turn-status').textContent=message+' — leave to try again.'; btnPlay.disabled=btnDiscard.disabled=btnPass.disabled=true; }
    else { btnCreateRoom.disabled=btnJoinRoom.disabled=false; btnCreateRoom.textContent='Create Lobby'; btnJoinRoom.textContent='Connect'; showView(viewInit); }
}
function beginNetwork(host, r) {
    if(typeof Peer!=='function'){say('PeerJS did not load. Check your internet or content blocker.');return;}
    failed=false; game=null; snapshot=null; roster=[]; connections=new Map(); hostConnection=null; isHost=host; roomCode=r;
    const button=host?btnCreateRoom:btnJoinRoom; button.disabled=true; button.textContent=host?'Creating…':'Connecting…'; say('Connecting to PeerJS…');
    try { peer=host?new Peer('IDGAME-V1-'+r):new Peer(); } catch(e){fail('Cannot initialize connection.');return;}
    connectionTimer=setTimeout(()=>fail('Connection timed out. Try a new room or network.'),20000);
    peer.on('error', e=>{ if(failed)return; if(game && isHost && e.type!=='unavailable-id') { addLog('Signaling warning: '+e.type); return; } fail(e.type==='unavailable-id'?'Room code is taken. Try another.':e.type==='peer-unavailable'?'Room not found. Check the code and keep the host open.':'Connection error: '+(e.type||'unknown')); });
    peer.on('disconnected',()=>{ if(failed || peer.destroyed)return; say('Signaling disconnected; trying to reconnect.'); try{peer.reconnect();}catch(e){} });
    if(host) peer.on('connection',registerGuest);
    peer.on('open',id=>{
        if(failed)return;
        myId=id;
        if(host){clearTimeout(connectionTimer); roster=[{id,name:myName,bot:false}]; showView(viewWaiting); lobbyTitle.textContent='Room: '+r; btnStartGame.style.display='block'; lobbyWaitingMsg.style.display='block'; lobbyWaitingMsg.textContent='Share this code. At least two players are needed.'; say('Room ready. Keep this tab open.'); publishLobby();}
        else {
            hostConnection=peer.connect('IDGAME-V1-'+r,{reliable:true});
            hostConnection.on('data',receiveFromHost);
            hostConnection.on('open',()=>send(hostConnection,{type:'JOIN',version:VERSION,name:myName}));
            hostConnection.on('close',()=>fail('Host disconnected.'));
            hostConnection.on('error',()=>fail('Peer connection failed. Try another network.'));
        }
    });
}
function registerGuest(conn) {
    let admitted=false;
    const timeout=setTimeout(()=>{if(!admitted)conn.close();},15000);
    conn.on('data', msg=>{
        if(!msg || typeof msg!=='object')return;
        if(!admitted){
            if(msg.type!=='JOIN')return;
            const n=typeof msg.name==='string'?msg.name.trim().slice(0,15):'';
            let error=msg.version!==VERSION?'Game versions differ. Refresh both devices.':game?'Match already started.':!n?'Name required.':roster.length>=MAX_PLAYERS?'Room is full.':connections.has(conn.peer)||roster.some(p=>p.name.toLowerCase()===n.toLowerCase())?'Name or connection already in use.':'';
            if(error){send(conn,{type:'REJECT',message:error});setTimeout(()=>conn.close(),500);return;}
            admitted=true; clearTimeout(timeout); connections.set(conn.peer,conn); roster.push({id:conn.peer,name:n,bot:false});
            send(conn,{type:'ACCEPT',id:conn.peer}); publishLobby(); return;
        }
        if(connections.get(conn.peer)===conn) handleAction(conn.peer,msg);
    });
    const closed=()=>{clearTimeout(timeout);if(!admitted||connections.get(conn.peer)!==conn)return;connections.delete(conn.peer);if(!game){roster=roster.filter(p=>p.id!==conn.peer);publishLobby();return;}const p=getPlayer(conn.peer);if(p){p.connected=false;if(!game.over){p.hp=0;log(p.name+' disconnected and forfeited.');checkEnd();if(!game.over&&current()?.id===p.id)advance();else publishState();}else publishState();}};
    conn.on('close',closed);conn.on('error',()=>{closed();conn.close();});
}
function receiveFromHost(msg) {
    if(!msg||failed)return;
    switch(msg.type){
        case 'REJECT': fail(msg.message);break;
        case 'ACCEPT': clearTimeout(connectionTimer);myId=msg.id;showView(viewWaiting);lobbyTitle.textContent='Room: '+roomCode;btnStartGame.style.display='none';lobbyWaitingMsg.style.display='block';lobbyWaitingMsg.textContent='Waiting for host to start…';say('Connected to host.');break;
        case 'LOBBY': roster=msg.players;renderLobby();break;
        case 'STATE': applyState(msg);break;
        case 'LOG': addLog(msg.message);break;
        case 'CHAT': addChat(msg);break;
        case 'ERROR': pending=false;addLog(msg.message);renderState();break;
        case 'SHAKE': shake(msg.id);break;
    }
}
function publishLobby(){renderLobby();multicast({type:'LOBBY',players:roster});}
function renderLobby(){lobbyPlayersList.replaceChildren();for(const p of roster){const li=document.createElement('li');li.textContent=p.name;lobbyPlayersList.append(li);}btnStartGame.disabled=roster.length<2;}
btnGotoHost.onclick=()=>{if(nameInput())showView(viewHost);};
btnGotoJoin.onclick=()=>{if(nameInput())showView(viewJoin);};
btnsBack.forEach(b=>b.onclick=()=>{if(peer&&!peer.destroyed){failed=true;peer.destroy();clearTimeout(connectionTimer);}showView(viewInit);});
btnCreateRoom.onclick=()=>{const r=roomInput(hostRoomCodeInput);if(r)beginNetwork(true,r);};
btnJoinRoom.onclick=()=>{const r=roomInput(joinRoomCodeInput);if(r)beginNetwork(false,r);};
btnPlayBots.onclick=()=>{if(!nameInput())return;failed=false;isHost=true;myId='local';connections=new Map();roster=[{id:myId,name:myName,bot:false},{id:'bot1',name:'Bot Alpha',bot:true},{id:'bot2',name:'Bot Beta',bot:true}];startGame();};
btnStartGame.onclick=()=>{if(isHost&&!game&&roster.length>=2)startGame();};
$('btn-leave').onclick=$('btn-leave-lobby').onclick=()=>{if(peer&&!peer.destroyed){failed=true;peer.destroy();}location.reload();};
function shuffled(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function startGame(){
    serial=0;
    const deck=[];for(const id of supported){for(let i=0;i<(counts[id]||1);i++)deck.push(id);}
    game={players:roster.map(p=>({...p,hp:10,connected:true,hand:[],board:[],chem:[],delayed:[],armor:0,potato:0,johnny:0,mult:false})),deck:shuffled(deck),discard:[],turn:0,token:0,over:false,winner:null,reason:'',top:null};
    for(const p of game.players)draw(p,2);
    beginTurn();
    log('Mission started! Each turn: draw one, then play, discard, or pass.');
}
function getPlayer(id){return game?.players.find(p=>p.id===id);}
function current(){return game?.players[game.turn];}
function draw(p,n=1){for(let i=0;i<n;i++){if(!game.deck.length&&game.discard.length){game.deck=shuffled(game.discard.splice(0));}if(!game.deck.length)break;p.hand.push({uid:++serial,id:game.deck.pop()});}}
function trash(card){game.discard.push(card.id);game.top=card.id;}
function checkEnd(){if(game.over)return true;const alive=game.players.filter(p=>p.hp>0);if(alive.length<=1){game.over=true;game.winner=alive[0]?.name||null;game.reason=alive.length?alive[0].name+' wins!':'Draw — no survivors.';clearTimeout(botTimer);log(game.reason);return true;}return false;}
function beginTurn(){
    if(checkEnd()){publishState();return;}
    const p=current();game.token++;
    if(p.hp<=0){advance(false);return;}
    draw(p);publishState();scheduleBot();
}
function advance(endEffects=true){
    if(game.over){publishState();return;}
    const p=current();
    if(endEffects&&p&&p.hp>0){
        const hits=p.chem.splice(0);for(const h of hits){damage(p,3,getPlayer(h.source),true);game.discard.push(h.id);}
        if(p.hp>0&&p.johnny>0){damage(p,1,null,true);p.johnny--;}
        if(p.hp>0&&p.potato>0&&!--p.potato){p.hp=Math.min(10,p.hp+5);p.board=p.board.filter(x=>x!=='item_potato');game.discard.push('item_potato');log(p.name+' ate a Potato and healed.');}
        p.mult=false;
        const delayed=p.delayed.splice(0);for(const hit of delayed)applyDamage(p,hit.amount,hit.pierce);
    }
    if(checkEnd()){publishState();return;}
    do{game.turn=(game.turn+1)%game.players.length;}while(current().hp<=0);
    beginTurn();
}
function damage(p,n,source,immediate=false){if(!p||p.hp<=0)return;let amount=n;if(p.mult||p.board.includes('curse_berserk'))amount*=2;if(source?.board.includes('curse_berserk'))amount*=2;const pierce=!!source?.board.includes('rx_breach');if(!immediate&&source?.board.includes('curse_sloth')){p.delayed.push({amount,pierce});log('Sloth delays damage to '+p.name+'.');return;}applyDamage(p,amount,pierce);}
function applyDamage(p,amount,pierce){if(p.hp<=0)return;if(p.armor>0&&amount<=2&&!pierce){p.armor--;log(p.name+' blocked the hit.');if(!p.armor){p.board=p.board.filter(x=>x!=='item_armor');game.discard.push('item_armor');}return;}p.hp=Math.max(0,p.hp-amount);log(p.name+' takes '+amount+' damage.');multicast({type:'SHAKE',id:p.id});shake(p.id);if(!p.hp)log(p.name+' was eliminated.');}
function requiresTarget(p,id){return ['act_67','act_hcl','act_naoh','act_johnny','act_mult','act_icbm'].includes(id)||(id==='item_bullet'&&(p.board||[]).includes('item_gun'));}
function play(p,card,target){
    const id=card.id;let extra=false;let keep=false;game.top=id;
    log(p.name+' played '+cardById[id].name+'.');
    switch(id){
        case 'item_gun':case 'rx_breach':case 'curse_berserk':case 'curse_sloth':if(!p.board.includes(id)){p.board.push(id);keep=true;}break;
        case 'item_armor':if(!p.board.includes(id)){p.board.push(id);keep=true;}p.armor=2;break;
        case 'item_potato':if(!p.board.includes(id)){p.board.push(id);keep=true;}p.potato=3;break;
        case 'item_bullet':if(p.board.includes('item_gun'))damage(target,4,p);else extra=true;break;
        case 'act_line':for(const t of game.players)damage(t,1,p);break;
        case 'act_67':target.hp=6;p.hp=7;break;
        case 'act_hcl':case 'act_naoh':target.chem.push({id,source:p.id});keep=true;break;
        case 'act_johnny':target.johnny=4;break;
        case 'act_mult':target.mult=true;break;
        case 'act_icbm':damage(target,5,p);for(const c of p.hand.splice(0))game.discard.push(c.id);break;
        case 'act_domain':p.hp=Math.min(10,p.hp+3);break;
    }
    if(!keep)game.discard.push(id);return extra;
}
function reject(id,message){if(id===myId){pending=false;addLog(message);renderState();}else send(connections.get(id),{type:'ERROR',message});}
function handleAction(id,msg){
    if(!msg||typeof msg!=='object')return;
    if(msg.type==='CHAT'){const who=roster.find(p=>p.id===id);if(!who||typeof msg.message!=='string')return;const message=msg.message.trim().slice(0,100);if(!message)return;const chat={type:'CHAT',name:who.name,message};multicast(chat);addChat(chat);return;}
    if(!['PLAY','DISCARD','PASS'].includes(msg.type))return;
    const p=getPlayer(id);if(!p||!p.connected||p.hp<=0||game.over)return reject(id,'You cannot act now.');
    if(msg.token!==game.token)return reject(id,'Turn changed; select again.');
    const card=p.hand.find(c=>c.uid===msg.uid);
    const onTurn=current().id===id;
    if(!onTurn&&!(msg.type==='PLAY'&&card?.id==='act_icbm'))return reject(id,'Not your turn.');
    if(msg.type==='PASS'){advance();return;}
    if(!card)return reject(id,'That card is no longer in your hand.');
    const target=getPlayer(msg.target);
    if(msg.type==='PLAY'&&requiresTarget(p,card.id)&&(!target||target.hp<=0||target.id===p.id))return reject(id,'Choose a living opponent.');
    p.hand=p.hand.filter(c=>c.uid!==card.uid);
    let extra=false;
    if(msg.type==='PLAY')extra=play(p,card,target);else{trash(card);log(p.name+' discarded '+cardById[card.id].name+'.');}
    if(checkEnd()){publishState();return;}
    if(current().hp<=0){advance(false);return;}
    if(onTurn){if(extra){game.token++;draw(p);publishState();scheduleBot();}else advance();}
    else publishState();
}
function scheduleBot(){clearTimeout(botTimer);if(game.over||!current()?.bot)return;const token=game.token;botTimer=setTimeout(()=>{if(!game||game.over||game.token!==token||!current().bot)return;const p=current();const card=p.hand[Math.floor(Math.random()*p.hand.length)];const targets=game.players.filter(t=>t.id!==p.id&&t.hp>0);const target=targets[Math.floor(Math.random()*targets.length)];handleAction(p.id,card?{type:'PLAY',uid:card.uid,target:target?.id,token}:{type:'PASS',token});},850);}
function publishState(){
    if(!game)return;
    const publicPlayers=game.players.map(({hand,...p})=>({...p,handSize:hand.length}));
    const base={type:'STATE',players:publicPlayers,turn:game.turn,token:game.token,deckCount:game.deck.length,top:game.top,over:game.over,reason:game.reason};
    for(const p of game.players){if(p.bot)continue;const state={...base,hand:p.hand.map(c=>({...c}))};if(p.id===myId)applyState(state);else send(connections.get(p.id),state);}
}
function applyState(state){snapshot=state;pending=false;if(!state.hand.some(c=>c.uid===selected))selected=null;lobbyScreen.style.display='none';gameScreen.style.display='flex';renderState();}
function sendAction(msg){if(failed)return;if(isHost)handleAction(myId,msg);else send(hostConnection,msg);}
function action(type){if(!snapshot||pending||failed)return;const card=snapshot.hand.find(c=>c.uid===selected);if(type!=='PASS'&&!card)return;pending=true;const msg={type,uid:card?.uid,target:targetSelect.value,token:snapshot.token};renderState();sendAction(msg);}
btnPlay.onclick=()=>action('PLAY');btnDiscard.onclick=()=>action('DISCARD');btnPass.onclick=()=>action('PASS');
function elem(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function board(p){const div=elem('div');for(const id of p.board){div.append(elem('span',cardById[id].name,'mini-card'));}for(const h of p.chem){div.append(elem('span',cardById[h.id].name+' (3)','mini-card'));}if(p.johnny)div.append(elem('span','Johnny ('+p.johnny+')','mini-card'));if(p.mult)div.append(elem('span','2x MULT','mini-card'));return div;}
function renderState(){
    if(!snapshot)return;const s=snapshot;const me=s.players.find(p=>p.id===myId);if(!me)return;const turn=s.players[s.turn];const mine=turn?.id===myId;
    $('turn-status').textContent=failed?'Connection lost.':s.over?s.reason:me.hp<=0?'Eliminated · '+turn.name+'’s turn':mine?'YOUR TURN':turn.name+'’s turn';
    $('deck-count').textContent=s.deckCount;$('active-event-display').textContent='Not enabled in this build';$('top-discard-card').replaceChildren(elem('h4',s.top?cardById[s.top].name:'Discard Pile'));
    $('my-hp').textContent=me.hp||'ELIMINATED';$('my-active-board').replaceChildren(board(me));$('local-player-zone').classList.toggle('active-turn',mine&&!s.over);
    opponentsGrid.replaceChildren();for(const p of s.players){if(p.id===myId)continue;const article=elem('article',undefined,'opponent-zone'+(turn?.id===p.id&&!s.over?' active-turn':''));article.dataset.playerId=p.id;article.append(elem('h3',p.name),elem('p',p.hp?p.hp+' HP':'ELIMINATED','health-badge'),elem('p','Cards: '+p.handSize+(p.connected?'':' · disconnected')),board(p));opponentsGrid.append(article);}
    const previous=targetSelect.value;targetSelect.replaceChildren();for(const p of s.players.filter(p=>p.id!==myId&&p.hp>0)){const opt=elem('option',p.name);opt.value=p.id;targetSelect.append(opt);}if([...targetSelect.options].some(o=>o.value===previous))targetSelect.value=previous;
    const chosen=s.hand.find(c=>c.uid===selected);const blocked=failed||pending||s.over||me.hp<=0;
    btnPlay.disabled=blocked||!chosen||(!mine&&chosen.id!=='act_icbm');btnDiscard.disabled=blocked||!mine||!chosen;btnPass.disabled=blocked||!mine;
    handCardsList.replaceChildren();for(const c of s.hand){const d=cardById[c.id];const li=elem('li',undefined,'card'+(selected===c.uid?' selected':''));li.append(elem('span',d.type,'card-type'),elem('h4',d.name),elem('p',d.text));li.onclick=()=>{selected=c.uid;renderState();};handCardsList.append(li);}
}
function addLog(message){const li=elem('li');li.append(elem('em','['+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+'] System: '+message));logMessages.append(li);while(logMessages.children.length>200)logMessages.firstChild.remove();logMessages.scrollTop=logMessages.scrollHeight;}
function log(message){addLog(message);multicast({type:'LOG',message});}
function addChat(msg){const p=elem('p');p.append(elem('strong',msg.name+': '),document.createTextNode(msg.message));chatHistory.append(p);while(chatHistory.children.length>100)chatHistory.firstChild.remove();chatHistory.scrollTop=chatHistory.scrollHeight;}
chatForm.onsubmit=e=>{e.preventDefault();if(!chatInput.value.trim())return;sendAction({type:'CHAT',message:chatInput.value.trim()});chatInput.value='';};
function shake(id){const el=id===myId?$('local-player-zone'):[...opponentsGrid.children].find(e=>e.dataset.playerId===id);if(el?.animate)el.animate([{transform:'translateX(0)'},{transform:'translateX(5px)'},{transform:'translateX(-5px)'},{transform:'translateX(0)'}],{duration:280});}
