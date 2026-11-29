process.chdir(require('node:path').join(__dirname,'..'));
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict'), {spawn}=require('node:child_process');
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'8765'},stdio:'ignore'});
const base='http://127.0.0.1:8765/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function client(){
 const elements=new Map();function el(){return {style:{},classList:{add(){},remove(){}},innerHTML:'',innerText:'',textContent:'',value:'',disabled:false,addEventListener(n,f){this[n]=f},appendChild(){},remove(){}};}
 const document={baseURI:base,getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},querySelector(){return el()},querySelectorAll(){return []},createElement(){return el()}};
 const c=vm.createContext({document,location:{protocol:'http:'},fetch,URL,AbortController,AbortSignal,setTimeout,clearTimeout,console,alert:()=>{},prompt:()=>null});c.window=c;
 for(const f of ['network.js','script.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 return {c,el:document.getElementById.bind(document),run:x=>vm.runInContext(x,c)};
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
 h.run('cleanupNetwork()');await until(()=>g.el('connection-status').textContent.includes('Host disconnected')&&x.el('connection-status').textContent.includes('Host disconnected'),'host leaves');
 console.log('PASS: actual HTTP relay + three isolated game-script clients: invalid code/retry, duplicate rejection, lobby, starting cards, turn cycle, chat, host disconnect');
 }finally{for(const p of clients)p.run('cleanupNetwork()');server.kill();setTimeout(()=>process.exit(process.exitCode||0),100).unref();}})().catch(e=>{console.error(e);process.exitCode=1});
