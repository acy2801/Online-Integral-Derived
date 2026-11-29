# Integral Derived — multiplayer repair v1

Replace index.html, script.js and style.css in the existing GitHub Pages repository root. Commit to the branch that Pages publishes and wait for a successful deployment. All players must refresh to the new build. Create a room with a 1–10 character code (letters, digits, hyphens), then join with that same code and distinct names. The host can launch with 2–6 humans. Solo play includes two bots. Keep the host's browser open.

## Scope
- PeerJS 1.5.2; no separate custom server. Depends on the CDN, PeerJS signaling and WebRTC connectivity. Some restrictive networks need TURN or a server-based alternative. No host migration or reconnect/resume. A disconnected guest forfeits; host loss ends the session.
- Host owns the deck, private hands, current turn and HP. Guests submit actions associated with their connection identity; the host checks ownership, turn tokens and targets. Host can still tamper with its own state (not a trusted server).
- 15 supported card definitions in the active deck. Other original definitions are retained in script.js but not dealt: Benzene, Boat of Shame, Lost Compass, Procrastination, Nuh Uh, Free Speech, Evaluate The Extent, False Hope, Overstock, Blindness. Events are disabled until rules/UI are implemented. This avoids silently playing inert cards.
- Rule decisions: 10 HP maximum, one action per turn (play, discard or pass), two starting cards and one draw per turn, Bullet grants another action/turn without Gun, ICBM can be played outside one's turn, delayed effects resolve at end of affected player's turn, reshuffle discarded cards when deck runs out. These are provisional interpretations; confirm them with the original designer. No competitive anti-cheat guarantee.

## Verification
Node syntax and a 3-client simulated protocol test passed (turn synchronization, private hands, wrong-turn action rejection, draw/discard, ICBM in/out of turn, chat, elimination/winner). Real browser navigation in the test environment was blocked by administrator policy, so actual PeerJS/WebRTC connection and mobile appearance remain unverified. Test with two real devices on the published HTTPS site, then try different networks.
