# 🎮 Reversi Quantum Edition

A modern, flashy web-based Reversi (Othello) game built with TypeScript featuring an AI opponent, stunning animations, and synthesized sound effects.

![Reversi Quantum Edition](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

## ✨ Features

### 🎯 Gameplay
- Classic Reversi/Othello rules
- Play as Black against an AI opponent (White)
- Visual indicators showing all valid moves
- Automatic turn handling when no moves available

### 🤖 AI Opponent
- **Minimax algorithm** with alpha-beta pruning
- **Positional evaluation** - corners are highly valued, adjacent squares are risky
- **Mobility scoring** - considers available moves
- **4 difficulty levels:**
  - Easy (depth 1)
  - Medium (depth 3)
  - Hard (depth 5)
  - Quantum (depth 7)

### 🎨 Visual Effects
- Cyberpunk/futuristic neon theme
- Animated floating background orbs
- Moving grid lines
- **Pulsing cyan indicators** for valid moves
- **3D flip animations** when pieces are captured
- **Particle effects** on captures
- Glowing board with dynamic effects
- Turn indicators with pulse animation
- Last move highlighting

### 🔊 Sound Effects
- Web Audio API synthesized sounds
- Piece placement "pop" sound
- Ascending capture sequences
- AI move confirmation
- Win fanfare / Lose tones
- Hover feedback
- Invalid move buzzer

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/reversi-quantum.git
cd reversi-quantum
```

2. Install dependencies:
```bash
npm install
```

3. Build the TypeScript:
```bash
npm run build
```

4. Start the development server:
```bash
npm start
```

5. Open your browser to `http://localhost:3000`

### Development

Watch mode for TypeScript compilation:
```bash
npm run watch
```

## 🎮 How to Play

1. **You play as Black** (dark pieces) and move first
2. **Click on any glowing cyan dot** to place your piece
3. You must **outflank** opponent pieces (trap them between your pieces)
4. Outflanked pieces **flip** to your color
5. If you can't make a valid move, your turn is skipped
6. Game ends when neither player can move
7. **Player with the most pieces wins!**

## 🛠️ Tech Stack

- **TypeScript** - Type-safe game logic and AI
- **HTML5** - Semantic structure
- **CSS3** - Animations, gradients, and effects
- **Web Audio API** - Synthesized sound effects
- **ES Modules** - Modern JavaScript module system

## 📁 Project Structure

```
reversi-quantum/
├── src/
│   ├── reversi.ts    # Core game logic
│   ├── ai.ts         # AI with minimax algorithm
│   ├── sound.ts      # Sound effect manager
│   └── game.ts       # UI and game controller
├── dist/             # Compiled JavaScript
├── index.html        # Main HTML file
├── styles.css        # All styling and animations
├── package.json
└── tsconfig.json
```

## 🎯 AI Strategy

The AI uses several evaluation techniques:

| Factor | Description |
|--------|-------------|
| **Position Weights** | Corners = 100pts, edges = 10pts, corner-adjacent = -20pts |
| **Mobility** | More available moves = better position |
| **Stability** | Pieces that can't be flipped are valuable |
| **Parity** | Having the last move is advantageous |

## 🎨 Customization

### Change Theme Colors
Edit the CSS variables in `styles.css`:
```css
:root {
    --primary-color: #00f5ff;    /* Cyan glow */
    --secondary-color: #ff00ff;  /* Magenta accents */
    --accent-color: #00ff88;     /* Green highlights */
}
```

### Adjust AI Difficulty
The difficulty dropdown controls the search depth (1-7 levels).

## 📄 License

MIT License - feel free to use this project for learning or building upon!

## 🙏 Acknowledgments

- Classic Reversi/Othello game design
- Cyberpunk aesthetic inspiration
- Web Audio API for browser-based sound synthesis

---

**Enjoy the game! 🎮✨**
