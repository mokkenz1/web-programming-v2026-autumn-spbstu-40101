export const ROWS = 20;
export const COLS = 10;

const SHAPES = {
  I: [[1, 1, 1, 1]],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
  ],
};

const POINTS = [0, 100, 300, 500, 800];

export function randomType() {
  const types = Object.keys(SHAPES);
  return types[Math.floor(Math.random() * types.length)];
}

function createPiece(type) {
  const shape = SHAPES[type];
  const col = Math.floor((COLS - shape[0].length) / 2);
  return {type, shape, row: 0, col};
}

function createEmptyRow() {
  return Array(COLS).fill(null);
}

export function createGame(type) {
  return {
    board: Array.from({length: ROWS}, createEmptyRow),
    piece: createPiece(type),
    score: 0,
    lines: 0,
    isOver: false,
  };
}

function getCells({shape, row, col}) {
  return shape.flatMap((line, y) =>
    line.flatMap((filled, x) => (filled ? [[row + y, col + x]] : [])),
  );
}

function fits(board, piece) {
  return getCells(piece).every(
    ([row, col]) => col >= 0 && col < COLS && row < ROWS && !board[row][col],
  );
}

export function drawBoard({board, piece, isOver}) {
  const view = board.map((line) => [...line]);

  if (!isOver) {
    for (const [row, col] of getCells(piece)) {
      view[row][col] = piece.type;
    }
  }

  return view;
}

function lockPiece(state, nextType) {
  const rest = drawBoard(state).filter((line) => line.some((cell) => !cell));
  const cleared = ROWS - rest.length;
  const emptyRows = Array.from({length: cleared}, createEmptyRow);
  const board = [...emptyRows, ...rest];
  const piece = createPiece(nextType);

  return {
    board,
    piece,
    score: state.score + POINTS[cleared],
    lines: state.lines + cleared,
    isOver: !fits(board, piece),
  };
}

function move(state, rowStep, colStep) {
  const piece = {
    ...state.piece,
    row: state.piece.row + rowStep,
    col: state.piece.col + colStep,
  };
  return fits(state.board, piece) ? {...state, piece} : null;
}

function rotate(state) {
  const {shape, col} = state.piece;
  const turned = shape[0].map((_, x) => shape.map((line) => line[x]).reverse());

  for (const shift of [0, -1, 1, -2, 2]) {
    const piece = {...state.piece, shape: turned, col: col + shift};

    if (fits(state.board, piece)) {
      return {...state, piece};
    }
  }

  return state;
}

function drop(state, nextType) {
  let current = state;
  let next = move(current, 1, 0);

  while (next) {
    current = next;
    next = move(current, 1, 0);
  }

  return lockPiece(current, nextType);
}

export function gameReducer(state, {type, nextType}) {
  if (type === 'restart') {
    return createGame(nextType);
  }

  if (state.isOver) {
    return state;
  }

  switch (type) {
    case 'left':
      return move(state, 0, -1) ?? state;
    case 'right':
      return move(state, 0, 1) ?? state;
    case 'down':
      return move(state, 1, 0) ?? lockPiece(state, nextType);
    case 'rotate':
      return rotate(state);
    case 'drop':
      return drop(state, nextType);
    default:
      return state;
  }
}
