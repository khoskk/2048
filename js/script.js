const gridElement = document.getElementById('grid');
const tilesElement = document.getElementById('tiles');
const scoreElement = document.getElementById('score');
const undoButton = document.getElementById('undo-btn');
const restartButton = document.getElementById('restart-btn');
const recordsButton = document.getElementById('records-btn');
const gameOverElement = document.getElementById('game-over');
const gameOverMessage = document.getElementById('game-over-message');
const recordForm = document.getElementById('record-form');
const nameInput = document.getElementById('name-input');
const againButton = document.getElementById('again-btn');
const recordsModal = document.getElementById('records-modal');
const recordsTable = document.getElementById('records-table');
const recordsBody = document.getElementById('records-body');
const recordsEmpty = document.getElementById('records-empty');
const closeButton = document.getElementById('close-btn');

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
      over: !canMove(saved.grid),
      recordSaved: saved.recordSaved === true
    };
  } catch (error) {
    return null;
  }
}

function saveGame(game) {
  localStorage.setItem(gameKey, JSON.stringify(game));
}

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(recordsKey));
    if (!Array.isArray(saved)) {
      return [];
    }
    return saved.filter((record) => {
      return record && typeof record.name === 'string' && typeof record.score === 'number' &&
        typeof record.date === 'string';
    });
  } catch (error) {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(recordsKey, JSON.stringify(records));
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
  recordForm.hidden = game.recordSaved;
  if (game.recordSaved) {
    gameOverMessage.textContent = 'Ваш рекорд сохранен';
  } else {
    gameOverMessage.textContent = 'Ходов больше нет. Ваш счет: ' + game.score;
  }
}

function render() {
  renderTiles();
  scoreElement.textContent = game.score;
  undoButton.disabled = game.previous === null || game.over;
  updateGameOver();
}

function newGame() {
  game = { grid: createEmptyGrid(), score: 0, previous: null, over: false, recordSaved: false };
  addRandomTiles(game.grid, randomInt(1, 3));
  saveGame(game);
  recordForm.reset();
  render();
}

function makeMove(direction) {
  if (game.over || !recordsModal.hidden) {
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

function formatDate(isoDate) {
  const date = new Date(isoDate);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return day + '.' + month + '.' + date.getFullYear();
}

function saveRecord(event) {
  event.preventDefault();
  if (!game.over || game.recordSaved) {
    return;
  }
  const name = nameInput.value.trim();
  if (name === '') {
    nameInput.value = '';
    nameInput.reportValidity();
    return;
  }
  const records = loadRecords();
  records.push({ name: name, score: game.score, date: new Date().toISOString() });
  saveRecords(records);
  game.recordSaved = true;
  saveGame(game);
  recordForm.reset();
  updateGameOver();
}

function showRecords() {
  const records = loadRecords();
  records.sort((a, b) => b.score - a.score);

  recordsBody.textContent = '';
  records.slice(0, recordsLimit).forEach((record) => {
    const row = createEl('tr', 'records-row');
    row.append(
      createEl('td', 'records-name', record.name),
      createEl('td', 'records-score', record.score),
      createEl('td', 'records-date', formatDate(record.date))
    );
    recordsBody.append(row);
  });

  recordsTable.hidden = records.length === 0;
  recordsEmpty.hidden = records.length > 0;
  recordsModal.hidden = false;
  closeButton.focus();
}

function hideRecords() {
  recordsModal.hidden = true;
  recordsButton.focus();
}

document.addEventListener('keydown', (event) => {
  if (!recordsModal.hidden) {
    if (event.key === 'Escape') {
      hideRecords();
    }
    return;
  }
  const direction = directions[event.key];
  if (direction === undefined || event.target === nameInput) {
    return;
  }
  makeMove(direction);
});

undoButton.addEventListener('click', undoMove);
restartButton.addEventListener('click', newGame);
againButton.addEventListener('click', newGame);
recordForm.addEventListener('submit', saveRecord);
recordsButton.addEventListener('click', showRecords);
closeButton.addEventListener('click', hideRecords);

recordsModal.addEventListener('click', (event) => {
  if (event.target === recordsModal) {
    hideRecords();
  }
});

createCells();
game = loadGame();
if (game === null) {
  newGame();
} else {
  render();
}
