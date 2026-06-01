# Games-Backgammon 🎲

A beautifully crafted, modern web implementation of the classic board game Backgammon. Featuring a clean responsive layout, fluid board pieces movements, interactive dice physics, and intuitive rule enforcement.

> [!NOTE]
> **DISCLAIMER:** This project is a lightweight, casual game development experiment built purely for entertainment and programming exploration. It is not a commercial product.

---

## Technical Stack

- **Framework:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)

---

## Features

- **Local Multi-player:** Play head-to-head on the same machine.
- **Rule Verification:** Automatic dice rolling, valid moves highlight, capture/bar tracking, and home-bearing logic enforcement.
- **Fluid Layout:** Built-in mobile responsiveness and smooth dice/piece movement transitions.

---

## Local Setup & Development

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (version 18+ recommended) installed.

### Installation

1. Navigate to the project directory:
   ```bash
   cd Backgammon/Games-Backgammon
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (typically `http://localhost:3001` or `http://localhost:3000`) in your browser.

### Build for Production
To bundle the project for public deployment:
```bash
npm run build
```
The optimized bundle will be compiled inside the `dist/` directory, ready to be served by any static host.
