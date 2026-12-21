# Sector Nine — multiplayer website

## Included
- Browser game served as a website.
- Room-code multiplayer presence (players appear in the same arena).
- Touch joystick, touch-look, fire, jump and reload controls.
- Keyboard/mouse controls remain available.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in a browser.

For testing on a phone on the same Wi-Fi, open `http://YOUR-COMPUTER-LAN-IP:3000` on the phone. The computer firewall may need to allow port 3000.

## Put it online
Deploy this folder to a Node.js hosting service that supports WebSockets (for example Render or Railway):
- Build/install command: `npm install`
- Start command: `npm start`
- Use the public HTTPS URL provided by the host.
- The app automatically uses secure WebSockets (WSS) when served over HTTPS.

Then share the public website URL with friends. One player leaves the room-code box blank to create a room; friends enter that code before pressing Enter the arena.

## Current multiplayer scope
This version synchronizes player positions and displays other players in the arena. Enemy waves, damage, score, weapon purchases and pickups are still local to each browser; it is a multiplayer presence prototype, not yet a fully server-authoritative co-op match. There is no public chat.
