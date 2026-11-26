import React, { useEffect, useRef, useState } from 'react';
import { SCRIPTS, FALLBACK } from './scripts.js';

const HISTORY = ['자료구조 과제 질문', '한국어 표현 뜻', '발표 대본 다듬기', '이메일 답장 초안', '원형 큐 개념 정리'];

const getPersona = () => {
  const p = new URLSearchParams(window.location.search).get('p');
  return SCRIPTS[p] ? p : 'a';
};

// ---------- icons ----------
const Icon = {
  menu: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>,
  edit: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>,
  chevron: <svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>,
  plus: <svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>,
  up: <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>,
  copy: <svg viewBox="0 0 24 24" width="17" height="17"><rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" fill="none" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.8" fill="none" /></svg>,
  like: <svg viewBox="0 0 24 24" width="17" height="17"><path d="M7 11v9H4v-9h3zm0 0l4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="none" /></svg>,
  dislike: <svg viewBox="0 0 24 24" width="17" height="17"><path d="M17 13V4h3v9h-3zm0 0l-4 7a2 2 0 0 1-2-2v-4H6a2 2 0 0 1-2-2.3l1.2-6A2 2 0 0 1 7.2 4H17" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill="none" /></svg>,
  retry: <svg viewBox="0 0 24 24" width="17" height="17"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>,
  spark: <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor" /></svg>,
};

// ---------- typing effect ----------
function useStream() {
  const timer = useRef(null);
  const stop = () => clearInterval(timer.current);
  const start = (full, onUpdate, onDone) => {
    const chars = Array.from(full); // emoji-safe
    let i = 0;
    stop();
    timer.current = setInterval(() => {
      i += 2;
      onUpdate(chars.slice(0, i).join(''));
      if (i >= chars.length) { stop(); onDone(); }
    }, 28);
  };
  useEffect(() => stop, []);
  return start;
}

export default function App() {
  const [persona, setPersona] = useState(getPersona);
  const [step, setStep] = useState(0);
  // ?demo shows a sample thread (for checking the layout only)
  const [messages, setMessages] = useState(() => new URLSearchParams(window.location.search).has('demo')
    ? [{ role: 'user', text: '대충 뽑아오라는 게 무슨 뜻이야?' }, { role: 'ai', text: SCRIPTS[getPersona()].replies[0].text, done: true }]
    : []);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState(false);
  const taps = useRef([]);
  const bottomRef = useRef(null);
  const taRef = useRef(null);
  const stream = useStream();
  const script = SCRIPTS[persona];

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: 'end' }); }, [messages]);

  // auto-grow textarea
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  }, [input]);

  const send = () => {
    const text = input.trim();
    if (!text || busy) return;
    const reply = script.replies[step]?.text ?? FALLBACK;
    setStep((s) => s + 1);
    setInput('');
    setBusy(true);
    setMessages((m) => [...m, { role: 'user', text }, { role: 'ai', text: '', thinking: true }]);
    setTimeout(() => {
      stream(
        reply,
        (part) => setMessages((m) => [...m.slice(0, -1), { role: 'ai', text: part }]),
        () => {
          setMessages((m) => [...m.slice(0, -1), { role: 'ai', text: reply, done: true }]);
          setBusy(false);
        },
      );
    }, 1100);
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  // hidden director panel: tap the model name 3 times quickly
  const onTitleTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 700), now];
    if (taps.current.length >= 3) { taps.current = []; setPanel(true); }
  };

  const newChat = () => { setMessages([]); setDrawer(false); };
  const empty = messages.length === 0;

  const composer = (
    <div className="composer">
      <button className="icon-btn ghost" aria-label="첨부">{Icon.plus}</button>
      <textarea
        ref={taRef}
        rows={1}
        value={input}
        placeholder="무엇이든 물어보세요"
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKey}
      />
      <button className={'send' + (input.trim() && !busy ? ' on' : '')} onClick={send} aria-label="보내기">{Icon.up}</button>
    </div>
  );

  return (
    <div className="app">
      <aside className={'sidebar' + (drawer ? ' open' : '')}>
        <button className="side-new" onClick={newChat}>{Icon.edit}<span>새 채팅</span></button>
        <div className="side-label">최근</div>
        {HISTORY.map((h) => <div key={h} className="side-item">{h}</div>)}
      </aside>
      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}

      <main className="main">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setDrawer(true)} aria-label="메뉴">{Icon.menu}</button>
          <button className="model" onClick={onTitleTap}>Nova <span className="ver">4o</span>{Icon.chevron}</button>
          <button className="icon-btn mobile-only" onClick={newChat} aria-label="새 채팅">{Icon.edit}</button>
        </header>

        {empty ? (
          <section className="hero">
            <h1>무엇을 도와드릴까요?</h1>
            <div className="hero-composer">{composer}</div>
          </section>
        ) : (
          <section className="thread">
            <div className="col">
              {messages.map((m, i) => m.role === 'user' ? (
                <div key={i} className="msg-user"><div className="bubble">{m.text}</div></div>
              ) : (
                <div key={i} className="msg-ai">
                  <div className="avatar">{Icon.spark}</div>
                  <div className="ai-body">
                    {m.thinking ? <div className="dots"><i /><i /><i /></div> : <div className="ai-text">{m.text}</div>}
                    {m.done && (
                      <div className="actions">{Icon.copy}{Icon.like}{Icon.dislike}{Icon.retry}</div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          </section>
        )}

        {!empty && <div className="dock"><div className="col">{composer}</div></div>}
        <p className={'disclaimer' + (empty ? ' hero-disc' : '')}>Nova는 실수를 할 수 있습니다. 중요한 정보는 재차 확인하세요.</p>
      </main>

      {panel && (
        <div className="panel-wrap" onClick={() => setPanel(false)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-title">촬영 컨트롤</div>
            <div className="panel-row">
              {Object.keys(SCRIPTS).map((k) => (
                <button key={k} className={'chip' + (k === persona ? ' on' : '')}
                  onClick={() => { setPersona(k); setStep(0); setMessages([]); }}>
                  {SCRIPTS[k].label}
                </button>
              ))}
            </div>
            <div className="panel-sub">다음에 나갈 답변</div>
            {script.replies.map((r, i) => (
              <button key={i} className={'scene' + (i === step ? ' on' : '')} onClick={() => setStep(i)}>
                <b>{i + 1}</b> {r.scene}
              </button>
            ))}
            <div className="panel-row">
              <button className="chip" onClick={() => setMessages([])}>대화 지우기</button>
              <button className="chip" onClick={() => { setMessages([]); setStep(0); }}>처음부터</button>
              <button className="chip dark" onClick={() => setPanel(false)}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
