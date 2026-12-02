const boardElement = document.getElementById('board');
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
let tileElements = [];
let animationTimer = null;
let touchStartX = null;
let touchStartY = null;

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

function hasCell(cells, row, col) {
  return cells.some((cell) => cell.row === row && cell.col === col);
}

function setPosition(tile, row, col) {
  tile.style.setProperty('--row', row);
  tile.style.setProperty('--col', col);
}

function renderTiles(newTiles, mergedTiles) {
  tilesElement.textContent = '';
  tileElements = [];
  game.grid.forEach((line, row) => {
    tileElements.push([]);
    line.forEach((value, col) => {
      if (value === 0) {
        return;
      }
      let className = 'tile tile-' + value;
      if (value > 2048) {
        className = 'tile tile-super';
      }
      if (hasCell(newTiles, row, col)) {
        className += ' tile-new';
      }
      if (hasCell(mergedTiles, row, col)) {
        className += ' tile-merged';
      }
      const tile = createEl('div', className, value);
      setPosition(tile, row, col);
      tilesElement.append(tile);
      tileElements[row][col] = tile;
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

function render(newTiles, mergedTiles) {
  renderTiles(newTiles, mergedTiles);
  scoreElement.textContent = game.score;
  undoButton.disabled = game.previous === null || game.over;
  updateGameOver();
}

function stopAnimation() {
  clearTimeout(animationTimer);
  animationTimer = null;
}

function newGame() {
  stopAnimation();
  game = { grid: createEmptyGrid(), score: 0, previous: null, over: false, recordSaved: false };
  const newTiles = addRandomTiles(game.grid, randomInt(1, 3));
  saveGame(game);
  recordForm.reset();
  render(newTiles, []);
}

function makeMove(direction) {
  if (game.over || !recordsModal.hidden) {
    return;
  }
  if (animationTimer !== null) {
    stopAnimation();
    render([], []);
    tilesElement.offsetWidth;
  }

  const result = moveGrid(game.grid, direction);
  if (isSameGrid(result.grid, game.grid)) {
    return;
  }
  game.previous = { grid: game.grid, score: game.score };
  game.grid = result.grid;
  game.score += result.points;
  const newTiles = addRandomTiles(game.grid, randomInt(1, 2));
  game.over = !canMove(game.grid);
  saveGame(game);

  scoreElement.textContent = game.score;
  result.moves.forEach((move) => {
    setPosition(tileElements[move.from.row][move.from.col], move.to.row, move.to.col);
  });
  animationTimer = setTimeout(() => {
    animationTimer = null;
    render(newTiles, result.merged);
  }, moveDuration);
}

function undoMove() {
  if (game.previous === null || game.over) {
    return;
  }
  stopAnimation();
  game.grid = game.previous.grid;
  game.score = game.previous.score;
  game.previous = null;
  saveGame(game);
  render([], []);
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
  event.preventDefault();
  makeMove(direction);
});

boardElement.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1) {
    touchStartX = null;
    return;
  }
  touchStartX = event.touches[0].clientX;
  touchStartY = event.touches[0].clientY;
});

boardElement.addEventListener('touchend', (event) => {
  if (touchStartX === null) {
    return;
  }
  const dx = event.changedTouches[0].clientX - touchStartX;
  const dy = event.changedTouches[0].clientY - touchStartY;
  touchStartX = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < swipeDistance) {
    return;
  }
  if (Math.abs(dx) > Math.abs(dy)) {
    makeMove(dx > 0 ? 'right' : 'left');
  } else {
    makeMove(dy > 0 ? 'down' : 'up');
  }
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
  render([], []);
}
