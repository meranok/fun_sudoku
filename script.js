class SudokuGame {
    constructor() {
        this.board = [];
        this.solution = [];
        this.initialBoard = [];
        this.selectedCell = null;
        this.difficulty = 'easy';
        this.moves = 0;
        this.mistakes = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.moveHistory = [];
        
        this.initializeGame();
        this.setupEventListeners();
    }

    initializeGame() {
        this.generateNewPuzzle();
        this.renderBoard();
        this.startTimer();
    }

    generateNewPuzzle() {
        // Pre-defined puzzles for different difficulties
        const puzzles = {
            easy: {
                board: [
                    [5,3,0,0,7,0,0,0,0],
                    [6,0,0,1,9,5,0,0,0],
                    [0,9,8,0,0,0,0,6,0],
                    [8,0,0,0,6,0,0,0,3],
                    [4,0,0,8,0,3,0,0,1],
                    [7,0,0,0,2,0,0,0,6],
                    [0,6,0,0,0,0,2,8,0],
                    [0,0,0,4,1,9,0,0,5],
                    [0,0,0,0,8,0,0,7,9]
                ],
                solution: [
                    [5,3,4,6,7,8,9,1,2],
                    [6,7,2,1,9,5,3,4,8],
                    [1,9,8,3,4,2,5,6,7],
                    [8,5,9,7,6,1,4,2,3],
                    [4,2,6,8,5,3,7,9,1],
                    [7,1,3,9,2,4,8,5,6],
                    [9,6,1,5,3,7,2,8,4],
                    [2,8,7,4,1,9,6,3,5],
                    [3,4,5,2,8,6,1,7,9]
                ]
            },
            medium: {
                board: [
                    [0,0,0,2,6,0,7,0,1],
                    [6,8,0,0,7,0,0,9,0],
                    [1,9,0,0,0,4,5,0,0],
                    [8,2,0,1,0,0,0,4,0],
                    [0,0,4,6,0,2,9,0,0],
                    [0,5,0,0,0,3,0,2,8],
                    [0,0,9,3,0,0,0,7,4],
                    [0,4,0,0,5,0,0,3,6],
                    [7,0,3,0,1,8,0,0,0]
                ],
                solution: [
                    [4,3,5,2,6,9,7,8,1],
                    [6,8,2,5,7,1,4,9,3],
                    [1,9,7,8,3,4,5,6,2],
                    [8,2,6,1,9,5,3,4,7],
                    [3,7,4,6,8,2,9,1,5],
                    [9,5,1,7,4,3,6,2,8],
                    [5,1,9,3,2,6,8,7,4],
                    [2,4,8,5,1,7,1,3,6],
                    [7,6,3,4,1,8,2,5,9]
                ]
            },
            hard: {
                board: [
                    [0,2,0,6,0,8,0,0,0],
                    [5,8,0,0,0,9,7,0,0],
                    [0,0,0,0,4,0,0,1,0],
                    [3,7,0,2,0,0,0,6,0],
                    [0,0,0,0,9,0,0,0,0],
                    [0,5,0,0,0,3,0,9,2],
                    [0,1,0,0,6,0,0,0,0],
                    [0,0,5,8,0,0,0,3,9],
                    [0,0,0,1,0,4,0,2,0]
                ],
                solution: [
                    [1,2,3,6,7,8,9,4,5],
                    [5,8,4,3,1,9,7,2,6],
                    [7,6,9,5,4,2,3,1,8],
                    [3,7,8,2,5,1,4,6,9],
                    [2,9,6,4,9,7,5,8,1],
                    [4,5,1,7,8,3,6,9,2],
                    [9,1,2,3,6,5,8,7,4],
                    [6,4,5,8,2,7,1,3,9],
                    [8,3,7,1,9,4,2,5,6]
                ]
            }
        };

        const selectedPuzzle = puzzles[this.difficulty];
        this.board = JSON.parse(JSON.stringify(selectedPuzzle.board));
        this.solution = JSON.parse(JSON.stringify(selectedPuzzle.solution));
        this.initialBoard = JSON.parse(JSON.stringify(selectedPuzzle.board));
        
        // Reset game state
        this.moves = 0;
        this.mistakes = 0;
        this.moveHistory = [];
        this.updateStats();
    }

    renderBoard() {
        const grid = document.getElementById('sudoku-grid');
        grid.innerHTML = '';
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                
                // Add data attributes for row and column
                cell.setAttribute('data-row', row);
                cell.setAttribute('data-col', col);
                
                const value = this.board[row][col];
                if (value !== 0) {
                    cell.textContent = value;
                    if (this.initialBoard[row][col] !== 0) {
                        cell.classList.add('given');
                    } else {
                        cell.classList.add('user-input');
                    }
                }
                
                // Check if this cell is selected
                if (this.selectedCell && 
                    this.selectedCell.row === row && 
                    this.selectedCell.col === col) {
                    cell.classList.add('selected');
                }
                
                // Check for conflicts
                if (this.hasConflict(row, col, value)) {
                    cell.classList.add('conflict');
                }
                
                cell.addEventListener('click', () => this.selectCell(row, col));
                grid.appendChild(cell);
            }
        }
    }

    hasConflict(row, col, value) {
        if (value === 0) return false;
        
        // Check row
        for (let c = 0; c < 9; c++) {
            if (c !== col && this.board[row][c] === value) {
                return true;
            }
        }
        
        // Check column
        for (let r = 0; r < 9; r++) {
            if (r !== row && this.board[r][col] === value) {
                return true;
            }
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (r !== row && c !== col && this.board[r][c] === value) {
                    return true;
                }
            }
        }
        
        return false;
    }

    selectCell(row, col) {
        this.selectedCell = { row, col };
        this.renderBoard();
    }

    inputNumber(number) {
        if (!this.selectedCell) {
            this.showMessage('Please select a cell first!', 'error');
            return;
        }
        
        const { row, col } = this.selectedCell;
        
        // Check if this is a given number (can't change)
        if (this.initialBoard[row][col] !== 0) {
            this.showMessage('You cannot change the initial numbers!', 'error');
            return;
        }
        
        // Save current state for undo
        const currentValue = this.board[row][col];
        this.moveHistory.push({
            row, col,
            oldValue: currentValue,
            newValue: number
        });
        
        // Update the board
        this.board[row][col] = number;
        this.moves++;
        
        // Check if it's a mistake
        if (number !== 0 && number !== this.solution[row][col]) {
            this.mistakes++;
            this.showMessage('Oops! That\'s not correct.', 'error');
        }
        
        // Check if the game is complete
        if (this.isGameComplete()) {
            this.showMessage('Congratulations! You solved it! 🎉', 'success');
            clearInterval(this.timerInterval);
        }
        
        this.updateStats();
        this.renderBoard();
    }

    clearCell() {
        if (!this.selectedCell) {
            this.showMessage('Please select a cell first!', 'error');
            return;
        }
        
        const { row, col } = this.selectedCell;
        
        // Check if this is a given number (can't change)
        if (this.initialBoard[row][col] !== 0) {
            this.showMessage('You cannot change the initial numbers!', 'error');
            return;
        }
        
        // Save current state for undo
        const currentValue = this.board[row][col];
        if (currentValue !== 0) {
            this.moveHistory.push({
                row, col,
                oldValue: currentValue,
                newValue: 0
            });
            
            this.board[row][col] = 0;
            this.moves++;
            this.updateStats();
            this.renderBoard();
        }
    }

    undo() {
        if (this.moveHistory.length === 0) {
            this.showMessage('Nothing to undo!', 'error');
            return;
        }
        
        const lastMove = this.moveHistory.pop();
        this.board[lastMove.row][lastMove.col] = lastMove.oldValue;
        this.moves++;
        this.renderBoard();
    }

    getHint() {
        if (!this.selectedCell) {
            this.showMessage('Select a cell to get a hint!', 'error');
            return;
        }
        
        const { row, col } = this.selectedCell;
        
        // Check if this is a given number
        if (this.initialBoard[row][col] !== 0) {
            this.showMessage('This cell already has a given number!', 'error');
            return;
        }
        
        // Save current state for undo
        const currentValue = this.board[row][col];
        this.moveHistory.push({
            row, col,
            oldValue: currentValue,
            newValue: this.solution[row][col]
        });
        
        // Show hint
        this.board[row][col] = this.solution[row][col];
        this.moves++;
        this.renderBoard();
        this.showMessage('Here\'s a hint!', 'success');
    }

    checkSolution() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] !== this.solution[row][col]) {
                    this.showMessage('Your solution is not correct yet. Keep trying!', 'error');
                    return;
                }
            }
        }
        this.showMessage('Perfect! You solved it! 🎉', 'success');
        clearInterval(this.timerInterval);
    }

    solvePuzzle() {
        if (confirm('Are you sure you want to see the solution?')) {
            this.board = JSON.parse(JSON.stringify(this.solution));
            this.renderBoard();
            this.showMessage('Here\'s the solution!', 'success');
        }
    }

    isGameComplete() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] !== this.solution[row][col]) {
                    return false;
                }
            }
        }
        return true;
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timer = 0;
        this.updateTimer();
        
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }

    updateTimer() {
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        const timerElement = document.getElementById('timer');
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateStats() {
        document.getElementById('moveCounter').textContent = this.moves;
        document.getElementById('mistakeCounter').textContent = this.mistakes;
    }

    showMessage(text, type) {
        const messageElement = document.getElementById('message');
        messageElement.textContent = text;
        messageElement.className = `message ${type}`;
        messageElement.classList.remove('hidden');
        
        setTimeout(() => {
            messageElement.classList.add('hidden');
        }, 3000);
    }

    setupEventListeners() {
        // Number pad buttons
        document.querySelectorAll('.num-btn').forEach(btn => {
            if (!btn.classList.contains('clear-btn')) {
                btn.addEventListener('click', () => {
                    this.inputNumber(parseInt(btn.textContent));
                });
            }
        });
        
        // Clear button
        document.querySelector('.clear-btn').addEventListener('click', () => {
            this.clearCell();
        });
        
        // New game button
        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.generateNewPuzzle();
            this.renderBoard();
            this.startTimer();
            this.showMessage('New game started!', 'success');
        });
        
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.difficulty = e.target.dataset.difficulty;
                this.generateNewPuzzle();
                this.renderBoard();
                this.startTimer();
                this.showMessage(`Switched to ${this.difficulty} mode!`, 'success');
            });
        });
        
        // Special features
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('hintBtn').addEventListener('click', () => this.getHint());
        document.getElementById('checkBtn').addEventListener('click', () => this.checkSolution());
        document.getElementById('solveBtn').addEventListener('click', () => this.solvePuzzle());
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key >= '1' && e.key <= '9') {
                this.inputNumber(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                this.clearCell();
            } else if (e.key === 'z' && e.ctrlKey) {
                e.preventDefault();
                this.undo();
            }
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});