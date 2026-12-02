const gridElement = document.getElementById('grid');
const tilesElement = document.getElementById('tiles');
const scoreElement = document.getElementById('score');

let game = null;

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

function render() {
  renderTiles();
  scoreElement.textContent = game.score;
}

function newGame() {
  game = { grid: createEmptyGrid(), score: 0 };
  addRandomTiles(game.grid, randomInt(1, 3));
  render();
}

function makeMove(direction) {
  const result = moveGrid(game.grid, direction);
  if (isSameGrid(result.grid, game.grid)) {
    return;
  }
  game.grid = result.grid;
  game.score += result.points;
  addRandomTiles(game.grid, randomInt(1, 2));
  render();
}

document.addEventListener('keydown', (event) => {
  const direction = directions[event.key];
  if (direction === undefined) {
    return;
  }
  makeMove(direction);
});

createCells();
newGame();
