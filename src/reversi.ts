// Reversi Game Types
export type Player = 'black' | 'white';
export type CellState = Player | null;
export type Board = CellState[][];

export interface Position {
    row: number;
    col: number;
}

export interface Move extends Position {
    flips: Position[];
}

export interface GameState {
    board: Board;
    currentPlayer: Player;
    gameOver: boolean;
    winner: Player | 'tie' | null;
    blackScore: number;
    whiteScore: number;
    validMoves: Move[];
    lastMove: Position | null;
}

// Direction vectors for checking flips
const DIRECTIONS: Position[] = [
    { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
    { row: 0, col: -1 },                        { row: 0, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 0 },  { row: 1, col: 1 }
];

export class ReversiGame {
    private board: Board;
    private currentPlayer: Player;
    private gameOver: boolean;
    private winner: Player | 'tie' | null;

    constructor() {
        this.board = this.createEmptyBoard();
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.winner = null;
        this.initializeBoard();
    }

    private createEmptyBoard(): Board {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    private initializeBoard(): void {
        // Set up initial 4 pieces in the center
        this.board[3][3] = 'white';
        this.board[3][4] = 'black';
        this.board[4][3] = 'black';
        this.board[4][4] = 'white';
    }

    public reset(): void {
        this.board = this.createEmptyBoard();
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.winner = null;
        this.initializeBoard();
    }

    public getState(): GameState {
        const scores = this.calculateScores();
        return {
            board: this.board.map(row => [...row]),
            currentPlayer: this.currentPlayer,
            gameOver: this.gameOver,
            winner: this.winner,
            blackScore: scores.black,
            whiteScore: scores.white,
            validMoves: this.getValidMoves(this.currentPlayer),
            lastMove: null
        };
    }

    public getBoard(): Board {
        return this.board.map(row => [...row]);
    }

    public getCurrentPlayer(): Player {
        return this.currentPlayer;
    }

    public isGameOver(): boolean {
        return this.gameOver;
    }

    public getWinner(): Player | 'tie' | null {
        return this.winner;
    }

    private calculateScores(): { black: number; white: number } {
        let black = 0;
        let white = 0;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board[row][col] === 'black') black++;
                else if (this.board[row][col] === 'white') white++;
            }
        }
        return { black, white };
    }

    private isValidPosition(row: number, col: number): boolean {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    private getOpponent(player: Player): Player {
        return player === 'black' ? 'white' : 'black';
    }

    public getFlipsForMove(row: number, col: number, player: Player): Position[] {
        if (this.board[row][col] !== null) return [];

        const opponent = this.getOpponent(player);
        const allFlips: Position[] = [];

        for (const dir of DIRECTIONS) {
            const flips: Position[] = [];
            let r = row + dir.row;
            let c = col + dir.col;

            // Find opponent pieces in this direction
            while (this.isValidPosition(r, c) && this.board[r][c] === opponent) {
                flips.push({ row: r, col: c });
                r += dir.row;
                c += dir.col;
            }

            // If we found opponent pieces and ended on our own piece, these can be flipped
            if (flips.length > 0 && this.isValidPosition(r, c) && this.board[r][c] === player) {
                allFlips.push(...flips);
            }
        }

        return allFlips;
    }

    public getValidMoves(player: Player): Move[] {
        const moves: Move[] = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const flips = this.getFlipsForMove(row, col, player);
                if (flips.length > 0) {
                    moves.push({ row, col, flips });
                }
            }
        }
        return moves;
    }

    public isValidMove(row: number, col: number): boolean {
        return this.getFlipsForMove(row, col, this.currentPlayer).length > 0;
    }

    public makeMove(row: number, col: number): Move | null {
        if (this.gameOver) return null;

        const flips = this.getFlipsForMove(row, col, this.currentPlayer);
        if (flips.length === 0) return null;

        // Place the piece
        this.board[row][col] = this.currentPlayer;

        // Flip captured pieces
        for (const flip of flips) {
            this.board[flip.row][flip.col] = this.currentPlayer;
        }

        const move: Move = { row, col, flips };

        // Switch to opponent
        this.switchPlayer();

        return move;
    }

    private switchPlayer(): void {
        const opponent = this.getOpponent(this.currentPlayer);
        
        // Check if opponent has valid moves
        if (this.getValidMoves(opponent).length > 0) {
            this.currentPlayer = opponent;
            return;
        }

        // Opponent has no moves, check if current player has moves
        if (this.getValidMoves(this.currentPlayer).length > 0) {
            // Current player keeps their turn
            return;
        }

        // Neither player has moves - game over
        this.endGame();
    }

    private endGame(): void {
        this.gameOver = true;
        const scores = this.calculateScores();
        if (scores.black > scores.white) {
            this.winner = 'black';
        } else if (scores.white > scores.black) {
            this.winner = 'white';
        } else {
            this.winner = 'tie';
        }
    }

    // For AI: make a move and return new board state without modifying current game
    public simulateMove(board: Board, row: number, col: number, player: Player): Board | null {
        const newBoard = board.map(r => [...r]);
        const opponent = this.getOpponent(player);
        const flips: Position[] = [];

        for (const dir of DIRECTIONS) {
            const dirFlips: Position[] = [];
            let r = row + dir.row;
            let c = col + dir.col;

            while (this.isValidPosition(r, c) && newBoard[r][c] === opponent) {
                dirFlips.push({ row: r, col: c });
                r += dir.row;
                c += dir.col;
            }

            if (dirFlips.length > 0 && this.isValidPosition(r, c) && newBoard[r][c] === player) {
                flips.push(...dirFlips);
            }
        }

        if (flips.length === 0) return null;

        newBoard[row][col] = player;
        for (const flip of flips) {
            newBoard[flip.row][flip.col] = player;
        }

        return newBoard;
    }

    public getValidMovesForBoard(board: Board, player: Player): Move[] {
        const moves: Move[] = [];
        const opponent = this.getOpponent(player);

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (board[row][col] !== null) continue;

                const flips: Position[] = [];
                for (const dir of DIRECTIONS) {
                    const dirFlips: Position[] = [];
                    let r = row + dir.row;
                    let c = col + dir.col;

                    while (this.isValidPosition(r, c) && board[r][c] === opponent) {
                        dirFlips.push({ row: r, col: c });
                        r += dir.row;
                        c += dir.col;
                    }

                    if (dirFlips.length > 0 && this.isValidPosition(r, c) && board[r][c] === player) {
                        flips.push(...dirFlips);
                    }
                }

                if (flips.length > 0) {
                    moves.push({ row, col, flips });
                }
            }
        }
        return moves;
    }
}
