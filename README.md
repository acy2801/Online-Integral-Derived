# Integral Derived — multiplayer multiplayer stability v3

## Option A: existing GitHub Pages site (quick update)
Replace `index.html`, `script.js`, `style.css` and **add `network.js`** in the existing repository root. Commit to the branch Pages publishes. Once deployed, all players must refresh. Both players must open the same updated website, use different names, and the host must create the lobby before guests join. Room codes use 1–10 letters, digits or hyphens (case-insensitive). This option still relies on public PeerJS signaling and WebRTC; a restricted network or service outage may prevent a direct connection. The connection now times out and reports errors instead of hanging indefinitely.

## Option B: relay-hosted multiplayer (recommended if Pages connections fail)
The included Node HTTP relay avoids WebRTC, PeerJS and its external signaling service. No npm dependencies are required. Use Node.js 22 or another supported release (at least 18).

Local test on one computer:
1. Extract the ZIP, open the folder containing package.json, and open a terminal there.
2. Run `npm start` (or `node server.js`).
3. Open http://localhost:3000 in two tabs, or separate browser windows.
4. Create a lobby in one tab, join in the other with the same code and a different name. Launch Mission once both appear.

For friends on the internet, deploy the entire repository as one Node web service (not GitHub Pages). On a Node-compatible host such as Render, connect the repo, select Node runtime, use `npm install` as build command and `npm start` as start command. Use a single running service instance and share its public HTTPS URL with all players. Do not mix the GitHub Pages URL and relay URL: their rooms are separate. Hosting plans, fees and availability vary. The server uses the hosting platform's PORT environment variable automatically. No separate public relay URL configuration is needed because the page and API are served together.

## Stability v3
- The host now tracks each player's private hand and sends private hand snapshots. Card plays/discards are checked against the current turn and actual card ownership. Action controls wait for acknowledgment, preventing duplicate taps. Nonblocking target and card-name controls replace gameplay prompts; players can also tap an opponent to choose a target.
- HTTP relay sends are serialized, retried with request IDs, and deduplicated. Poll events are sequenced and retained until acknowledged. Application callback errors are logged separately from connection failures. Temporary signaling interruptions no longer immediately end an active PeerJS data-channel session.
- A genuine guest departure forfeits that player instead of ejecting everyone; the other players may continue. Host departure still ends the match. No reconnect to a departed match is provided. All players must use v3 files; mixed versions are rejected.
- Existing unfinished rules were not redesigned: some descriptions still have no corresponding complete effect implementation; 67 now applies the HP changes described on its card. The card smoke audit checks that invoking effects does not throw, not that every card implements its intended rule.
- Verification: `npm test` exercises three isolated game-script VM clients with mocked DOM and a real local HTTP relay: invalid code, lobby, duplicate names, initial hands, turns, target selection, play/discard, double clicks, lost send response, guest-to-guest discard, Go Fish, escaped chat, guest departure and host departure. Syntax checks also passed. Real touchscreen/browser, live PeerJS and deployed hosting tests were not performed.

## Changes and limits (previous build context)
- Connection progress, 25-second timeout, retry after failure, missing room and duplicate name handling, lobby confirmation, leave room, cleanup of stale connections and minimum two human players.
- Fixed initial guest hands, turn index and draw synchronization, and private delivery of newly drawn cards; guest chat reaches all participants. No intended changes to card definitions or balancing.
- Existing card-effect logic is not fully audited. Some card effects may still behave incorrectly with remote hands, and this is not a competitive anti-cheat implementation. Host owns game state. Host disconnect ends the session; a guest departure now forfeits that player rather than ejecting all others. Relay sessions are in memory and disappear if the server restarts. Uncleanly closed sessions expire after inactivity. Use this for small private playtests, not as a hardened public production service.
- Verification: Node syntax checks and an actual local HTTP relay with three isolated game-script VM clients passed missing-room retry, duplicate rejection, lobby updates, initial hands, turn cycle, chat and host disconnect. Real browser navigation was blocked by the test environment; direct PeerJS and live deployed multiplayer remain unverified.
