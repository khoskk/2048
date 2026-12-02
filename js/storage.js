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
