function createEmptyGrid() {
  const grid = [];
  for (let row = 0; row < gridSize; row++) {
    grid.push(new Array(gridSize).fill(0));
  }
  return grid;
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function getEmptyCells(grid) {
  const cells = [];
  grid.forEach((line, row) => {
    line.forEach((value, col) => {
      if (value === 0) {
        cells.push({ row: row, col: col });
      }
    });
  });
  return cells;
}

function addRandomTiles(grid, count) {
  const added = [];
  for (let i = 0; i < count; i++) {
    const cells = getEmptyCells(grid);
    if (cells.length === 0) {
      break;
    }
    const cell = cells[randomInt(0, cells.length - 1)];
    grid[cell.row][cell.col] = Math.random() < 0.9 ? 2 : 4;
    added.push(cell);
  }
  return added;
}
