@echo off
REM Build script for Maze Game WASM on Windows
REM Requires Emscripten to be installed and in PATH

echo Building Maze Game with Emscripten...

REM Check if emcc is available
where emcc >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Emscripten (emcc) not found in PATH
    echo Please install Emscripten first: https://emscripten.org/docs/getting_started/downloads.html
    pause
    exit /b 1
)

REM Create build directory
if not exist build mkdir build
cd build

REM Configure with CMake
echo Configuring with CMake...
emcmake cmake ..

REM Build the project
echo Building project...
emmake make

REM Copy output files to parent directory
echo Copying output files...
copy maze.js ..\maze_wasm.js
copy maze.wasm ..\maze_wasm.wasm

echo Build completed successfully!
echo Output files:
echo   - maze_wasm.js (JavaScript glue code)
echo   - maze_wasm.wasm (WebAssembly binary)

cd ..
echo You can now open index.html in a web browser to play the game!
pause
