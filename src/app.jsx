import React, { useEffect, useRef, useState } from 'react';
import { Field, Metric } from './ui.jsx';

const neighbors = (a, b, size) =>
  Math.abs(Math.floor(a / size) - Math.floor(b / size)) + Math.abs(a % size - b % size) === 1;
const solved = board => board.every((piece, i) => piece === (i + 1) % board.length);

function shuffledPuzzle(size) {
  const board = Array.from({ length: size * size }, (_, i) => (i + 1) % (size * size));
  let blank = board.length - 1;
  let previous = -1;
  const history = [];
  const distance = { 3: 24, 4: 48, 5: 85 }[size];
  for (let i = 0; i < distance || solved(board); i++) {
    const options = board.map((_, index) => index).filter(index => index !== previous && neighbors(index, blank, size));
    const next = options[Math.floor(Math.random() * options.length)];
    history.push(blank);
    [board[blank], board[next]] = [board[next], board[blank]];
    previous = blank;
    blank = next;
  }
  return { size, board, blank, history, moves: 0, won: false };
}

function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export function Puzzle() {
  const [game, setGame] = useState(() => shuffledPuzzle(3));
  const original = useRef(game);
  const [elapsed, setElapsed] = useState(0);
  const [hint, setHint] = useState(null);
  const grid = useRef(null);
  const clock = useRef({ past: 0, started: null });
  const running = game.moves > 0 && !game.won;

  function stopClock() {
    const current = clock.current;
    if (current.started !== null) current.past += performance.now() - current.started;
    current.started = null;
    return current.past;
  }

  useEffect(() => {
    if (!running) return;
    clock.current.started = performance.now();
    const interval = setInterval(() => {
      const { past, started } = clock.current;
      if (started !== null) setElapsed(past + performance.now() - started);
    }, 200);
    return () => { clearInterval(interval); stopClock(); };
  }, [running]);

  function reset(size, replay = false) {
    if (!replay) original.current = shuffledPuzzle(size);
    clock.current = { past: 0, started: null };
    setElapsed(0);
    setHint(null);
    setGame(original.current);
  }

  function move(index) {
    const { board, blank, size, history, moves, won } = game;
    if (won || index < 0 || index >= board.length || !neighbors(index, blank, size)) return;
    const next = [...board];
    [next[blank], next[index]] = [next[index], next[blank]];
    const finished = solved(next);
    if (finished) setElapsed(stopClock());
    setHint(null);
    setGame({ ...game, board: next, blank: index, moves: moves + 1, won: finished,
      history: history.at(-1) === index ? history.slice(0, -1) : [...history, blank] });
    grid.current?.focus({ preventScroll: true });
  }

  const status = game.won ? 'クリア！ ' + game.moves + ' 手・' + formatTime(elapsed)
    : hint !== null ? '「' + game.board[hint] + '」を動かすと、完成につながる手順を1手たどれます。'
    : game.moves ? '' : '空きマスの隣のピースを選んで動かします。矢印キーでも操作できます。';

  return <div className="split puzzle-shell">
    <section className="panel stack puzzle-controls">
      <h2>ゲーム設定</h2>
      <div className="row">
        <Field label="難易度"><select value={game.size} onChange={event => reset(Number(event.target.value))}>
          {[3, 4, 5].map(size => <option key={size} value={size}>{size} × {size}</option>)}
        </select></Field>
        <button className="primary" onClick={() => reset(game.size)}>シャッフル</button>
        <button disabled={!game.moves} onClick={() => reset(game.size, true)}>同じ盤面でやり直す</button>
        <button disabled={game.won} onClick={() => setHint(game.history.at(-1))}>ヒント</button>
      </div>
      <div className="metrics"><Metric label="経過時間">{formatTime(elapsed)}</Metric><Metric label="手数">{game.moves}</Metric></div>
    </section>
    <section className="panel stage">
      <h2>パズル盤</h2>
      <div ref={grid} className="puzzle" tabIndex={0} aria-label="スライドパズルの盤面"
        style={{ gridTemplateColumns: 'repeat(' + game.size + ',minmax(0,1fr))' }}
        onKeyDown={event => {
          const offsets = { ArrowUp: -game.size, ArrowDown: game.size, ArrowLeft: -1, ArrowRight: 1 };
          if (!(event.key in offsets)) return;
          event.preventDefault();
          move(game.blank + offsets[event.key]);
        }}>
        {game.board.map((piece, i) => {
          if (!piece) return <div key={piece} className="blank" aria-label="空きマス" />;
          const adjacent = neighbors(i, game.blank, game.size);
          return <button key={piece} className={i === hint ? 'hint' : adjacent ? 'ready' : undefined}
            aria-label={String(piece) + (i === hint ? '、ヒント' : '')} disabled={game.won || !adjacent} onClick={() => move(i)}>{piece}</button>;
        })}
      </div>
      <p className="status" aria-live="polite">{status}</p>
    </section>
  </div>;
}
