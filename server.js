// No dependencies. Same-origin room relay; host browser still owns game state.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID, randomBytes} = require('node:crypto');
const sessions = new Map(), ids = new Map();
const PORT = Number(process.env.PORT || 3000);
const MAX = 48 * 1024;
const json = (res, status, value) => { if (!res.writableEnded && !res.destroyed) {res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}); res.end(JSON.stringify(value));} };
const error = (res, status, type, message) => json(res, status, {type,message});
function push(s, event) {
    if (s.events.length >= 256) { remove(s); return; }
    s.events.push({...event,seq:++s.seq});
    if (s.waiting) flush(s);
}
function flush(s) {
    if (!s.waiting) return;
    const {res,timer} = s.waiting; s.waiting = null; clearTimeout(timer);
    json(res,200,{events:s.events.slice()});
}
function unlink(a,b) {
    if (!a.links.delete(b.id)) return;
    b.links.delete(a.id); push(b,{type:'close',from:a.id}); push(a,{type:'close',from:b.id});
}
function remove(s) {
    if (!sessions.has(s.token)) return;
    sessions.delete(s.token); ids.delete(s.id);
    if (s.waiting) { const {res,timer}=s.waiting; s.waiting=null; clearTimeout(timer); error(res,401,'expired','Session ended'); }
    for (const id of [...s.links]) {const other=ids.get(id); if (other) {other.links.delete(s.id); push(other,{type:'close',from:s.id});}}
    s.links.clear();
}
async function body(req) {
    let chunks=[], size=0;
    for await (const chunk of req) {size+=chunk.length; if(size>MAX) throw new Error('Request too large'); chunks.push(chunk);}
    const value=JSON.parse(Buffer.concat(chunks).toString() || '{}');
    if (!value || typeof value!=='object' || Array.isArray(value)) throw new Error('Invalid request');
    return value;
}
const staticFiles = {'/':'index.html','/index.html':'index.html','/script.js':'script.js','/network.js':'network.js','/style.css':'style.css'};
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server = http.createServer(async (req,res) => {
    try {
        const route = new URL(req.url,'http://localhost').pathname;
        if (req.method==='GET' && staticFiles[route]) { const file=staticFiles[route]; res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}); fs.createReadStream(path.join(__dirname,file)).pipe(res); return; }
        if (req.method==='GET' && route==='/api/health') return json(res,200,{transport:'integral-relay-v1',build:'5-chat'});
        if (req.method==='POST' && route==='/api/register') {
            const {id} = await body(req);
            const host = id !== null && id !== undefined;
            if (host && (typeof id!=='string' || !/^IDGAME-[A-Z0-9-]{1,10}$/.test(id))) return error(res,400,'invalid-id','Invalid room code');
            const peerId=host?id:randomUUID();
            if (ids.has(peerId)) return error(res,409,'unavailable-id','Room code already in use');
            if (sessions.size>=1000) return error(res,503,'network','Relay is full');
            const token=randomBytes(24).toString('hex');
            const s={id:peerId,host,token,links:new Set(),events:[],seq:0,requests:new Map(),waiting:null,last:Date.now()}; sessions.set(token,s); ids.set(peerId,s);
            return json(res,200,{id:peerId,token});
        }
        if (!route.startsWith('/api/')) return error(res,404,'not-found','Not found');
        const s=sessions.get((req.headers.authorization||'').replace(/^Bearer /,''));
        if (!s) return error(res,401,'expired','Session expired; reconnect');
        s.last=Date.now();
        if (req.method==='GET' && route==='/api/poll') {
            if(s.waiting) flush(s);
            const after=Number(new URL(req.url,'http://localhost').searchParams.get('after')||0);
            if(Number.isSafeInteger(after)&&after>=0&&after<=s.seq)s.events=s.events.filter(e=>e.seq>after);
            if(s.events.length) return json(res,200,{events:s.events.slice()});
            const timer=setTimeout(()=>flush(s),12000); s.waiting={res,timer};
            res.on('close',()=>{if(s.waiting?.res===res){clearTimeout(timer);s.waiting=null;}}); return;
        }
        if(req.method!=='POST') return error(res,405,'invalid','Unsupported method');
        const input=await body(req);
        if(!sessions.has(s.token)) return error(res,401,'expired','Session expired');
        if(Number.isSafeInteger(input.requestId)&&s.requests.has(input.requestId))return json(res,200,{});
        const remember=()=>{if(Number.isSafeInteger(input.requestId)){s.requests.set(input.requestId,true);if(s.requests.size>512)s.requests.delete(s.requests.keys().next().value);}};
        if(route==='/api/leave') {remove(s);return json(res,200,{});}
        const target=ids.get(input.to);
        if(route==='/api/connect') {
            if(s.host || !target?.host || target===s) return error(res,404,'peer-unavailable','Room not found. Ask the host to create it first.');
            if(s.links.size || target.links.size>=5) return error(res,409,'room-full','Room is full or already connected');
            s.links.add(target.id);target.links.add(s.id);push(target,{type:'connection',from:s.id});push(s,{type:'open',from:target.id});remember();return json(res,200,{});
        }
        if(!target || !s.links.has(target.id)) return error(res,404,'peer-unavailable','Other player disconnected');
        if(route==='/api/send') {if(!input.data || typeof input.data!=='object')return error(res,400,'invalid','Invalid data');push(target,{type:'data',from:s.id,data:input.data});remember();return json(res,200,{});}
        if(route==='/api/disconnect') {unlink(s,target);remember();return json(res,200,{});}
        return error(res,404,'not-found','Not found');
    } catch(e) {error(res,400,'invalid',e.message);}
});
setInterval(()=>{const cutoff=Date.now()-90000;for(const s of sessions.values())if(s.last<cutoff)remove(s);},10000).unref();
server.listen(PORT,'0.0.0.0',()=>console.log(`Integral Derived relay listening on http://localhost:${server.address().port}`));
