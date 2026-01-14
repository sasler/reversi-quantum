import { ReversiGame, Board, Player, Move, Position } from './reversi.js';

// Positional weights for evaluation (corners are most valuable)
const POSITION_WEIGHTS: number[][] = [
    [100, -20, 10,  5,  5, 10, -20, 100],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [ 10,  -2,  1,  1,  1,  1,  -2,  10],
    [  5,  -2,  1,  0,  0,  1,  -2,   5],
    [  5,  -2,  1,  0,  0,  1,  -2,   5],
    [ 10,  -2,  1,  1,  1,  1,  -2,  10],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [100, -20, 10,  5,  5, 10, -20, 100]
];

// Stable disc detection for corners
const CORNERS: Position[] = [
    { row: 0, col: 0 },
    { row: 0, col: 7 },
    { row: 7, col: 0 },
    { row: 7, col: 7 }
];

export class ReversiAI {
    private game: ReversiGame;
    private maxDepth: number;
    private nodesEvaluated: number;

    constructor(game: ReversiGame, difficulty: number = 3) {
        this.game = game;
        this.maxDepth = difficulty;
        this.nodesEvaluated = 0;
    }

    public setDifficulty(depth: number): void {
        this.maxDepth = Math.max(1, Math.min(8, depth));
    }

    public getBestMove(): Move | null {
        this.nodesEvaluated = 0;
        const board = this.game.getBoard();
        const validMoves = this.game.getValidMovesForBoard(board, 'white');

        if (validMoves.length === 0) return null;
        if (validMoves.length === 1) return validMoves[0];

        let bestMove: Move | null = null;
        let bestScore = -Infinity;

        // Iterative deepening for better move ordering
        for (const move of validMoves) {
            const newBoard = this.game.simulateMove(board, move.row, move.col, 'white');
            if (!newBoard) continue;

            const score = this.minimax(newBoard, this.maxDepth - 1, -Infinity, Infinity, false);
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        console.log(`AI evaluated ${this.nodesEvaluated} positions`);
        return bestMove;
    }

    private minimax(
        board: Board,
        depth: number,
        alpha: number,
        beta: number,
        isMaximizing: boolean
    ): number {
        this.nodesEvaluated++;

        const player: Player = isMaximizing ? 'white' : 'black';
        const validMoves = this.game.getValidMovesForBoard(board, player);

        // Terminal conditions
        if (depth === 0) {
            return this.evaluateBoard(board);
        }

        if (validMoves.length === 0) {
            // Check if opponent has moves
            const opponentMoves = this.game.getValidMovesForBoard(
                board,
                isMaximizing ? 'black' : 'white'
            );
            
            if (opponentMoves.length === 0) {
                // Game over - evaluate final position
                return this.evaluateFinalPosition(board);
            }
            
            // Pass turn to opponent
            return this.minimax(board, depth - 1, alpha, beta, !isMaximizing);
        }

        // Sort moves for better pruning (prioritize corners and edges)
        const sortedMoves = this.sortMoves(validMoves);

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of sortedMoves) {
                const newBoard = this.game.simulateMove(board, move.row, move.col, 'white');
                if (!newBoard) continue;

                const evalScore = this.minimax(newBoard, depth - 1, alpha, beta, false);
                maxEval = Math.max(maxEval, evalScore);
                alpha = Math.max(alpha, evalScore);
                
                if (beta <= alpha) break; // Beta cutoff
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of sortedMoves) {
                const newBoard = this.game.simulateMove(board, move.row, move.col, 'black');
                if (!newBoard) continue;

                const evalScore = this.minimax(newBoard, depth - 1, alpha, beta, true);
                minEval = Math.min(minEval, evalScore);
                beta = Math.min(beta, evalScore);
                
                if (beta <= alpha) break; // Alpha cutoff
            }
            return minEval;
        }
    }

    private sortMoves(moves: Move[]): Move[] {
        return moves.sort((a, b) => {
            const scoreA = POSITION_WEIGHTS[a.row][a.col] + a.flips.length * 2;
            const scoreB = POSITION_WEIGHTS[b.row][b.col] + b.flips.length * 2;
            return scoreB - scoreA;
        });
    }

    private evaluateBoard(board: Board): number {
        let score = 0;
        let whiteCount = 0;
        let blackCount = 0;
        let whiteMobility = 0;
        let blackMobility = 0;

        // Count pieces and positional score
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (board[row][col] === 'white') {
                    whiteCount++;
                    score += POSITION_WEIGHTS[row][col];
                } else if (board[row][col] === 'black') {
                    blackCount++;
                    score -= POSITION_WEIGHTS[row][col];
                }
            }
        }

        // Mobility (number of valid moves)
        whiteMobility = this.game.getValidMovesForBoard(board, 'white').length;
        blackMobility = this.game.getValidMovesForBoard(board, 'black').length;
        score += (whiteMobility - blackMobility) * 5;

        // Corner control bonus
        for (const corner of CORNERS) {
            if (board[corner.row][corner.col] === 'white') {
                score += 50;
            } else if (board[corner.row][corner.col] === 'black') {
                score -= 50;
            }
        }

        // Stability near corners
        score += this.evaluateStability(board);

        // Parity (having the last move is advantageous)
        const totalPieces = whiteCount + blackCount;
        const emptySquares = 64 - totalPieces;
        if (emptySquares < 10) {
            // Late game: piece count matters more
            score += (whiteCount - blackCount) * 10;
        }

        return score;
    }

    private evaluateStability(board: Board): number {
        let score = 0;
        
        // Check edges adjacent to owned corners
        const edgeChecks = [
            { corner: { row: 0, col: 0 }, edges: [{ row: 0, col: 1 }, { row: 1, col: 0 }] },
            { corner: { row: 0, col: 7 }, edges: [{ row: 0, col: 6 }, { row: 1, col: 7 }] },
            { corner: { row: 7, col: 0 }, edges: [{ row: 7, col: 1 }, { row: 6, col: 0 }] },
            { corner: { row: 7, col: 7 }, edges: [{ row: 7, col: 6 }, { row: 6, col: 7 }] }
        ];

        for (const check of edgeChecks) {
            const cornerPiece = board[check.corner.row][check.corner.col];
            if (cornerPiece) {
                for (const edge of check.edges) {
                    if (board[edge.row][edge.col] === cornerPiece) {
                        score += cornerPiece === 'white' ? 10 : -10;
                    }
                }
            }
        }

        return score;
    }

    private evaluateFinalPosition(board: Board): number {
        let whiteCount = 0;
        let blackCount = 0;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (board[row][col] === 'white') whiteCount++;
                else if (board[row][col] === 'black') blackCount++;
            }
        }

        if (whiteCount > blackCount) {
            return 10000 + (whiteCount - blackCount);
        } else if (blackCount > whiteCount) {
            return -10000 - (blackCount - whiteCount);
        }
        return 0;
    }
}
