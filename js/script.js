const gridElement = document.getElementById('grid');
const tilesElement = document.getElementById('tiles');
const scoreElement = document.getElementById('score');
const undoButton = document.getElementById('undo-btn');
const restartButton = document.getElementById('restart-btn');
const gameOverElement = document.getElementById('game-over');
const gameOverMessage = document.getElementById('game-over-message');
const againButton = document.getElementById('again-btn');

let game = null;

function isValidGrid(grid) {
  return Array.isArray(grid) && grid.length === gridSize && grid.every((line) => {
    return Array.isArray(line) && line.length === gridSize && line.every((value) => {
      return Number.isInteger(value) && value >= 0;
    });
  });
}

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(gameKey));
    if (!saved || !isValidGrid(saved.grid) || typeof saved.score !== 'number') {
      return null;
    }
    let previous = null;
    if (saved.previous && isValidGrid(saved.previous.grid) && typeof saved.previous.score === 'number') {
      previous = { grid: saved.previous.grid, score: saved.previous.score };
    }
    return {
      grid: saved.grid,
      score: saved.score,
      previous: previous,
      over: !canMove(saved.grid)
    };
  } catch (error) {
    return null;
  }
}

function saveGame(game) {
  localStorage.setItem(gameKey, JSON.stringify(game));
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

function createCells() {
  for (let i = 0; i < gridSize * gridSize; i++) {
    gridElement.append(createEl('div', 'cell'));
  }
}

function setPosition(tile, row, col) {
  tile.style.setProperty('--row', row);
  tile.style.setProperty('--col', col);
}

function renderTiles() {
  tilesElement.textContent = '';
  game.grid.forEach((line, row) => {
    line.forEach((value, col) => {
      if (value === 0) {
        return;
      }
      let className = 'tile tile-' + value;
      if (value > 2048) {
        className = 'tile tile-super';
      }
      const tile = createEl('div', className, value);
      setPosition(tile, row, col);
      tilesElement.append(tile);
    });
  });
}

function updateGameOver() {
  gameOverElement.hidden = !game.over;
  gameOverMessage.textContent = 'Ходов больше нет. Ваш счет: ' + game.score;
}

function render() {
  renderTiles();
  scoreElement.textContent = game.score;
  undoButton.disabled = game.previous === null || game.over;
  updateGameOver();
}

function newGame() {
  game = { grid: createEmptyGrid(), score: 0, previous: null, over: false };
  addRandomTiles(game.grid, randomInt(1, 3));
  saveGame(game);
  render();
}

function makeMove(direction) {
  if (game.over) {
    return;
  }
  const result = moveGrid(game.grid, direction);
  if (isSameGrid(result.grid, game.grid)) {
    return;
  }
  game.previous = { grid: game.grid, score: game.score };
  game.grid = result.grid;
  game.score += result.points;
  addRandomTiles(game.grid, randomInt(1, 2));
  game.over = !canMove(game.grid);
  saveGame(game);
  render();
}

function undoMove() {
  if (game.previous === null || game.over) {
    return;
  }
  game.grid = game.previous.grid;
  game.score = game.previous.score;
  game.previous = null;
  saveGame(game);
  render();
}

document.addEventListener('keydown', (event) => {
  const direction = directions[event.key];
  if (direction === undefined) {
    return;
  }
  makeMove(direction);
});

undoButton.addEventListener('click', undoMove);
restartButton.addEventListener('click', newGame);
againButton.addEventListener('click', newGame);

createCells();
game = loadGame();
if (game === null) {
  newGame();
} else {
  render();
}
