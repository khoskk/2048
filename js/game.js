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

function getLineCells(direction, index) {
  const cells = [];
  for (let k = 0; k < gridSize; k++) {
    const back = gridSize - 1 - k;
    if (direction === 'left') {
      cells.push({ row: index, col: k });
    } else if (direction === 'right') {
      cells.push({ row: index, col: back });
    } else if (direction === 'up') {
      cells.push({ row: k, col: index });
    } else {
      cells.push({ row: back, col: index });
    }
  }
  return cells;
}

function moveLine(line) {
  let tiles = [];
  line.forEach((value, index) => {
    if (value !== 0) {
      tiles.push({ value: value, sources: [index] });
    }
  });

  let points = 0;
  let hasMerge = true;
  while (hasMerge) {
    hasMerge = false;
    const next = [];
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const nextTile = tiles[i + 1];
      if (nextTile && nextTile.value === tile.value) {
        const value = tile.value * 2;
        next.push({ value: value, sources: tile.sources.concat(nextTile.sources) });
        points += value;
        hasMerge = true;
        i++;
      } else {
        next.push(tile);
      }
    }
    tiles = next;
  }

  const result = new Array(line.length).fill(0);
  const targets = new Array(line.length).fill(-1);
  const merged = [];
  tiles.forEach((tile, index) => {
    result[index] = tile.value;
    tile.sources.forEach((source) => {
      targets[source] = index;
    });
    if (tile.sources.length > 1) {
      merged.push(index);
    }
  });
  return { line: result, points: points, targets: targets, merged: merged };
}

function moveGrid(grid, direction) {
  const newGrid = createEmptyGrid();
  const moves = [];
  const merged = [];
  let points = 0;

  for (let i = 0; i < gridSize; i++) {
    const cells = getLineCells(direction, i);
    const result = moveLine(cells.map((cell) => grid[cell.row][cell.col]));
    points += result.points;
    cells.forEach((cell, k) => {
      newGrid[cell.row][cell.col] = result.line[k];
      if (result.targets[k] !== -1) {
        moves.push({ from: cell, to: cells[result.targets[k]] });
      }
    });
    result.merged.forEach((k) => {
      merged.push(cells[k]);
    });
  }
  return { grid: newGrid, points: points, moves: moves, merged: merged };
}

function isSameGrid(first, second) {
  return first.every((line, row) => {
    return line.every((value, col) => value === second[row][col]);
  });
}

function canMove(grid) {
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const value = grid[row][col];
      if (value === 0) {
        return true;
      }
      if (col + 1 < gridSize && grid[row][col + 1] === value) {
        return true;
      }
      if (row + 1 < gridSize && grid[row + 1][col] === value) {
        return true;
      }
    }
  }
  return false;
}
