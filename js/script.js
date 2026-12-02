const gridElement = document.getElementById('grid');
const tilesElement = document.getElementById('tiles');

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
}

function newGame() {
  game = { grid: createEmptyGrid() };
  addRandomTiles(game.grid, randomInt(1, 3));
  render();
}

createCells();
newGame();
