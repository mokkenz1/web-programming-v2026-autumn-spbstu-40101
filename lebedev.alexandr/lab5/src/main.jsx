import {StrictMode, useCallback, useEffect, useReducer} from 'react';
import {createRoot} from 'react-dom/client';
import {createGame, drawBoard, gameReducer, randomType} from './tetris.js';
import './styles.css';

const KEYS = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'rotate',
  ArrowDown: 'down',
  ' ': 'drop',
};

function App() {
  const [game, dispatch] = useReducer(gameReducer, null, () =>
    createGame(randomType()),
  );
  const level = Math.floor(game.lines / 5) + 1;
  const delay = Math.max(100, 800 - (level - 1) * 70);

  const send = useCallback((type) => {
    dispatch({type, nextType: randomType()});
  }, []);

  useEffect(() => {
    function handleKey(event) {
      const action = KEYS[event.key];

      if (action) {
        event.preventDefault();
        send(action);
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [send]);

  useEffect(() => {
    if (game.isOver) {
      return;
    }

    const timer = setInterval(() => send('down'), delay);
    return () => clearInterval(timer);
  }, [delay, game.isOver, send]);

  const cells = drawBoard(game).flat();

  return (
    <>
      <h1>Тетрис</h1>
      <p>
        Счёт: <span data-testid="game-score">{game.score}</span>
      </p>
      <p>Уровень: {level}</p>
      <div className="board" data-testid="game-board">
        {cells.map((type, index) => (
          <div
            className={type ? `cell cell-${type.toLowerCase()}` : 'cell'}
            key={index}
          />
        ))}
      </div>
      {game.isOver && <p role="alert">Игра окончена</p>}
      <button
        type="button"
        onClick={(event) => {
          event.currentTarget.blur();
          send('restart');
        }}
      >
        Новая игра
      </button>
      <p>← → движение, ↑ поворот, ↓ ускорить, пробел сбросить</p>
    </>
  );
}

const rootElement = document.querySelector('[data-testid="app"]');

if (!rootElement) {
  throw new Error('Корневой элемент приложения не найден.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
