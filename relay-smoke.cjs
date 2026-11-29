process.chdir(require('node:path').join(__dirname,'..'));
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict'), {spawn}=require('node:child_process');
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'8765'},stdio:'ignore'});
const base='http://127.0.0.1:8765/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function client(){
 const elements=new Map();function el(){return {children:[],style:{},classList:{add(){},remove(){}},innerHTML:'',innerText:'',textContent:'',value:'',disabled:false,addEventListener(n,f){this[n]=f},appendChild(e){this.children.push(e)},remove(){}};}
 const document={baseURI:base,getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},querySelector(){return el()},querySelectorAll(){return []},createElement(){return el()}};
 let dropNext=false;const flakyFetch=async(...args)=>{const res=await fetch(...args);if(dropNext&&String(args[0]).includes('/api/send')){dropNext=false;await res.text();throw new TypeError('Simulated lost response');}return res;};
 const c=vm.createContext({document,location:{protocol:'http:'},fetch:flakyFetch,URL,AbortController,AbortSignal,setTimeout,clearTimeout,console,alert:()=>{},prompt:()=>null});c.window=c;
 for(const f of ['network.js','script.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 return {dropResponse(){dropNext=true;},c,el:document.getElementById.bind(document),run:x=>vm.runInContext(x,c)};
}
async function until(fn,label){for(let i=0;i<150;i++){if(fn())return;await sleep(30)}throw Error('timeout: '+label)}
function begin(p,name,host,code){p.el('player-name').value=name;p.el(host?'btn-goto-host':'btn-goto-join').click();p.el(host?'host-room-code':'join-room-code').value=code;p.el(host?'btn-create-room':'btn-join-room').click();}
(async()=>{let clients=[];try{
 await until(()=>true,'start');await sleep(250);let h=client(),g=client(),x=client(),dup=client();clients=[h,g,x,dup];
 begin(x,'Third',false,'WRONG');await until(()=>x.el('connection-status').textContent.includes('Room not found'),'wrong code');assert.equal(x.el('btn-join-room').disabled,false);
 begin(h,'Host',true,'TEST');await until(()=>h.el('view-waiting').style.display==='block','host');assert.equal(h.el('btn-start-game').disabled,true);
 begin(g,'Guest',false,'test');await until(()=>g.el('view-waiting').style.display==='block'&&h.run('players.length')===2,'guest');
 begin(dup,'Guest',false,'TEST');await until(()=>dup.el('connection-status').textContent.includes('already taken'),'duplicate');
 begin(x,'Third',false,'TEST');await until(()=>x.el('view-waiting').style.display==='block'&&h.run('players.length')===3&&g.run('players.length')===3,'third');
 h.el('btn-start-game').click();await until(()=>h.run('localHand.length===3 && isMyTurn')&&g.run('localHand.length===2 && !isMyTurn')&&x.run('localHand.length===2 && !isMyTurn'),'initial hands');
 h.el('btn-pass').click();await until(()=>g.run('localHand.length===3 && isMyTurn && turnIndex===1')&&h.run('!isMyTurn'),'guest turn');
 g.el('btn-pass').click();await until(()=>x.run('localHand.length===3 && isMyTurn && turnIndex===2')&&g.run('!isMyTurn'),'third turn');
 x.el('btn-pass').click();await until(()=>h.run('localHand.length===4 && isMyTurn && turnIndex===0'),'host turn');
 g.el('chat-input').value='hello';g.el('chat-form').submit({preventDefault(){}});await until(()=>[h,g,x].every(p=>p.el('chat-history').innerHTML.includes('hello')),'chat');
 // Set deterministic hands via host authority, then exercise real button handlers.
 const give=(name,ids)=>h.run(`{let hand=handFor(${JSON.stringify(name)});hand.splice(0,hand.length,...${JSON.stringify(ids)}.map(id=>cardDatabase.find(c=>c.id===id)));syncHand(${JSON.stringify(name)});syncState();}`);
 give('Host',['item_gun','act_domain']);give('Guest',['act_heist','act_domain']);give('Third',['act_dis_one','act_domain']);
 await until(()=>g.run('localHand[0]?.id==="act_heist"')&&x.run('localHand[0]?.id==="act_dis_one"'),'private hand sync');
 h.el('hand-cards-list').children.at(-h.run('localHand.length')).click();h.el('target-player').value='Guest';h.el('btn-play').click();h.el('btn-play').click();
 await until(()=>g.run('isMyTurn && players[0].hp===10 && players[1].hp===6'),'targeted host play and double tap');
 g.run('selectedCardIndex=0;refreshActions()');g.el('target-player').value='Third';g.dropResponse();g.el('btn-play').click();g.el('btn-play').click();
 await until(()=>x.run('isMyTurn')&&g.run('!actionPending'),'guest card, response lost and retry');
 await g.run('peer.queue'); assert.equal(h.run('handFor("Guest").filter(c=>c.id==="act_heist").length'),0);
 const before=h.run('handFor("Guest").length');
 x.run('selectedCardIndex=0;refreshActions()');x.el('target-player').value='Guest';x.el('btn-play').click();
 await until(()=>h.run('isMyTurn')&&g.run('localHand.length')===before-1,'guest-to-guest forced discard');
 give('Host',['act_domain','act_line']); h.run('selectedCardIndex=0;refreshActions()');h.el('btn-discard').click();
 await until(()=>g.run('isMyTurn')&&h.run('localHand.length===1'),'discard button');
 give('Guest',['act_gofish']);give('Third',['item_potato','act_line']);h.run('mainDeck.push(cardDatabase.find(c=>c.id==="act_line"))');
 await until(()=>g.run('localHand[0]?.id==="act_gofish"'),'go fish hand');g.run('selectedCardIndex=0;refreshActions()');g.el('fish-card').value='Potato';g.el('btn-play').click();
 await until(()=>x.run('isMyTurn')&&g.run('localHand.some(c=>c.id==="item_potato")')&&x.run('!localHand.some(c=>c.id==="item_potato")'),'remote card steal');
 x.el('chat-input').value='<img src=x onerror=alert(1)>';x.el('chat-form').submit({preventDefault(){}});await until(()=>[h,g,x].every(p=>p.el('chat-history').innerHTML.includes('&lt;img')),'escaped chat');
 // Exercise all card handlers with controlled valid targets, in an isolated host client.
 const audit=client(); clients.push(audit);audit.run(`currentPlayerName='A';isHost=true;isSinglePlayer=true;gameStarted=true;players=[createPlayer('A'),createPlayer('Bot B'),createPlayer('Bot C')];botHands=Object.create(null);mainDeck=[];for(const card of cardDatabase){players.forEach(p=>{p.hp=10;p.eliminated=false;p.isRevivedJeremiah=false;p.activeCards=[];p.delayedChemicals=[];p.status={armor:0,doubleDmg:false};});endingGame=false;localHand=[];botHands['Bot B']=[cardDatabase[0]];botHands['Bot C']=[];processCardEffect(players[0],card.id,'Bot B','Gun');}`);
 x.run('cleanupNetwork()');await until(()=>h.run('gameStarted && players[2].disconnected && isMyTurn')&&g.run('gameStarted && players[2].disconnected'),'guest disconnect does not eject remaining players');
 h.run('cleanupNetwork()');await until(()=>g.el('connection-status').textContent.includes('Host disconnected'),'host leaves');
 console.log('PASS: actual HTTP relay + three isolated game-script clients: invalid code/retry, duplicate rejection, lobby, starting cards, turn cycle, chat, targeted cards, double clicks, lost response, remote discard and steal, card effect smoke audit, host disconnect');
 }finally{for(const p of clients)p.run('cleanupNetwork()');server.kill();setTimeout(()=>process.exit(process.exitCode||0),100).unref();}})().catch(e=>{console.error(e);process.exitCode=1});
