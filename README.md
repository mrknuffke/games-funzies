# Games Funzies 🎮

Welcome to **Games Funzies**! This is a public collection of casual, experimental game programming projects built client-side with modern web technologies. 

> [!NOTE]
> **DISCLAIMER:** This repository contains lightweight, fun, and experimental code. None of these games are intended to be serious commercial products; they are created for personal enjoyment, teaching, exploration, and learning!

---

## The Games Collection

### 1. ⚡ Voltaic Qix (`Qix/`)
An action-arcade vector game inspired by the classic arcade game *Qix*, built entirely inside a single HTML file with pure vanilla JavaScript and CSS.
- **Tech Stack:** HTML5 Canvas, Vanilla Web Audio API synthesizer, CSS custom variables.
- **Gameplay:** Control a high-voltage drone vessel. Draw trails to capture grid territory. Maneuver around bouncing Qix swarms and crawling Sparx sentries on the border. Collect power-ups manually to freeze time, trigger Speed Nitro, or discharge shockwaves!
- **How to Play:** Open `Qix/qix.html` directly in any web browser!
- **Documentation:** See the [Qix README](Qix/README.md).

### 2. 🎲 Backgammon (`Backgammon/Games-Backgammon/`)
A modern, polished version of the traditional board game Backgammon, complete with a clean web interface and interactive board controls.
- **Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Zustand.
- **How to Play:** Run the development server locally to play in your browser.
- **Documentation:** See the [Backgammon README](Backgammon/Games-Backgammon/README.md).

### 3. 🃏 Cribbage (`Cribbage/Games-Cribbage/`)
An interactive Cribbage helper, training, and gameplay application featuring AI-powered assistance.
- **Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4, Zustand, Google Gemini AI API integration (`@google/genai`).
- **How to Play:** Set up your API key and run the development server locally.
- **Documentation:** See the [Cribbage README](Cribbage/Games-Cribbage/README.md).

---

## Local Setup & Development

For **Qix**, no setup is required! Just double-click `Qix/qix.html` or open it in your browser of choice.

For **Backgammon** and **Cribbage**, follow these simple instructions to run them locally:

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Navigate to the project directory:
   ```bash
   cd Backgammon/Games-Backgammon
   # OR
   cd Cribbage/Games-Cribbage
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local address (usually `http://localhost:3000` or `3001`) in your web browser.

*Note: For the Cribbage application, configure your `GEMINI_API_KEY` inside `.env.local` to enable AI coaching features.*

---

## License

This project is open-source under the terms of the [MIT License](LICENSE).
