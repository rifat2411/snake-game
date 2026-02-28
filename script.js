const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highEl = document.getElementById("highScore");

const grid = 20;
let count = 0;
let score = 0;
let highScore = localStorage.getItem("snakeHigh") || 0;
highEl.innerText = highScore;

// SPEED SETTINGS
const initialSpeed = 10; 
let currentSpeed = initialSpeed; 

let snake = {
  x: 160, y: 160,
  dx: grid, dy: 0,
  cells: [],
  maxCells: 4
};

let apple = { x: 320, y: 320 };

function getRandomInt(min, max) { return Math.floor(Math.random() * (max - min)) + min; }

function loop() {
  requestAnimationFrame(loop);

  // Speed logic: The lower currentSpeed is, the faster the game runs
  if (++count < currentSpeed) return; 
  
  count = 0;
  ctx.clearRect(0,0,canvas.width,canvas.height);

  snake.x += snake.dx;
  snake.y += snake.dy;

  // Infinite Border Logic
  if (snake.x < 0) snake.x = canvas.width - grid;
  else if (snake.x >= canvas.width) snake.x = 0;
  if (snake.y < 0) snake.y = canvas.height - grid;
  else if (snake.y >= canvas.height) snake.y = 0;

  snake.cells.unshift({x: snake.x, y: snake.y});
  if (snake.cells.length > snake.maxCells) snake.cells.pop();

  // Draw Apple
  ctx.fillStyle = '#ef4444';
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#ef4444';
  ctx.fillRect(apple.x, apple.y, grid-1, grid-1);
  ctx.shadowBlur = 0; // Reset blur for snake

  // Draw Snake
  ctx.fillStyle = '#22c55e';
  snake.cells.forEach(function(cell, index) {
    ctx.fillRect(cell.x, cell.y, grid-1, grid-1);

    // Eating Logic
    if (cell.x === apple.x && cell.y === apple.y) {
      snake.maxCells++;
      score++;
      scoreEl.innerText = score;

      // Increase Speed logic
      if (currentSpeed > 3) {
          currentSpeed -= 0.4; // Slowly gets faster
      }

      if(score > highScore) {
          highScore = score;
          localStorage.setItem("snakeHigh", highScore);
          highEl.innerText = highScore;
      }
      apple.x = getRandomInt(0, 20) * grid;
      apple.y = getRandomInt(0, 20) * grid;
    }

    // Death Logic
    for (let i = index + 1; i < snake.cells.length; i++) {
      if (cell.x === snake.cells[i].x && cell.y === snake.cells[i].y) {
        reset();
      }
    }
  });
}

function reset() {
  snake.x = 160; snake.y = 160; snake.cells = [];
  snake.maxCells = 4; snake.dx = grid; snake.dy = 0;
  score = 0; scoreEl.innerText = 0;
  currentSpeed = initialSpeed;
}

// Control Handler
const setDir = (dir) => {
    if (dir === 'up' && snake.dy === 0) { snake.dy = -grid; snake.dx = 0; }
    else if (dir === 'down' && snake.dy === 0) { snake.dy = grid; snake.dx = 0; }
    else if (dir === 'left' && snake.dx === 0) { snake.dx = -grid; snake.dy = 0; }
    else if (dir === 'right' && snake.dx === 0) { snake.dx = grid; snake.dy = 0; }
};

// Listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') setDir('up');
    if (e.key === 'ArrowDown') setDir('down');
    if (e.key === 'ArrowLeft') setDir('left');
    if (e.key === 'ArrowRight') setDir('right');
});

// Mobile Controls with "PointerDown" for faster response
['upBtn', 'downBtn', 'leftBtn', 'rightBtn'].forEach(id => {
    const btn = document.getElementById(id);
    const dir = id.replace('Btn', '');
    btn.onpointerdown = (e) => { e.preventDefault(); setDir(dir); };
});

document.getElementById('restart').onclick = reset;

requestAnimationFrame(loop);