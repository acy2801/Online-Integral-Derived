# Integral Derived — v5 accessible chat update

Multiplayer requires the included Node.js HTTP relay. GitHub Pages cannot run it. This release deliberately disables PeerJS fallback because the public signaling/WebRTC path failed on the reported device. Single-player still works on static hosting.

## Deploy the multiplayer website
1. Extract the ZIP. Upload the contents of this folder (including package.json, server.js, network.js, script.js, index.html, style.css and tests/) to the root of the existing GitHub repository. Commit to main.
2. On https://dashboard.render.com/ select New > Web Service. Connect the repository. Runtime Node; branch main; root directory blank (if package.json is at the repository root); build command npm install; start command npm start; Free instance if available. The optional render.yaml also describes this service. Set health check path to /api/health if available.
3. Wait for deployment to finish. Open the actual onrender.com URL Render assigns to the service, not the github.io URL. Append /api/health: expected JSON {"transport":"integral-relay-v1","build":"5-chat"}.
4. Everyone uses the same onrender.com URL, chooses a distinct name, and joins the host's room code after the host creates it.

Local testing: Node 18+; npm start; open http://localhost:3000. npm test runs the three-client HTTP relay test. No third-party npm dependencies.

v4 retains v3 gameplay. It removes the unreliable static-host PeerJS fallback, adds a clear deployment diagnostic, uses compatible abort handling for older Safari versions, and allows retry while the host starts. No live Render deployment or real iPad test is included. Free hosting may sleep or restart; sessions are in memory. Keep the host browser open during a match; host departure ends it, guest departure forfeits that player. Some original card rules remain incomplete. This is a private playtest build, not a hardened competitive service.

V5: desktop chat remains visible in a bounded sidebar; tablet/phone and short windows have a fixed Chat toggle and independently scrolling chat drawer, with visual viewport keyboard positioning. Existing multiplayer relay and gameplay are unchanged.

Validation: npm test passed on the v5 build. Chromium layout checks at 1440×900, 1366×768, 1194×834, 1024×768, 820×1180, 390×844, 844×390 and 320×568 passed for chat visibility, text submission, scrollable history, and drawer open/close where applicable. These were simulated viewports, not physical iOS keyboard tests.
