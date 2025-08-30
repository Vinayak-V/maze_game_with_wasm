class MazeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.mazeGenerator = null;
        this.mazeData = [];
        this.solutionData = [];
        this.mazeWidth = 0;
        this.mazeHeight = 0;
        this.cellSize = 0;
        
        this.player = { x: 1, y: 1 };
        this.moves = 0;
        this.startTime = Date.now();
        this.gameRunning = false;
        this.showSolution = false;
        
        this.difficulty = 'medium';
        this.difficultySettings = {
            easy: { width: 25, height: 25 },
            medium: { width: 35, height: 35 },
            hard: { width: 45, height: 45 }
        };
        
        this.colors = {
            wall: '#2c3e50',
            path: '#ecf0f1',
            player: '#2ecc71',
            exit: '#e74c3c',
            solution: '#f39c12'
        };
        
        this.init();
    }
    
    async init() {
        try {
            // Load WASM module
            const Module = await this.loadWasmModule();
            this.mazeGenerator = new Module.MazeGenerator();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Start first game
            this.newGame();
            
        } catch (error) {
            console.error('Failed to load WASM module:', error);
            this.showError('Failed to load game engine. Please refresh the page.');
        }
    }
    
    async loadWasmModule() {
        return new Promise((resolve, reject) => {
            // For development, we'll use a mock implementation
            // In production, this would load the actual WASM file
            const mockModule = {
                MazeGenerator: class MockMazeGenerator {
                    constructor() {
                        this.width = 0;
                        this.height = 0;
                        this.maze = [];
                    }
                    
                    generateMaze(w, h, difficulty) {
                        this.width = w;
                        this.height = h;
                        this.maze = this.generateMockMaze(w, h, difficulty);
                    }
                    
                                         generateMockMaze(w, h, difficulty) {
                         // Create a proper maze with guaranteed path to exit
                         const maze = Array(h).fill().map(() => Array(w).fill(1));
                         
                         // Use depth-first search to create a connected maze
                         const stack = [];
                         const visited = Array(h).fill().map(() => Array(w).fill(false));
                         
                         // Start from (1, 1)
                         stack.push([1, 1]);
                         visited[1][1] = true;
                         maze[1][1] = 0;
                         
                         // Direction arrays: [up, right, down, left]
                         const dx = [0, 1, 0, -1];
                         const dy = [-1, 0, 1, 0];
                         
                         while (stack.length > 0) {
                             const [x, y] = stack[stack.length - 1];
                             
                             // Get unvisited neighbors
                             const neighbors = [];
                             for (let i = 0; i < 4; i++) {
                                 const nx = x + dx[i] * 2;
                                 const ny = y + dy[i] * 2;
                                 
                                 if (nx > 0 && nx < w - 1 && ny > 0 && ny < h - 1 && !visited[ny][nx]) {
                                     neighbors.push([nx, ny, i]);
                                 }
                             }
                             
                             if (neighbors.length > 0) {
                                 // Choose random neighbor
                                 const [nx, ny, dir] = neighbors[Math.floor(Math.random() * neighbors.length)];
                                 
                                 // Remove wall between current and neighbor
                                 maze[y + dy[dir]][x + dx[dir]] = 0;
                                 
                                 // Mark neighbor as visited and add to stack
                                 visited[ny][nx] = true;
                                 maze[ny][nx] = 0;
                                 stack.push([nx, ny]);
                             } else {
                                 // Backtrack
                                 stack.pop();
                             }
                         }
                         
                         // Ensure start and end are accessible
                         maze[1][1] = 0;
                         maze[h - 2][w - 2] = 0;
                         
                         // Create a guaranteed path from start to end
                         this.createGuaranteedPath(maze, w, h);
                         
                         // Add some random walls based on difficulty (but ensure path remains)
                         if (difficulty > 1) {
                             const extraWalls = Math.floor((difficulty - 1) * (w * h) / 40);
                             for (let i = 0; i < extraWalls; i++) {
                                 const x = Math.floor(Math.random() * (w - 2)) + 1;
                                 const y = Math.floor(Math.random() * (h - 2)) + 1;
                                 
                                 // Only add wall if it doesn't block the path completely
                                 if (maze[y][x] === 0 && !this.isCriticalPath(maze, x, y, w, h)) {
                                     maze[y][x] = 1;
                                 }
                             }
                         }
                         
                         return maze;
                     }
                     
                     isCriticalPath(maze, x, y, w, h) {
                         // Check if removing this path would disconnect start from end
                         const tempMaze = maze.map(row => [...row]);
                         tempMaze[y][x] = 1;
                         
                         // Simple connectivity check - if we can't reach end from start, it's critical
                         const visited = Array(h).fill().map(() => Array(w).fill(false));
                         const stack = [[1, 1]];
                         visited[1][1] = true;
                         
                         while (stack.length > 0) {
                             const [cx, cy] = stack.pop();
                             
                             if (cx === w - 2 && cy === h - 2) {
                                 return false; // Path still exists
                             }
                             
                             const dx = [0, 1, 0, -1];
                             const dy = [-1, 0, 1, 0];
                             
                             for (let i = 0; i < 4; i++) {
                                 const nx = cx + dx[i];
                                 const ny = cy + dy[i];
                                 
                                 if (nx >= 0 && nx < w && ny >= 0 && ny < h && 
                                     !visited[ny][nx] && tempMaze[ny][nx] === 0) {
                                     visited[ny][nx] = true;
                                     stack.push([nx, ny]);
                                 }
                             }
                         }
                         
                         return true; // This path is critical
                     }
                     
                     createGuaranteedPath(maze, w, h) {
                         // Create a simple path from start to end if they're not connected
                         const visited = Array(h).fill().map(() => Array(w).fill(false));
                         const stack = [[1, 1]];
                         visited[1][1] = true;
                         
                         // DFS to see if end is reachable
                         while (stack.length > 0) {
                             const [x, y] = stack.pop();
                             
                             if (x === w - 2 && y === h - 2) {
                                 return; // Path already exists
                             }
                             
                             const dx = [0, 1, 0, -1];
                             const dy = [-1, 0, 1, 0];
                             
                             for (let i = 0; i < 4; i++) {
                                 const nx = x + dx[i];
                                 const ny = y + dy[i];
                                 
                                 if (nx >= 0 && nx < w && ny >= 0 && ny < h && 
                                     !visited[ny][nx] && maze[ny][nx] === 0) {
                                     visited[ny][nx] = true;
                                     stack.push([nx, ny]);
                                 }
                             }
                         }
                         
                         // If no path exists, create one
                         console.log("Creating guaranteed path to exit...");
                         let x = 1, y = 1;
                         
                         // Move right until we're close to the end
                         while (x < w - 3) {
                             maze[y][x + 1] = 0;
                             x++;
                         }
                         
                         // Move down to reach the end
                         while (y < h - 2) {
                             maze[y + 1][x] = 0;
                             y++;
                         }
                         
                         // Move right to the exit
                         maze[y][x + 1] = 0;
                         
                         // Verify the path was created
                         console.log(`Created path from (1,1) to (${w-2},${h-2})`);
                     }
                    
                    getMazeData() {
                        return this.maze.flat();
                    }
                    
                                         getSolution() {
                         // Use breadth-first search to find optimal path
                         const solution = Array(this.width * this.height).fill(0);
                         const visited = Array(this.height).fill().map(() => Array(this.width).fill(false));
                         const parent = Array(this.height).fill().map(() => Array(this.width).fill(null));
                         
                         const queue = [[1, 1]];
                         visited[1][1] = true;
                         
                         // BFS to find path
                         while (queue.length > 0) {
                             const [x, y] = queue.shift();
                             
                             if (x === this.width - 2 && y === this.height - 2) {
                                 // Reconstruct path
                                 let current = [x, y];
                                 while (current) {
                                     const [cx, cy] = current;
                                     solution[cy * this.width + cx] = 1;
                                     current = parent[cy][cx];
                                 }
                                 break;
                             }
                             
                             // Check all 4 directions
                             const dx = [0, 1, 0, -1];
                             const dy = [-1, 0, 1, 0];
                             
                             for (let i = 0; i < 4; i++) {
                                 const nx = x + dx[i];
                                 const ny = y + dy[i];
                                 
                                 if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height &&
                                     !visited[ny][nx] && this.maze[ny][nx] === 0) {
                                     visited[ny][nx] = true;
                                     parent[ny][nx] = [x, y];
                                     queue.push([nx, ny]);
                                 }
                             }
                         }
                         
                         // Verify solution was found
                         const solutionLength = solution.filter(x => x === 1).length;
                         if (solutionLength === 0) {
                             console.warn("No solution path found! Creating fallback path...");
                             // Create a simple fallback path
                             let x = 1, y = 1;
                             solution[y * this.width + x] = 1;
                             
                             // Simple path to exit
                             while (x < this.width - 2) {
                                 x++;
                                 solution[y * this.width + x] = 1;
                             }
                             while (y < this.height - 2) {
                                 y++;
                                 solution[y * this.width + x] = 1;
                             }
                         } else {
                             console.log(`Solution path found with ${solutionLength} cells`);
                         }
                         
                         return solution;
                     }
                    
                    getWidth() { return this.width; }
                    getHeight() { return this.height; }
                    isValidMove(x, y) { return this.maze[y] && this.maze[y][x] === 0; }
                    isWall(x, y) { return this.maze[y] && this.maze[y][x] === 1; }
                    isExit(x, y) { return x === this.width - 2 && y === this.height - 2; }
                }
            };
            
            resolve(mockModule);
        });
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Button controls
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('solveBtn').addEventListener('click', () => this.toggleSolution());
        
        // Difficulty selector
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.newGame();
        });
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning) return;
        
        let newX = this.player.x;
        let newY = this.player.y;
        
        switch (e.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
                newY--;
                break;
            case 's':
            case 'arrowdown':
                newY++;
                break;
            case 'a':
            case 'arrowleft':
                newX--;
                break;
            case 'd':
            case 'arrowright':
                newX++;
                break;
            default:
                return;
        }
        
        e.preventDefault();
        this.movePlayer(newX, newY);
    }
    
    movePlayer(newX, newY) {
        if (this.mazeGenerator.isValidMove(newX, newY)) {
            this.player.x = newX;
            this.player.y = newY;
            this.moves++;
            this.updateUI();
            this.render();
            
            // Check if player reached exit
            if (this.mazeGenerator.isExit(newX, newY)) {
                this.gameWon();
            }
        }
    }
    
    newGame() {
        const settings = this.difficultySettings[this.difficulty];
        this.mazeWidth = settings.width;
        this.mazeHeight = settings.height;
        this.cellSize = Math.min(
            this.canvas.width / this.mazeWidth,
            this.canvas.height / this.mazeHeight
        );
        
        // Generate new maze
        this.mazeGenerator.generateMaze(this.mazeWidth, this.mazeHeight, 
            this.difficulty === 'easy' ? 1 : this.difficulty === 'medium' ? 2 : 3);
        
        this.mazeData = this.mazeGenerator.getMazeData();
        this.solutionData = this.mazeGenerator.getSolution();
        
        // Debug: Verify maze has a path
        console.log(`Generated ${this.difficulty} maze: ${this.mazeWidth}x${this.mazeHeight}`);
        console.log(`Maze data length: ${this.mazeData.length}`);
        console.log(`Solution path length: ${this.solutionData.filter(x => x === 1).length}`);
        
        // Reset player position
        this.player = { x: 1, y: 1 };
        this.moves = 0;
        this.startTime = Date.now();
        this.gameRunning = true;
        this.showSolution = false;
        
        this.updateUI();
        this.render();
    }
    
    toggleSolution() {
        this.showSolution = !this.showSolution;
        this.render();
    }
    
    updateUI() {
        document.getElementById('moves').textContent = `Moves: ${this.moves}`;
        
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        document.getElementById('timer').textContent = 
            `Time: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Calculate offset to center the maze
        const offsetX = (this.canvas.width - this.mazeWidth * this.cellSize) / 2;
        const offsetY = (this.canvas.height - this.mazeHeight * this.cellSize) / 2;
        
        // Draw maze
        for (let y = 0; y < this.mazeHeight; y++) {
            for (let x = 0; x < this.mazeWidth; x++) {
                const index = y * this.mazeWidth + x;
                const cellX = offsetX + x * this.cellSize;
                const cellY = offsetY + y * this.cellSize;
                
                if (this.mazeData[index] === 1) {
                    // Wall
                    this.ctx.fillStyle = this.colors.wall;
                    this.ctx.fillRect(cellX, cellY, this.cellSize, this.cellSize);
                } else {
                    // Path
                    this.ctx.fillStyle = this.colors.path;
                    this.ctx.fillRect(cellX, cellY, this.cellSize, this.cellSize);
                    
                    // Draw solution path if enabled
                    if (this.showSolution && this.solutionData[index] === 1) {
                        this.ctx.fillStyle = this.colors.solution;
                        this.ctx.globalAlpha = 0.6;
                        this.ctx.fillRect(cellX, cellY, this.cellSize, this.cellSize);
                        this.ctx.globalAlpha = 1.0;
                    }
                }
            }
        }
        
        // Draw subtle path indicator (faint trail from player to exit)
        if (this.showSolution) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(
                offsetX + this.player.x * this.cellSize + this.cellSize / 2,
                offsetY + this.player.y * this.cellSize + this.cellSize / 2
            );
            this.ctx.lineTo(
                offsetX + (this.mazeWidth - 2) * this.cellSize + this.cellSize / 2,
                offsetY + (this.mazeHeight - 2) * this.cellSize + this.cellSize / 2
            );
            this.ctx.stroke();
        }
        
        // Draw exit with glow effect
        const exitX = offsetX + (this.mazeWidth - 2) * this.cellSize;
        const exitY = offsetY + (this.mazeHeight - 2) * this.cellSize;
        this.ctx.fillStyle = this.colors.exit;
        this.ctx.shadowColor = this.colors.exit;
        this.ctx.shadowBlur = 15;
        this.ctx.fillRect(exitX, exitY, this.cellSize, this.cellSize);
        this.ctx.shadowBlur = 0;
        
        // Add exit label
        this.ctx.fillStyle = 'white';
        this.ctx.font = `${Math.max(12, this.cellSize * 0.4)}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('EXIT', exitX + this.cellSize / 2, exitY + this.cellSize / 2);
        
        // Draw player
        const playerX = offsetX + this.player.x * this.cellSize;
        const playerY = offsetY + this.player.y * this.cellSize;
        this.ctx.fillStyle = this.colors.player;
        this.ctx.fillRect(playerX, playerY, this.cellSize, this.cellSize);
        
        // Add player glow effect
        this.ctx.shadowColor = this.colors.player;
        this.ctx.shadowBlur = 10;
        this.ctx.fillRect(playerX, playerY, this.cellSize, this.cellSize);
        this.ctx.shadowBlur = 0;
    }
    
    gameWon() {
        this.gameRunning = false;
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        const winMessage = document.createElement('div');
        winMessage.className = 'win-message';
        winMessage.innerHTML = `
            <h2>🎉 Congratulations! 🎉</h2>
            <p>You completed the maze!</p>
            <p>Moves: ${this.moves}</p>
            <p>Time: ${minutes}:${seconds.toString().padStart(2, '0')}</p>
            <button onclick="this.parentElement.remove(); game.newGame();">Play Again</button>
        `;
        
        document.body.appendChild(winMessage);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (winMessage.parentElement) {
                winMessage.remove();
            }
        }, 5000);
    }
    
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e74c3c;
            color: white;
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            z-index: 1000;
        `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        setTimeout(() => errorDiv.remove(), 5000);
    }
}

// Start the game when page loads
let game;
window.addEventListener('load', () => {
    game = new MazeGame();
});

// Update timer every second
setInterval(() => {
    if (game && game.gameRunning) {
        game.updateUI();
    }
}, 1000);
