#!/bin/bash

# Build script for Maze Game WASM
# Requires Emscripten to be installed and in PATH

echo "Building Maze Game with Emscripten..."

# Check if emcc is available
if ! command -v emcc &> /dev/null; then
    echo "Error: Emscripten (emcc) not found in PATH"
    echo "Please install Emscripten first: https://emscripten.org/docs/getting_started/downloads.html"
    exit 1
fi

# Create build directory
mkdir -p build
cd build

# Configure with CMake
echo "Configuring with CMake..."
emcmake cmake ..

# Build the project
echo "Building project..."
emmake make

# Copy output files to parent directory
echo "Copying output files..."
cp maze.js ../maze_wasm.js
cp maze.wasm ../maze_wasm.wasm

echo "Build completed successfully!"
echo "Output files:"
echo "  - maze_wasm.js (JavaScript glue code)"
echo "  - maze_wasm.wasm (WebAssembly binary)"

cd ..
echo "You can now open index.html in a web browser to play the game!"
