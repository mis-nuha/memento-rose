# Secret Santa Nuha Edition

I built this Christmas gift exchange for friends who wanted to sign up without making accounts. Registration closes at a deadline shown in Addis Ababa time. Each person gives and receives one gift, and nobody draws their own name.

## Run a private local demo

Use Node.js 24 and npm in this folder.

```sh
npm install
npm test
npm run dev
```

Open the localhost address printed by Vite. The first signup is the organizer. Use three separate browser profiles with fictional names, then choose **Organizer controls → Draw now**. Otherwise, the demo unlocks 24 hours after the first visit. Each browser remembers its own signup. Save the personal recovery code before switching devices.

The Vite development server provides the API. A static build alone cannot run the exchange. Keep the demo on localhost. Its SQLite file lives outside the repository at `~/.nuha-santa-demo/demo.sqlite`. To start over, stop the server, move the demo database aside and clear the local site data.

## How it works

- React and Three.js render the signup page and animated portrait. The portrait is a textured mesh with a static fallback.
- The TypeScript server redraws a provisional assignment after each signup. It only releases the caller’s match once the deadline arrives or the organizer starts the draw early.
- The shuffle maximizes cross-gender assignments. The tests cover every gender split for 3–100 people.
- Browser notifications need an open page and permission. An optional calendar file provides a separate reminder.

This edition uses a local SQLite adapter in place of the hosted D1 database. It includes no production draw ID, guest records or access codes. The demo stores recovery codes in the database, so anyone with database access can see them. Keep the database private.

Created by Nuhamin Eyasu. The personalized avatars are included for this project.
