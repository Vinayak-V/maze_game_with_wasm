# Maze Runner - WebAssembly Game

A web-based maze game built with JavaScript frontend and C++ backend compiled to WebAssembly (WASM). Players navigate through procedurally generated mazes to find the exit while avoiding walls.

## 🎮 Game Features

- **Procedural Maze Generation**: Each maze is uniquely generated using recursive backtracking algorithm
- **Multiple Difficulty Levels**: Easy (25x25), Medium (35x35), Hard (45x45)
- **Real-time Gameplay**: Move counter and timer tracking
- **Solution Hint**: Toggle to see the optimal path through the maze
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Beautiful gradient design with smooth animations

## 🏗️ Architecture

- **Frontend**: HTML5 Canvas, CSS3, Vanilla JavaScript
- **Backend**: C++ with Emscripten for WebAssembly compilation
- **Maze Generation**: Recursive backtracking algorithm
- **Pathfinding**: Breadth-first search for solution calculation
- **Collision Detection**: Wall collision prevention

## 🚀 Quick Start

### Option 1: Play Immediately (Mock Mode)
1. Open `index.html` in a modern web browser
2. The game will run with a JavaScript mock implementation
3. Use WASD or Arrow keys to move the player
4. Find the red exit square to win!

### Option 2: Build with WASM (Full Performance)
1. Install Emscripten (see setup instructions below)
2. Run the build script:
   - **Windows**: `build.bat`
   - **Linux/Mac**: `./build.sh`
3. Open `index.html` in a web browser

## 🛠️ Setup Instructions

### Prerequisites

- **Emscripten SDK** (for WASM compilation)
- **CMake** (version 3.16 or higher)
- **C++ Compiler** (GCC, Clang, or MSVC)

### Installing Emscripten

#### Windows
```bash
# Using Git Bash or WSL
git clone https://github.com/emscripten-core/emsdk.git
cd emsdk
./emsdk install latest
./emsdk activate latest
source ./emsdk_env.sh
```

#### Linux/macOS
```bash
git clone https://github.com/emscripten-core/emsdk.git
cd emsdk
./emsdk install latest
./emsdk activate latest
source ./emsdk_env.sh
```

### Building the Project

1. **Clone/Download** the project files
2. **Open terminal/command prompt** in the project directory
3. **Run build script**:
   - Windows: `build.bat`
   - Linux/Mac: `./build.sh`
4. **Open** `index.html` in a web browser

## 🎯 How to Play

### Controls
- **WASD Keys**: Move player (W=Up, S=Down, A=Left, D=Right)
- **Arrow Keys**: Alternative movement controls
- **New Game**: Generate a new maze
- **Show Solution**: Toggle optimal path display

### Game Rules
1. **Start**: Green square (top-left area)
2. **Goal**: Reach the red exit square (bottom-right area)
3. **Obstacles**: Black walls block movement
4. **Scoring**: Complete the maze in fewer moves and faster time

### Difficulty Levels
- **Easy**: 25x25 grid, simple paths
- **Medium**: 35x35 grid, moderate complexity
- **Hard**: 45x45 grid, challenging navigation

## 🔧 Technical Details

### C++ Backend (`maze.cpp`)
- **MazeGenerator Class**: Handles maze creation and pathfinding
- **Recursive Backtracking**: Generates mazes with guaranteed solutions
- **Breadth-First Search**: Calculates optimal paths
- **Emscripten Bindings**: Exposes C++ functions to JavaScript

### JavaScript Frontend (`maze.js`)
- **Canvas Rendering**: Efficient 2D graphics
- **Game Loop**: Handles input, logic, and rendering
- **WASM Integration**: Loads and communicates with compiled C++
- **Responsive Design**: Adapts to different screen sizes

### Build System
- **CMake**: Cross-platform build configuration
- **Emscripten**: C++ to WebAssembly compilation
- **Optimization**: WASM compilation with performance flags

## 📁 Project Structure

```
webgame/
├── index.html          # Main HTML file
├── style.css           # CSS styling
├── maze.js            # JavaScript game logic
├── maze.cpp           # C++ maze generation
├── CMakeLists.txt     # CMake configuration
├── build.sh           # Linux/Mac build script
├── build.bat          # Windows build script
└── README.md          # This file
```

## 🐛 Troubleshooting

### Common Issues

1. **"Emscripten not found"**
   - Install Emscripten SDK
   - Add to PATH environment variable
   - Restart terminal/command prompt

2. **Build failures**
   - Ensure CMake 3.16+ is installed
   - Check C++ compiler compatibility
   - Verify Emscripten installation

3. **Game not loading**
   - Use a modern web browser
   - Check browser console for errors
   - Ensure all files are in the same directory

4. **Performance issues**
   - Build with WASM for optimal performance
   - Reduce maze size for better performance
   - Close other browser tabs

### Browser Compatibility
- **Chrome**: 57+ (Full WASM support)
- **Firefox**: 52+ (Full WASM support)
- **Safari**: 11+ (Full WASM support)
- **Edge**: 79+ (Full WASM support)

## 🚀 Future Enhancements

- [ ] Multiple maze algorithms
- [ ] Sound effects and music
- [ ] Save/load game states
- [ ] Leaderboard system
- [ ] Custom maze editor
- [ ] Multiplayer support
- [ ] Mobile touch controls
- [ ] Progressive Web App (PWA)

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Search existing issues
3. Create a new issue with detailed information

---

**Enjoy playing Maze Runner!** 🎮✨
