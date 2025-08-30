#include <emscripten/bind.h>
#include <vector>
#include <queue>
#include <random>
#include <algorithm>
#include <cmath>

using namespace emscripten;

class MazeGenerator {
private:
    std::vector<std::vector<int>> maze;
    int width, height;
    std::mt19937 rng;
    
    // Direction arrays for 4 directions
    const int dx[4] = {-1, 0, 1, 0};
    const int dy[4] = {0, 1, 0, -1};
    
    bool isValid(int x, int y) {
        return x >= 0 && x < width && y >= 0 && y < height;
    }
    
    void carvePath(int x, int y) {
        maze[y][x] = 0; // Path
        
        // Shuffle directions for randomness
        std::vector<int> dirs = {0, 1, 2, 3};
        std::shuffle(dirs.begin(), dirs.end(), rng);
        
        for (int dir : dirs) {
            int nx = x + dx[dir] * 2;
            int ny = y + dy[dir] * 2;
            
            if (isValid(nx, ny) && maze[ny][nx] == 1) {
                maze[y + dy[dir]][x + dx[dir]] = 0; // Remove wall between
                carvePath(nx, ny);
            }
        }
    }
    
    std::vector<std::pair<int, int>> findPath(int startX, int startY, int endX, int endY) {
        std::vector<std::vector<bool>> visited(height, std::vector<bool>(width, false));
        std::vector<std::vector<std::pair<int, int>>> parent(height, std::vector<std::pair<int, int>>(width, {-1, -1}));
        
        std::queue<std::pair<int, int>> q;
        q.push({startX, startY});
        visited[startY][startX] = true;
        
        while (!q.empty()) {
            auto [x, y] = q.front();
            q.pop();
            
            if (x == endX && y == endY) {
                // Reconstruct path
                std::vector<std::pair<int, int>> path;
                while (x != startX || y != startY) {
                    path.push_back({x, y});
                    auto [px, py] = parent[y][x];
                    x = px;
                    y = py;
                }
                path.push_back({startX, startY});
                std::reverse(path.begin(), path.end());
                return path;
            }
            
            for (int i = 0; i < 4; i++) {
                int nx = x + dx[i];
                int ny = y + dy[i];
                
                if (isValid(nx, ny) && !visited[ny][nx] && maze[ny][nx] == 0) {
                    visited[ny][nx] = true;
                    parent[ny][nx] = {x, y};
                    q.push({nx, ny});
                }
            }
        }
        
        return {}; // No path found
    }

public:
    MazeGenerator() : rng(std::random_device{}()) {}
    
    void generateMaze(int w, int h, int difficulty) {
        width = w;
        height = h;
        
        // Initialize maze with walls
        maze = std::vector<std::vector<int>>(height, std::vector<int>(width, 1));
        
        // Start from top-left corner
        carvePath(1, 1);
        
        // Add some random walls based on difficulty
        int extraWalls = (difficulty - 1) * (width * height / 20);
        for (int i = 0; i < extraWalls; i++) {
            int x = (rng() % (width - 2)) + 1;
            int y = (rng() % (height - 2)) + 1;
            if (maze[y][x] == 0) {
                maze[y][x] = 1;
            }
        }
        
        // Ensure start and end are accessible
        maze[1][1] = 0; // Start
        maze[height-2][width-2] = 0; // End
    }
    
    std::vector<int> getMazeData() {
        std::vector<int> result;
        for (const auto& row : maze) {
            result.insert(result.end(), row.begin(), row.end());
        }
        return result;
    }
    
    std::vector<int> getSolution() {
        auto path = findPath(1, 1, width-2, height-2);
        std::vector<int> solution(width * height, 0);
        
        for (const auto& [x, y] : path) {
            solution[y * width + x] = 1;
        }
        
        return solution;
    }
    
    int getWidth() const { return width; }
    int getHeight() const { return height; }
    
    bool isValidMove(int x, int y) {
        return isValid(x, y) && maze[y][x] == 0;
    }
    
    bool isWall(int x, int y) {
        return isValid(x, y) && maze[y][x] == 1;
    }
    
    bool isExit(int x, int y) {
        return x == width-2 && y == height-2;
    }
};

// Bind the class to JavaScript
EMSCRIPTEN_BINDINGS(maze_module) {
    class_<MazeGenerator>("MazeGenerator")
        .constructor<>()
        .function("generateMaze", &MazeGenerator::generateMaze)
        .function("getMazeData", &MazeGenerator::getMazeData)
        .function("getSolution", &MazeGenerator::getSolution)
        .function("getWidth", &MazeGenerator::getWidth)
        .function("getHeight", &MazeGenerator::getHeight)
        .function("isValidMove", &MazeGenerator::isValidMove)
        .function("isWall", &MazeGenerator::isWall)
        .function("isExit", &MazeGenerator::isExit);
}
