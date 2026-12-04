import React from 'react';
import { createRoot } from 'react-dom/client';
import { Puzzle } from './app.jsx';
import './style.css';

function App() {
  return <>
    <main className="wrap">
      <header className="apphead">
        <span className="icon" aria-hidden="true" style={{ '--tint': "#f9eadc", '--tone': "#924329" }}>▤</span>
        <div><h1>インタラクティブパズルゲーム</h1><p>ピースを滑らせ、少ない手数でそろえる。</p></div>
      </header>
      <Puzzle />
    </main>
    <footer className="wrap footer">入力や進行状況はページの再読み込みでリセットされます。</footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
