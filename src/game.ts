import { ReversiGame, Move, Position, Player } from './reversi.js';
import { ReversiAI } from './ai.js';
import { SoundManager } from './sound.js';

class ReversiUI {
    private game: ReversiGame;
    private ai: ReversiAI;
    private sound: SoundManager;
    private boardElement: HTMLElement;
    private cells: HTMLElement[][] = [];
    private isPlayerTurn: boolean = true;
    private isAnimating: boolean = false;
    private lastMove: Position | null = null;

    constructor() {
        this.game = new ReversiGame();
        this.ai = new ReversiAI(this.game, 3);
        this.sound = new SoundManager();
        this.boardElement = document.getElementById('board')!;
        
        this.initializeBoard();
        this.bindEvents();
        this.updateDisplay();
        
        // Play start sound after a short delay
        setTimeout(() => this.sound.playGameStart(), 500);
    }

    private initializeBoard(): void {
        this.boardElement.innerHTML = '';
        this.cells = [];

        for (let row = 0; row < 8; row++) {
            this.cells[row] = [];
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row.toString();
                cell.dataset.col = col.toString();
                
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                cell.addEventListener('mouseenter', () => this.handleCellHover(row, col));
                
                this.boardElement.appendChild(cell);
                this.cells[row][col] = cell;
            }
        }
    }

    private bindEvents(): void {
        document.getElementById('new-game')!.addEventListener('click', () => this.newGame());
        document.getElementById('play-again')!.addEventListener('click', () => this.newGame());
        document.getElementById('toggle-sound')!.addEventListener('click', () => this.toggleSound());
        document.getElementById('difficulty')!.addEventListener('change', (e) => {
            const difficulty = parseInt((e.target as HTMLSelectElement).value);
            this.ai.setDifficulty(difficulty);
        });
    }

    private toggleSound(): void {
        const enabled = this.sound.toggle();
        const icon = document.getElementById('sound-icon')!;
        icon.textContent = enabled ? '🔊' : '🔇';
    }

    private newGame(): void {
        this.game.reset();
        this.isPlayerTurn = true;
        this.lastMove = null;
        this.hideMessage();
        this.updateDisplay();
        this.sound.playGameStart();
    }

    private handleCellHover(row: number, col: number): void {
        if (!this.isPlayerTurn || this.isAnimating) return;
        
        if (this.game.isValidMove(row, col)) {
            this.sound.playHover();
        }
    }

    private async handleCellClick(row: number, col: number): Promise<void> {
        if (!this.isPlayerTurn || this.isAnimating || this.game.isGameOver()) return;

        if (!this.game.isValidMove(row, col)) {
            this.sound.playInvalidMove();
            this.shakeCell(row, col);
            return;
        }

        // Player move
        const move = this.game.makeMove(row, col);
        if (move) {
            await this.animateMove(move, 'black');
            this.lastMove = { row, col };
            this.updateDisplay();

            if (this.game.isGameOver()) {
                this.endGame();
                return;
            }

            // Check if it's still player's turn (opponent has no moves)
            if (this.game.getCurrentPlayer() === 'black') {
                this.sound.playSkipTurn();
                this.showThinking();
                setTimeout(() => {
                    this.hideThinking();
                    this.updateDisplay();
                }, 1000);
                return;
            }

            // AI turn
            this.isPlayerTurn = false;
            await this.aiTurn();
        }
    }

    private async aiTurn(): Promise<void> {
        this.showThinking();
        
        // Add delay for dramatic effect
        await this.delay(800);
        
        const aiMove = this.ai.getBestMove();
        
        if (aiMove) {
            const move = this.game.makeMove(aiMove.row, aiMove.col);
            if (move) {
                this.hideThinking();
                this.sound.playAIMove();
                await this.animateMove(move, 'white');
                this.lastMove = { row: aiMove.row, col: aiMove.col };
                this.updateDisplay();
            }
        } else {
            this.hideThinking();
            this.sound.playSkipTurn();
        }

        if (this.game.isGameOver()) {
            this.endGame();
            return;
        }

        // Check if AI needs to move again (player has no moves)
        if (this.game.getCurrentPlayer() === 'white') {
            this.sound.playSkipTurn();
            await this.delay(1000);
            await this.aiTurn();
        } else {
            this.isPlayerTurn = true;
            this.updateDisplay();
        }
    }

    private async animateMove(move: Move, player: Player): Promise<void> {
        this.isAnimating = true;
        const cell = this.cells[move.row][move.col];
        
        // Place piece animation
        const piece = document.createElement('div');
        piece.className = `piece ${player} placing`;
        cell.appendChild(piece);
        this.sound.playPlace();
        
        await this.delay(400);

        // Flip captured pieces with staggered animation
        if (move.flips.length > 0) {
            this.sound.playCapture();
            
            for (let i = 0; i < move.flips.length; i++) {
                const flip = move.flips[i];
                setTimeout(() => {
                    this.flipPiece(flip.row, flip.col, player);
                    this.createParticles(flip.row, flip.col, player);
                }, i * 100);
            }
            
            await this.delay(move.flips.length * 100 + 600);
        }

        this.isAnimating = false;
    }

    private flipPiece(row: number, col: number, newPlayer: Player): void {
        const cell = this.cells[row][col];
        const piece = cell.querySelector('.piece');
        
        if (piece) {
            piece.classList.add('flipping', 'captured');
            this.sound.playFlip();
            
            setTimeout(() => {
                piece.classList.remove('black', 'white');
                piece.classList.add(newPlayer);
            }, 300);
            
            setTimeout(() => {
                piece.classList.remove('flipping', 'captured');
            }, 600);
        }
    }

    private createParticles(row: number, col: number, player: Player): void {
        const cell = this.cells[row][col];
        const rect = cell.getBoundingClientRect();
        const color = player === 'white' ? '#00f5ff' : '#ff00ff';
        
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.backgroundColor = color;
            particle.style.left = `${rect.left + rect.width / 2}px`;
            particle.style.top = `${rect.top + rect.height / 2}px`;
            
            const angle = (i / 8) * Math.PI * 2;
            const distance = 30 + Math.random() * 20;
            particle.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
            particle.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);
            
            document.body.appendChild(particle);
            
            setTimeout(() => particle.remove(), 800);
        }
    }

    private shakeCell(row: number, col: number): void {
        const cell = this.cells[row][col];
        cell.style.animation = 'none';
        cell.offsetHeight; // Trigger reflow
        cell.style.animation = 'shake 0.3s ease-out';
        
        setTimeout(() => {
            cell.style.animation = '';
        }, 300);
    }

    private updateDisplay(): void {
        const state = this.game.getState();
        
        // Update scores
        document.getElementById('black-score')!.textContent = state.blackScore.toString();
        document.getElementById('white-score')!.textContent = state.whiteScore.toString();
        
        // Update turn indicators
        const blackTurn = document.getElementById('black-turn')!;
        const whiteTurn = document.getElementById('white-turn')!;
        const blackScore = document.querySelector('.black-score')!;
        const whiteScore = document.querySelector('.white-score')!;
        
        if (state.currentPlayer === 'black' && !state.gameOver) {
            blackTurn.classList.add('active');
            whiteTurn.classList.remove('active');
            blackScore.classList.add('active');
            whiteScore.classList.remove('active');
        } else if (state.currentPlayer === 'white' && !state.gameOver) {
            blackTurn.classList.remove('active');
            whiteTurn.classList.add('active');
            blackScore.classList.remove('active');
            whiteScore.classList.add('active');
        } else {
            blackTurn.classList.remove('active');
            whiteTurn.classList.remove('active');
        }
        
        // Update board
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const cell = this.cells[row][col];
                const cellState = state.board[row][col];
                
                // Clear valid move indicator
                cell.classList.remove('valid-move', 'last-move');
                
                // Highlight last move
                if (this.lastMove && this.lastMove.row === row && this.lastMove.col === col) {
                    cell.classList.add('last-move');
                }
                
                // Update piece if not already correct
                const existingPiece = cell.querySelector('.piece');
                
                if (cellState === null) {
                    if (existingPiece) {
                        existingPiece.remove();
                    }
                } else if (!existingPiece) {
                    // Add piece without animation (for initial setup or board reconstruction)
                    const piece = document.createElement('div');
                    piece.className = `piece ${cellState}`;
                    cell.appendChild(piece);
                }
            }
        }
        
        // Show valid moves for current player (only when it's player's turn)
        if (this.isPlayerTurn && !state.gameOver && state.currentPlayer === 'black') {
            for (const move of state.validMoves) {
                this.cells[move.row][move.col].classList.add('valid-move');
            }
        }
    }

    private endGame(): void {
        const winner = this.game.getWinner();
        const state = this.game.getState();
        
        let title = '';
        let message = '';
        const messageBox = document.querySelector('.message-box')!;
        messageBox.classList.remove('win', 'lose');
        
        if (winner === 'black') {
            title = '🎉 VICTORY!';
            message = `You dominated with ${state.blackScore} pieces!`;
            messageBox.classList.add('win');
            this.sound.playWin();
        } else if (winner === 'white') {
            title = '💀 DEFEAT';
            message = `AI conquered with ${state.whiteScore} pieces.`;
            messageBox.classList.add('lose');
            this.sound.playLose();
        } else {
            title = '🤝 TIE GAME';
            message = `Both players finished with ${state.blackScore} pieces.`;
            this.sound.playTie();
        }
        
        document.getElementById('message-title')!.textContent = title;
        document.getElementById('message-text')!.textContent = message;
        this.showMessage();
    }

    private showMessage(): void {
        document.getElementById('message-overlay')!.classList.add('active');
    }

    private hideMessage(): void {
        document.getElementById('message-overlay')!.classList.remove('active');
    }

    private showThinking(): void {
        document.getElementById('thinking')!.classList.add('active');
    }

    private hideThinking(): void {
        document.getElementById('thinking')!.classList.remove('active');
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Add shake animation to styles dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-5px); }
        40% { transform: translateX(5px); }
        60% { transform: translateX(-5px); }
        80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(shakeStyle);

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ReversiUI();
});
