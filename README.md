# Integral Derived — multiplayer connection repair v2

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

## Changes and limits
- Connection progress, 25-second timeout, retry after failure, missing room and duplicate name handling, lobby confirmation, leave room, cleanup of stale connections and minimum two human players.
- Fixed initial guest hands, turn index and draw synchronization, and private delivery of newly drawn cards; guest chat reaches all participants. No intended changes to card definitions or balancing.
- Existing card-effect logic is not fully audited. Some card effects may still behave incorrectly with remote hands, and this is not a competitive anti-cheat implementation. Host owns game state. A disconnect during a match ends the session rather than resuming it. Relay sessions are in memory and disappear if the server restarts. Uncleanly closed sessions expire after inactivity. Use this for small private playtests, not as a hardened public production service.
- Verification: Node syntax checks and an actual local HTTP relay with three isolated game-script VM clients passed missing-room retry, duplicate rejection, lobby updates, initial hands, turn cycle, chat and host disconnect. Real browser navigation was blocked by the test environment; direct PeerJS and live deployed multiplayer remain unverified.
