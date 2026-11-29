/* PeerJS on static hosts; same-origin HTTP relay when served by server.js. */
(() => {
    const api = new URL('api/', document.baseURI);
    const endpoint = path => new URL(path, api);
    class Events {
        constructor() { this.events = new Map(); }
        on(name, fn) { const list = this.events.get(name) || []; list.push(fn); this.events.set(name, list); return this; }
        emit(name, ...args) { for (const fn of this.events.get(name) || []) {try {fn(...args);} catch(e) {console.error("Game event handler failed",name,e);}} }
    }
    async function request(path, body, token, signal) {
        const response = await fetch(endpoint(path), {method: body === undefined ? 'GET' : 'POST', headers: {...(body === undefined ? {} : {'Content-Type':'application/json'}), ...(token ? {'Authorization': `Bearer ${token}`} : {})}, ...(body === undefined ? {} : {body: JSON.stringify(body)}), signal, cache: 'no-store'});
        const result = await response.json();
        if (!response.ok) throw Object.assign(new Error(result.message || 'Relay request failed'), {type: result.type || 'network'});
        return result;
    }
    class RelayConnection extends Events {
        constructor(owner, remote) { super(); this.owner = owner; this.peer = remote; this.open = false; }
        send(data) { if (this.open) this.owner.send('send', {to: this.peer, data}).catch(err => {if (this.open) this.emit('error', err);}); }
        close() { if (!this.open) return; this.open = false; this.owner.connections.delete(this.peer); this.owner.send('disconnect', {to: this.peer}).catch(() => {}); this.emit('close'); }
    }
    class RelayPeer extends Events {
        constructor(id) {
            super(); this.id = id; this.destroyed = false; this.connections = new Map(); this.queue = Promise.resolve(); this.sequence=0; this.cursor=0; this.abort = new AbortController();
            this.start(id);
        }
        async start(id) {
            try {
                const result = await request('register', {id: id || null}, null, this.abort.signal);
                this.token = result.token;
                if (this.destroyed) { request('leave', {}, this.token).catch(() => {}); return; }
                this.id = result.id; this.emit('open', this.id); this.poll();
            } catch (e) { if (!this.destroyed) this.emit('error', e); }
        }
        send(path, body) {
            const snapshot = JSON.parse(JSON.stringify({...body,requestId:++this.sequence}));
            const task = this.queue.then(() => { if (this.destroyed) throw new Error('Connection closed'); return this.retryRequest(path,snapshot); });
            this.queue = task.catch(() => {}); return task;
        }
        async retryRequest(path,body) {
            for(let i=0;;i++) {
                try {return await request(path,body,this.token,AbortSignal.any([this.abort.signal,AbortSignal.timeout(15000)]));}
                catch(e) {if(this.destroyed || e.type || i>=3)throw e; await new Promise(r=>setTimeout(r,500*(i+1)));}
            }
        }
        connect(id) {
            const conn = new RelayConnection(this, id); this.connections.set(id, conn);
            this.send('connect', {to: id}).catch(err => { if (!this.destroyed) conn.emit('error', err); });
            return conn;
        }
        async poll() {
            let failures = 0;
            while (!this.destroyed) {
                try {
                    const {events} = await request('poll?after='+this.cursor, undefined, this.token, AbortSignal.any([this.abort.signal,AbortSignal.timeout(22000)])); failures = 0;
                    for (const event of events) {
                        if (this.destroyed) break;
                        if(event.seq<=this.cursor)continue;
                        this.cursor=event.seq;
                        let conn = this.connections.get(event.from);
                        if (event.type === 'connection') {
                            if (conn) continue;
                            conn = new RelayConnection(this, event.from); this.connections.set(event.from, conn); this.emit('connection', conn);
                            conn.open = true; conn.emit('open');
                        } else if (event.type === 'open' && conn) { conn.open = true; conn.emit('open'); }
                        else if (event.type === 'data' && conn && conn.open) conn.emit('data', event.data);
                        else if (event.type === 'close' && conn) { conn.open = false; this.connections.delete(event.from); conn.emit('close'); }
                    }
                } catch (e) {
                    if (this.destroyed) return;
                    if (++failures >= 8 || e.type === 'expired') { this.emit('error', e); return; }
                    await new Promise(resolve => setTimeout(resolve, Math.min(4000,700*failures)));
                }
            }
        }
        destroy() {
            if (this.destroyed) return;
            this.destroyed = true; this.abort.abort(); this.connections.clear();
            if (this.token) request('leave', {}, this.token).catch(() => {});
        }
    }
    let loading;
    function loadPeerJS() {
        if (typeof window.Peer === 'function') return Promise.resolve();
        if (!loading) loading = (async () => {
            for (const src of ['https://cdn.jsdelivr.net/npm/peerjs@1.5.2/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.2/dist/peerjs.min.js']) {
                try {
                    await new Promise((resolve, reject) => {
                        const tag = document.createElement('script');
                        const timer = setTimeout(() => {tag.remove(); reject(new Error('Library load timed out'));}, 4500);
                        tag.src = src; tag.onload = () => {clearTimeout(timer); resolve();}; tag.onerror = () => {clearTimeout(timer); tag.remove(); reject(new Error('Library load failed'));}; document.head.appendChild(tag);
                    });
                    if (typeof window.Peer === 'function') return;
                } catch (_) {}
            }
            throw Object.assign(new Error('PeerJS could not load. The network may block its CDN.'), {type:'library'});
        })().catch(err => {loading = null; throw err;});
        return loading;
    }
    window.createGamePeer = async id => {
        let relay = false;
        if (location.protocol !== 'file:') {
            try { const result = await request('health', undefined, undefined, AbortSignal.timeout(2000)); relay = result.transport === 'integral-relay-v1'; } catch (_) {}
        }
        if (relay) return new RelayPeer(id);
        await loadPeerJS();
        const options = {debug: 1};
        return id ? new window.Peer(id, options) : new window.Peer(options);
    };
})();
