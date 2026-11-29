/* Same-origin HTTP relay; multiplayer requires the Node web service. */
(() => {
    const api = new URL('api/', document.baseURI);
    const endpoint = path => new URL(path, api);
    class Events {
        constructor() { this.events = new Map(); }
        on(name, fn) { const list = this.events.get(name) || []; list.push(fn); this.events.set(name, list); return this; }
        emit(name, ...args) { for (const fn of this.events.get(name) || []) {try {fn(...args);} catch(e) {console.error("Game event handler failed",name,e);}} }
    }
    async function request(path, body, token, parentSignal, timeoutMs = 20000) {
        const controller = new AbortController();
        const cancel = () => controller.abort();
        if (parentSignal?.aborted) cancel();
        else parentSignal?.addEventListener('abort', cancel, {once:true});
        const timer = setTimeout(cancel, timeoutMs);
        try {
            const response = await fetch(endpoint(path), {method: body === undefined ? 'GET' : 'POST', headers: {...(body === undefined ? {} : {'Content-Type':'application/json'}), ...(token ? {'Authorization': `Bearer ${token}`} : {})}, ...(body === undefined ? {} : {body: JSON.stringify(body)}), signal:controller.signal, cache:'no-store'});
            if (response.status >= 500 || response.status === 429) throw new Error('Relay temporarily unavailable (HTTP '+response.status+')');
            const result = await response.json();
            if (!response.ok) throw Object.assign(new Error(result.message || 'Relay request failed'), {type: result.type || 'network'});
            return result;
        } finally {
            clearTimeout(timer);
            parentSignal?.removeEventListener('abort', cancel);
        }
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
                try {return await request(path,body,this.token,this.abort.signal, 15000);}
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
                    const {events} = await request('poll?after='+this.cursor, undefined, this.token, this.abort.signal, 22000); failures = 0;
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
    window.createGamePeer = async id => {
        if (location.protocol === 'file:' || /(^|\.)github\.io$/i.test(location.hostname || '')) {
            throw Object.assign(new Error('Multiplayer needs the Node web service. Open the deployed onrender.com game URL, not GitHub Pages or a local HTML file.'), {type:'hosting'});
        }
        const deadline = Date.now()+20000;
        do {
            try {
                const result = await request('health', undefined, undefined, undefined, 5000);
                if (result.transport === 'integral-relay-v1' && result.build === '5-chat') return new RelayPeer(id);
                throw Object.assign(new Error('Server version mismatch. Deploy the complete v4 ZIP, then refresh.'), {type:'hosting'});
            } catch(e) {
                if (e.type === 'hosting') throw e;
                if (Date.now() >= deadline) break;
                await new Promise(r=>setTimeout(r,750));
            }
        } while (Date.now() < deadline);
        throw Object.assign(new Error('Multiplayer server unavailable. Open /api/health on the game host, wait for it to start, then retry. Do not use GitHub Pages.'), {type:'hosting'});
    };
})();
