(() => {
  'use strict';

  const content = window.QUEST_CONTENT;
  const root = document.getElementById('app');
  if (!content || !Array.isArray(content.worlds) || !Array.isArray(content.questions)) {
    root.innerHTML = '<main class="wrap"><div class="card pad"><h1>教材を読み込めませんでした</h1><p>ページを再読み込みしてください。</p></div></main>';
    return;
  }

  const STORE = 'jouhou-quest-state-v1';
  const TRACKS = {
    AP: { label: '応用情報', short: 'AP', icon: 'AP', title: '応用情報の冒険' },
    NW: { label: 'ネスペ', short: 'NW', icon: 'NW', title: 'ネットワークの冒険' },
    SC: { label: 'セキスペ', short: 'SC', icon: 'SC', title: 'セキュリティの冒険' },
  };
  const questionById = new Map(content.questions.map(q => [q.id, q]));
  const worldById = new Map(content.worlds.map(w => [w.id, w]));
  const defaultState = () => ({ track: 'AP', xp: 0, coins: 0, streak: 0, lastQuestDate: null, dailyDone: {}, attempts: {}, rewarded: {}, sound: true, activeSession: null });
  const blankUi = () => ({ hintOpen: false, visualPhase: 0, answered: false, selected: null, isCorrect: null, written: '' });
  let state = loadState();
  let screen = state.activeSession ? 'question' : 'home';
  let ui = { ...blankUi(), ...(state.activeSession?.ui || {}) };
  let completion = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
      const next = { ...defaultState(), ...saved };
      if (!TRACKS[next.track]) next.track = 'AP';
      if (!next.attempts || typeof next.attempts !== 'object') next.attempts = {};
      if (!next.dailyDone || typeof next.dailyDone !== 'object') next.dailyDone = {};
      if (!next.rewarded || typeof next.rewarded !== 'object') next.rewarded = {};
      if (next.activeSession && (!Array.isArray(next.activeSession.ids) || !next.activeSession.ids.length)) next.activeSession = null;
      return next;
    } catch { return defaultState(); }
  }
  function save() { localStorage.setItem(STORE, JSON.stringify(state)); }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
  function today() { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
  function addDays(day, count) { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate() + count); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
  function hash(text) { let h = 2166136261; for (const char of text) { h ^= char.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rotate(list, seed) { if (!list.length) return []; const n = seed % list.length; return list.slice(n).concat(list.slice(0, n)); }
  function nav(tab) { screen = tab; state.activeSession = null; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function playTone(ok) {
    if (!state.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = ok ? [523, 659, 784] : [330, 262];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        gain.gain.setValueAtTime(.0001, ctx.currentTime + i * .09);
        gain.gain.exponentialRampToValueAtTime(.08, ctx.currentTime + i * .09 + .015);
        gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + i * .09 + .18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + i * .09); osc.stop(ctx.currentTime + i * .09 + .19);
      });
      setTimeout(() => ctx.close(), 1000);
    } catch { /* Audio is optional. */ }
  }

  function trackQuestions(track = state.track) { return content.questions.filter(q => q.track === track); }
  function worldQuestions(worldId) { return content.questions.filter(q => q.world === worldId); }
  function dueQuestions(track = state.track) { return trackQuestions(track).filter(q => state.attempts[q.id] && state.attempts[q.id].due <= today()).sort((a, b) => state.attempts[a.id].due.localeCompare(state.attempts[b.id].due)); }
  function untriedQuestions(track = state.track) { return trackQuestions(track).filter(q => !state.attempts[q.id]); }
  function completedToday() { return !!state.dailyDone[today()]?.[state.track]; }
  function countAttempted(worldId) { return worldQuestions(worldId).filter(q => state.attempts[q.id]).length; }
  function dailyQueue() {
    const track = state.track;
    const seed = hash(today() + track);
    const due = rotate(dueQuestions(track), seed).slice(0, 2);
    const fresh = rotate(untriedQuestions(track).filter(q => q.type === 'A'), seed + 5).slice(0, Math.max(2, 4 - due.length));
    const boss = rotate(trackQuestions(track).filter(q => q.type === 'B' || q.difficulty === 3), seed + 17)[0];
    const ids = [...due, ...fresh].map(q => q.id);
    if (boss && !ids.includes(boss.id)) ids.push(boss.id);
    for (const q of rotate(trackQuestions(track), seed + 31)) { if (ids.length >= 5) break; if (!ids.includes(q.id)) ids.push(q.id); }
    return ids.slice(0, 5);
  }
  function startSession(ids, type, title) {
    const valid = ids.filter(id => questionById.has(id));
    if (!valid.length) return;
    state.activeSession = { ids: valid, index: 0, type, title, correct: 0, gained: 0, started: today(), ui: blankUi() };
    save();
    ui = blankUi();
    screen = 'question'; render(); window.scrollTo(0, 0);
  }
  function markAnswer(q, correct) {
    const old = state.attempts[q.id] || { count: 0, correctCount: 0, level: 0, due: today() };
    const level = correct ? Math.min(4, old.level + 1) : 0;
    const intervals = [1, 1, 3, 7, 14];
    state.attempts[q.id] = { count: old.count + 1, correctCount: old.correctCount + (correct ? 1 : 0), level, due: addDays(today(), intervals[level]), last: today() };
    const key = `${today()}:${q.id}`;
    const gained = correct && !state.rewarded[key] ? (q.type === 'B' ? 20 : 12) : 0;
    if (gained) { state.rewarded[key] = true; state.xp += gained; state.coins += q.type === 'B' ? 4 : 2; }
    state.activeSession.correct += correct ? 1 : 0;
    state.activeSession.gained += gained;
    save(); playTone(correct);
  }
  function finishSession() {
    const session = state.activeSession;
    if (!session) return nav('home');
    let bonus = 0;
    if (session.type === 'daily' && !state.dailyDone[today()]?.[state.track]) {
      state.dailyDone[today()] ||= {};
      state.dailyDone[today()][state.track] = true;
      if (state.lastQuestDate !== today()) {
        state.streak = state.lastQuestDate === addDays(today(), -1) ? state.streak + 1 : 1;
        state.lastQuestDate = today();
      }
      bonus = 30;
      state.xp += bonus; state.coins += 10;
    }
    completion = { ...session, bonus };
    state.activeSession = null; save();
    screen = 'completion'; render(); window.scrollTo(0, 0);
  }
  function nextQuestion() {
    const session = state.activeSession;
    if (!session) return nav('home');
    session.index++;
    session.ui = blankUi();
    save();
    if (session.index >= session.ids.length) return finishSession();
    ui = blankUi();
    render(); window.scrollTo(0, 0);
  }

  function shell(body, active = screen) {
    const level = Math.floor(state.xp / 120) + 1;
    const navItems = [
      ['home', '⌂', 'ホーム'], ['map', '▦', 'ワールド'], ['review', '↺', '復習'], ['profile', '○', '記録'],
    ];
    return `<div class="wrap"><header class="topbar"><div class="brand"><div class="brand-mark" aria-hidden="true">Q</div><div class="brand-text">情報処理クエスト<small>LEARNING STUDIO</small></div></div><div class="hud" aria-label="学習ステータス"><div class="hud-pill gold"><span class="emoji">LV</span>${level}</div><div class="hud-pill cyan coins"><span class="emoji">COIN</span> ${state.coins}</div><div class="hud-pill coral"><span class="emoji">連続</span> ${state.streak}日</div></div></header><main>${body}</main><footer class="footer-note">教材はオリジナル問題です · 2026年度現行制度を基準 · 制度情報確認日 ${esc(content.updated || '2026-11-23')}</footer></div><nav class="bottom-nav" aria-label="メインメニュー"><div class="bottom-nav-inner">${navItems.map(([id, icon, label]) => `<button type="button" class="nav-btn ${active === id ? 'active' : ''}" data-action="nav" data-tab="${id}" ${active === id ? 'aria-current="page"' : ''}><span class="nav-ico" aria-hidden="true">${icon}</span>${label}</button>`).join('')}</div></nav>`;
  }
  function trackTabs() { return `<div class="track-tabs" role="group" aria-label="試験区分を選択">${Object.entries(TRACKS).map(([id, item]) => `<button type="button" class="track-tab ${state.track === id ? 'active' : ''}" data-action="track" data-track="${id}" aria-pressed="${state.track === id}"><span class="track-abbr">${id}</span>${item.label}</button>`).join('')}</div>`; }
  function progressBar(current, total, title = '進捗') { const percent = total ? Math.round(100 * current / total) : 0; return `<div class="progress-track" role="progressbar" aria-label="${esc(title)}" aria-valuenow="${current}" aria-valuemin="0" aria-valuemax="${total}"><div class="progress-fill" style="width:${percent}%"></div></div>`; }
  function worldCard(w) {
    const count = countAttempted(w.id), total = worldQuestions(w.id).length;
    return `<button type="button" class="world-card" data-action="world" data-world="${esc(w.id)}" style="--world-bg:${esc(w.color || '#533d83')}"><div class="top"><span class="world-icon" aria-hidden="true">${esc(w.icon)}</span><span class="level">${count ? '進行中' : '未着手'}</span></div><h3>${esc(w.title)}</h3><p>${esc(w.description)}</p>${progressBar(count, total, w.title)}<div class="progress-label"><span>${count}/${total} 問</span><span>${total ? Math.round(100 * count / total) : 0}%</span></div></button>`;
  }
  function home() {
    const worlds = content.worlds.filter(w => w.track === state.track);
    const due = dueQuestions().length;
    const done = completedToday();
    const questSteps = [['01', 'ウォームアップ', '期限の来た復習を2問'], ['02', '新しい発見', '新しい知識を2問'], ['03', 'ミニボス', '考える問題を1問']];
    return shell(`<div class="main-grid"><div><p class="eyebrow">TODAY'S STUDY</p><h1 class="page-title">今日も、ひとつずつ。</h1><p class="page-subtitle">図で理解して、毎日続ける。情報処理試験の学習をもっと軽やかに。</p><div class="section-heading"><h2>挑戦するコース</h2></div>${trackTabs()}<section class="card hero" aria-label="今日のクエスト"><div class="hero-content"><div class="tag cyan">${done ? '本日の学習を完了' : '今日のクエスト'} · 5問</div><h2>${done ? '今日の学習、<br><span>完了しました。</span>' : '今日の5問から、<br><span>理解を深めよう。</span>'}</h2><p>${done ? '新しい知識を積み重ねました。気になるワールドや復習にも進めます。' : `${TRACKS[state.track].label}の問題に挑戦。図解でしくみを確かめ、復習で知識を定着させましょう。`}</p><button type="button" class="primary-btn" data-action="daily">${done ? 'もう一度取り組む' : '5問のクエストを始める'}</button></div><div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="planet">${TRACKS[state.track].icon}</div><div class="spark a">✦</div><div class="spark b">✧</div></div></section><div class="section-heading"><div><h2>学習ワールド</h2><p>気になる分野から進められます</p></div><button class="section-link" type="button" data-action="nav" data-tab="map">すべて見る</button></div><div class="world-grid">${worlds.map(worldCard).join('')}</div></div><aside class="stack"><div class="card pad"><div class="side-card-title"><h3>今日のプラン</h3><span class="orbit-icon" aria-hidden="true">PLAN</span></div>${questSteps.map(([icon, title, desc]) => `<div class="quest-step"><span class="step-icon" aria-hidden="true">${icon}</span><div><strong>${title}</strong><small>${desc}</small></div></div>`).join('')}<div style="margin-top:15px">${progressBar(done ? 5 : 0, 5, '今日のクエスト')}<div class="progress-label"><span>${done ? '5/5 完了' : '0/5 本日のチャレンジ'}</span><span>+30 XP</span></div></div></div><div class="card pad"><div class="side-card-title"><h3>復習のタイミング</h3><span class="orbit-icon" aria-hidden="true">REVIEW</span></div><p class="page-subtitle" style="margin:0 0 16px">${due ? `復習のタイミングが来た問題が <b style="color:var(--gold)">${due}問</b> あります。` : 'いま復習待ちの問題はありません。新しい問題に進みましょう。'}</p><button type="button" class="ghost-btn full" data-action="nav" data-tab="review">復習へ</button></div><div class="notice"><strong>試験制度のお知らせ</strong><p>2026年度はCBT方式。2027年度から制度変更が予定されています。現行対策と新制度案を分けて確認できます。</p><button type="button" class="section-link" data-action="nav" data-tab="profile">試験情報を見る</button></div></aside></div>`);
  }
  function map() {
    const worlds = content.worlds.filter(w => w.track === state.track);
    const attempted = trackQuestions().filter(q => state.attempts[q.id]).length;
    return shell(`<p class="eyebrow">WORLD MAP</p><h1 class="page-title">学習ワールド</h1><p class="page-subtitle">気になる分野を選んで、知識のマップを広げよう。</p><div class="section-heading"><h2>コース</h2></div>${trackTabs()}<div class="card pad" style="margin-top:8px"><div class="progress-label"><span>${TRACKS[state.track].label}の探索</span><strong>${attempted}/${trackQuestions().length}問</strong></div>${progressBar(attempted, trackQuestions().length, 'コースの探索')}</div><div class="section-heading"><div><h2>${TRACKS[state.track].title}</h2><p>各ワールドには図解付きの選択問題と記述問題があります</p></div></div><div class="world-grid">${worlds.map(worldCard).join('')}</div><div class="callout" style="margin-top:20px"><strong>学び方のヒント</strong><p>正解するだけでなく、解説の図を動かして「なぜそうなるか」を見てみましょう。間違えた問題は復習のタイミングに戻ってきます。</p></div>`,'map');
  }
  function review() {
    const due = dueQuestions();
    const mistakes = trackQuestions().filter(q => state.attempts[q.id] && state.attempts[q.id].correctCount < state.attempts[q.id].count);
    const learned = trackQuestions().filter(q => state.attempts[q.id]).length;
    return shell(`<p class="eyebrow">REVIEW LAB</p><h1 class="page-title">復習ラボ</h1><p class="page-subtitle">思い出す練習で、覚えた知識を使える力に変えよう。</p><div class="section-heading"><h2>コース</h2></div>${trackTabs()}<div class="stat-grid"><div class="stat"><b>${due.length}</b><span>今日の復習</span></div><div class="stat"><b>${mistakes.length}</b><span>つまずいた問題</span></div><div class="stat"><b>${learned}</b><span>挑戦済み</span></div></div><div class="section-heading"><div><h2>復習する</h2><p>正解後は1・3・7・14日を目安に再登場</p></div></div>${due.length ? `<div class="card pad"><p class="page-subtitle" style="margin:0 0 17px">${due.length}問が復習のタイミングです。</p><button class="primary-btn full" type="button" data-action="review-start">復習を開始</button></div><div class="panel-list" style="margin-top:13px">${due.slice(0, 6).map(q => `<div class="list-item"><span class="list-ico" aria-hidden="true">${worldById.get(q.world)?.icon || '📘'}</span><span class="list-body"><strong>${esc(q.topic)}</strong><small>${esc(worldById.get(q.world)?.title || '')}</small></span><span class="list-side">復習待ち</span></div>`).join('')}</div>` : `<div class="empty"><div class="empty-icon" aria-hidden="true">✓</div><h3>復習待ちはありません</h3><p>新しいワールドを進めると、あとで復習問題が届きます。</p><button class="secondary-btn" type="button" data-action="nav" data-tab="map">ワールドを見る</button></div>`}<div class="section-heading"><h2>もう一度チャレンジ</h2></div>${mistakes.length ? `<button class="list-item" data-action="retry-mistakes"><span class="list-ico" aria-hidden="true">↺</span><span class="list-body"><strong>つまずき特訓</strong><small>以前に間違えた問題をまとめて練習</small></span><span class="list-side">${mistakes.length}問</span></button>` : '<div class="callout"><strong>いい調子です！</strong><p>間違えた問題ができたら、ここからいつでも再挑戦できます。</p></div>'}`,'review');
  }
  function profile() {
    const all = content.questions;
    const attempted = all.filter(q => state.attempts[q.id]).length;
    const mastered = all.filter(q => (state.attempts[q.id]?.level || 0) >= 3).length;
    const answers = Object.values(state.attempts);
    const total = answers.reduce((n, a) => n + a.count, 0);
    const correct = answers.reduce((n, a) => n + a.correctCount, 0);
    const source = content.sources || {};
    return shell(`<p class="eyebrow">PLAYER PROFILE</p><h1 class="page-title">冒険の記録</h1><p class="page-subtitle">積み重ねた学習が、ここに残ります。この端末のブラウザに保存されます。</p><div class="section-heading"><h2>成長の記録</h2></div><div class="stat-grid"><div class="stat"><b>${state.xp}</b><span>合計 XP</span></div><div class="stat"><b>${attempted}</b><span>挑戦した問題</span></div><div class="stat"><b>${mastered}</b><span>定着した問題</span></div></div><div class="card pad" style="margin-top:12px"><div class="progress-label"><span>全教材の探索</span><strong>${attempted}/${all.length}問</strong></div>${progressBar(attempted, all.length, '全教材の探索')}<p class="page-subtitle">回答 ${total}回 · 正答 ${correct}回 · 連続クエスト ${state.streak}日</p></div><div class="section-heading"><div><h2>試験制度ガイド</h2><p>IPA公式情報をもとに整理 · 確認日 ${esc(content.updated || '2026-11-23')}</p></div></div><div class="notice"><strong>2026年度 現行対策</strong><p>3区分ともCBT方式です。名称は「科目A」「科目B」に変更。知識・技能範囲や問題数、試験時間、合格基準はCBT化によって変更されていません。</p></div><div class="panel-list" style="margin-top:12px"><div class="card pad"><h3>応用情報技術者（AP）</h3><p class="page-subtitle">科目A：四肢択一 80問・150分<br>科目B：記述 11問から5問選択・150分</p></div><div class="card pad"><h3>ネットワークスペシャリスト（NW）</h3><p class="page-subtitle">科目A-1：30問・50分／A-2：25問・40分<br>科目B-1：記述 3問から2問・90分<br>科目B-2：記述 2問から1問・120分</p></div><div class="card pad"><h3>情報処理安全確保支援士（SC）</h3><p class="page-subtitle">科目A-1：30問・50分／A-2：25問・40分<br>科目B：記述 4問から2問・150分</p></div></div><div class="section-heading"><h2>2027年度の制度変更案</h2></div><div class="callout"><strong>予定・検討中</strong><p>AP・NWは現行区分として2026年度で終了し、新たなプロフェッショナルデジタルスキル試験などへの再編が予定されています。SCは名称を継続し、内容と出題形式が変わる予定です。案のため、受験時は必ずIPAの最新情報をご確認ください。</p></div><div class="section-heading"><h2>公式情報</h2></div><div class="source-list">${[['応用情報技術者',source.ap || 'https://www.ipa.go.jp/shiken/kubun/ap.html'],['ネットワークスペシャリスト',source.nw || 'https://www.ipa.go.jp/shiken/kubun/nw.html'],['情報処理安全確保支援士',source.sc || 'https://www.ipa.go.jp/shiken/kubun/sc.html'],['2026年度 CBT試験',source.cbt || 'https://www.ipa.go.jp/shiken/2026/ap_koudo_sc_kikan.html'],['2027年度の制度見直し',source.reform || 'https://www.ipa.go.jp/shiken/minaoshi/index.html']].map(([label,url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} · IPA公式サイト</a>`).join('')}</div><div class="section-heading"><h2>設定</h2></div><div class="card pad"><button type="button" class="ghost-btn full" data-action="sound" aria-pressed="${state.sound}">効果音：${state.sound ? 'オン' : 'オフ'}</button><p class="page-subtitle">学習記録はこの端末のブラウザに保存されます。別の端末との同期はありません。</p></div>`,'profile');
  }

  function diagramSvg(q, phase) {
    const diagram = visualDescription(q);
    const stages = diagram.steps;
    const positions = [8, 127, 246];
    const colors = ['#254146', '#2c5051', phase ? '#346657' : '#294449'];
    const cards = stages.map((stage, i) => {
      const label = !phase && i === 2 ? '？' : stage;
      const lines = label.split('|');
      const firstY = lines.length === 1 ? 104 : lines.length === 2 ? 95 : 86;
      const words = lines.map((part, j) => `<text x="${positions[i] + 53}" y="${firstY + j * 18}" text-anchor="middle" style="font:700 16px sans-serif;fill:#eef6f1">${esc(part)}</text>`).join('');
      return `<rect class="${phase && i === 2 ? 'result-card' : ''}" x="${positions[i]}" y="48" width="106" height="91" rx="14" fill="${colors[i]}" stroke="#8bb9ab66"/><text x="${positions[i] + 53}" y="71" text-anchor="middle" style="font:700 14px sans-serif;fill:#b4d7cc">${['① 状況', '② 仕組み', '③ 結果'][i]}</text>${words}`;
    }).join('');
    const arrows = [119, 238].map(x => `<path d="M${x - 3} 92 l6 6 -6 6" fill="none" stroke="#8dd8c8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return `<svg viewBox="0 0 360 170" role="img" aria-label="${esc(diagram.description)}"><text x="180" y="29" text-anchor="middle" style="font:700 17px sans-serif;fill:#e9f2ed">${esc(q.topic)}</text>${cards}${arrows}<text x="180" y="159" text-anchor="middle" style="font:700 13.5px sans-serif;fill:#b5cec5">${phase ? '状況から結果までのつながり' : '結果を予想してから図を動かそう'}</text></svg>`;
  }
  function visualDescription(q) {
    const diagrams = {
      'ap-data-01': ['1010₂', '8+0+2+0', '10₁₀', '1の位のビットが立っている重みだけ足してみよう。', '8と2が立っているので、10進数では10になる。'],
      'ap-data-02': ['orders表', "status が|PAID", '支払済み|行数', 'WHEREで支払済みの行だけに絞る。', 'COUNT(*)が絞った後の行を数える。'],
      'ap-data-03': ['会員ID', '一意・|NULL不可', '重複を防ぐ', '主キーは一行を識別する値。', '同じ会員IDを持つ二行は登録できない。'],
      'ap-system-01': ['99% と 98%', '0.99 × 0.98', '97.02%', '直列では両方が動く必要がある。', '独立なら稼働率を掛けて97.02%。'],
      'ap-system-02': ['同じデータ', '2台に|複製', '1台故障に|耐える', 'RAID 1では同じデータを二つのディスクに書く。', '一台が壊れても読めるが、誤削除への備えには別途バックアップが必要。'],
      'ap-system-03': ['引落し', '入金', '両方か|全部取消', '振込には引落しと入金の両方が必要。', '原子性は片方だけ成功する状態を防ぐ。'],
      'ap-dev-01': ['1つの関数', '単独で|検証', '単体テスト', '割引計算の関数だけを取り出す。', '一つの部品を確かめるので単体テスト。'],
      'ap-dev-02': ['工程の依存', '余裕時間|ゼロ', '納期に直結', '各作業に使える余裕時間を調べる。', '余裕時間が0の作業列がクリティカルパス。'],
      'ap-dev-03': ['到着20件/秒', '処理15件/秒', '毎秒5件増', '到着が処理能力を上回っている。', '未処理は20−15で毎秒5件ずつ増える。'],
      'ap-business-01': ['初期100万円', '純効果|20万円/年', '5年で回収', '毎年の純効果は30−10で20万円。', '100万円を年20万円で割ると5年。'],
      'ap-business-02': ['自社の|熟練者', '内部の|有利な要因', '強み', 'SWOTでは内部か外部かを分ける。', '自社にいる熟練者は内部の有利な要因、つまり強み。'],
      'ap-business-03': ['サービス停止', '復旧までの|目標時間', '4時間以内', 'RTOは復旧までに許される時間。', 'RTOが4時間なら、停止から4時間以内の復旧を目標とする。'],
      'nw-ip-01': ['.64 /27', '32個:|.64〜.95', '放送先 .95', '/27のアドレス範囲は32個。', '末尾の.95がブロードキャストアドレス。'],
      'nw-ip-02': ['/24', '2⁸=256個', 'ホスト254個', '/24のホスト部は8ビットで256個。', 'ネットワーク用とブロードキャスト用を除き254個。'],
      'nw-ip-03': ['同じスイッチ', 'VLANで|論理分割', '放送範囲を|分ける', 'VLANは一台のスイッチ上でも論理的に分割できる。', '異なるVLANのL2ブロードキャストは混ざらない。'],
      'nw-protocol-01': ['端末 SYN', 'サーバ|SYN/ACK', '端末 ACK', 'TCP接続は端末からのSYNで始まる。', 'SYN、SYN/ACK、ACKの順で接続を確立する。'],
      'nw-protocol-02': ['ドメイン名', 'Aレコード', 'IPv4|アドレス', 'DNSレコードには用途別の種類がある。', 'Aレコードが名前をIPv4アドレスに対応付ける。'],
      'nw-protocol-03': ['端末と|サーバ', 'TLSで|通信保護', '経路の|盗聴対策', 'TLSの保護対象は通信中のデータ。', '通信経路上の盗聴・改ざんを防ぐが、端末内の感染は防がない。'],
      'nw-route-01': ['10.1.2.3', '/8 と /16|に一致', '/16を選択', '宛先は二つの経路に一致する。', 'より具体的な/16を最長一致で選ぶ。'],
      'nw-route-02': ['宛先への経路', '具体的な|経路なし', '0.0.0.0/0', 'まず宛先に一致する具体的な経路を探す。', 'なければ全IPv4アドレスに一致するデフォルトルートを使う。'],
      'nw-route-03': ['L2接続が輪', '一部ポートを|転送停止', 'ループ防止', '輪のまま転送するとフレームが回り続ける。', 'STPは一部のポートを転送しない状態にしてループを防ぐ。'],
      'nw-design-01': ['社内の|複数端末', 'IPとポート|を変換', '1公開IP|を共有', 'アドレスだけでは複数通信の区別が難しい。', 'NAPTはポートも変換し、一つの公開IPを複数端末で共有できる。'],
      'nw-design-02': ['100 Mbit/s', '8 bitで|1 byte', '12.5 MB/s', 'bitをbyteに換算するには8で割る。', '100÷8=12.5。実際には付加情報でさらに遅くなる。'],
      'nw-design-03': ['TTL=1,2,3…', '各中継点が|応答', '経路を推定', 'TTLの小さいパケットは途中で期限切れになる。', 'TTLを増やして各中継点の応答を得ることで経路を推定する。'],
      'sc-crypto-01': ['文書の|ハッシュ', '秘密鍵で|署名', '公開鍵で|検証', '署名の対象になる文書のハッシュを作る。', '公開鍵で署名と文書の整合性を確認する。署名だけでは秘密にできない。'],
      'sc-crypto-02': ['同じ|パスワード', '別々の|ソルト', '保存値が|変わる', 'ソルトはハッシュ化前に加える利用者ごとの値。', '同じパスワードでも保存値が異なり、事前計算表の使い回しを難しくする。'],
      'sc-crypto-03': ['知識:|パスワード', '所持:|認証アプリ', '多要素認証', 'パスワードは知識要素。', '端末の所持要素も合わせると、異なる種類の要素を使う多要素認証になる。'],
      'sc-web-01': ['利用者入力', 'SQL構文と|値を分離', '値を|バインド', '入力をSQL文字列に直接連結しない。', 'プレースホルダに値をバインドして、入力をSQL命令として解釈させない。'],
      'sc-web-02': ['利用者の投稿', 'HTML本文用に|エスケープ', '文字として|表示', '投稿文をそのままHTML本文へ入れるとタグとして動く恐れがある。', '出力先の文脈に合わせてエスケープすれば文字として表示できる。'],
      'sc-web-03': ['別サイトから|送金要求', 'CSRFトークン|を検証', '偽造を拒否', 'ログイン済みのブラウザでも要求の出所を確かめる。', '予測困難なトークンを検証し、別サイトからの偽造要求を拒否する。'],
      'sc-incident-01': ['感染の疑い', '端末を隔離', 'ログを保全', '感染端末からの横展開を抑える。', '隔離とログ保全を両立して、被害範囲を調べる。'],
      'sc-incident-02': ['サーバA・B|の時刻', 'NTPで同期', '正しい|前後関係', '時刻のずれたログは前後関係を誤らせる。', '時刻同期により複数サーバの出来事を並べて調べられる。'],
      'sc-incident-03': ['端末の挙動', 'EDRで収集', '検知・調査', 'EDRは端末上のプロセスや通信などの挙動を見る。', '収集した挙動を不審な活動の検知と調査に使う。'],
      'sc-risk-01': ['発生可能性', '影響度', '優先順位', 'リスクは起きやすさだけでは判断できない。', '起きたときの影響も合わせ、対策の優先順位を決める。'],
      'sc-risk-02': ['閲覧だけ必要', '更新権限は|付けない', '被害を限定', '担当業務に必要な操作だけを洗い出す。', '余分な更新権限を与えないことで誤操作や悪用の影響を減らす。'],
      'sc-risk-03': ['障害発生', '戻せる|データの時点', '1時間前以内', 'RPOは失っても許容できるデータの時間幅。', '1時間前以内の状態へ戻せることが目標。復旧所要時間はRTO。'],
      'ap-b-01': ['orders表', 'WHEREで|PAIDに絞る', 'COUNT(*)', '支払済みだけが集計の対象。', "WHERE status = 'PAID' を置いてからCOUNT(*)で数える。"],
      'ap-b-02': ['A後に|B・C並行', '長いC側|5日', 'A→C→D|8日', 'DはBとCの両方が終わるまで始められない。', '2+5+1=8日となるA→C→Dがクリティカルパス。'],
      'nw-b-01': ['.64〜.95', '両端を除く', '.65〜.94', '/27の範囲は32個のアドレス。', '最初と最後はホストに割り当てないので.65〜.94。'],
      'nw-b-02': ['DNSは成功', 'FWが443を|DROP', '443を|限定許可', '名前解決は成功しているのでDNSは原因ではない。', 'FWで端末からWebサーバへのTCP 443だけを許可する。'],
      'sc-b-01': ['入力をSQLへ|文字列連結', '構文と値を|分離', '値を|バインド', '入力がSQLの命令部分になる構造を直す。', 'パラメータ化クエリにして値をバインドする。'],
      'sc-b-02': ['失敗→成功|→大量DL', '関連ログ|を保全', 'アカウント|を停止', '認証ログとダウンロードログを時刻付きで残す。', '該当アカウントの停止とセッション失効で追加操作を抑える。']
    };
    const item = diagrams[q.id] || [q.topic, '仕組みを確認', '結果を考える', q.hint || '条件を確認しよう。', q.explanation || '理由を確かめよう。'];
    const steps = item.slice(0, 3);
    return { steps, captions: item.slice(3), description: `${q.topic}の図解。${steps.join('、').replaceAll('|', '')}` };
  }
  function visualCaption(q, phase) {
    return visualDescription(q).captions[phase] || '';
  }
  function visual(q) { return `<div class="visual-box"><div class="visual-head"><span>図で理解する</span><button type="button" class="visual-toggle" data-action="visual">${ui.visualPhase ? '最初の図に戻す' : '図を動かす'}</button></div><div class="visual-scene">${diagramSvg(q, ui.visualPhase)}</div><div class="visual-caption">${esc(visualCaption(q, ui.visualPhase))}</div></div>`; }
  function question() {
    const session = state.activeSession;
    if (!session) return home();
    const q = questionById.get(session.ids[session.index]);
    if (!q) return home();
    const w = worldById.get(q.world);
    const isB = q.type === 'B';
    const choices = !isB ? `<div class="choice-list" role="group" aria-label="選択肢">${(q.choices || []).map((choice,i) => `<button type="button" class="choice ${ui.answered ? (i === q.answer ? 'reveal' : '') + (i === ui.selected ? (ui.isCorrect ? ' correct' : ' wrong') : '') : ''}" data-action="answer" data-index="${i}" ${ui.answered ? 'disabled' : ''}><span class="letter">${'ABCD'[i]}</span><span>${esc(choice)}</span></button>`).join('')}</div>` : `<label for="written-answer" class="tiny-label" style="display:block;margin-bottom:8px">あなたの解答（短い文でOK）</label><textarea id="written-answer" class="written-input" placeholder="理由や根拠を自分の言葉で書いてみよう" ${ui.answered ? 'disabled' : ''}>${esc(ui.written)}</textarea>${!ui.answered ? '<button type="button" class="primary-btn full" data-action="reveal-written" style="margin-top:12px">模範解答と比べる</button>' : ''}`;
    const answer = ui.answered ? `<div class="answer-box ${ui.isCorrect === false ? 'wrong' : ''}" aria-live="polite"><h3>${isB ? '解答を比べよう' : ui.isCorrect ? '正解です' : 'ここで覚えよう'}</h3>${isB ? `<div class="model-answer"><strong>解答例</strong><br>${esc(q.modelAnswer || q.explanation)}</div><div class="keyword-row">${(q.keywords || []).map(k => `<span>${esc(k)}</span>`).join('')}</div><p>${esc(q.explanation)}</p><p class="application"><strong>実務では：</strong>${esc(q.application || "理由を説明できるようにしましょう。")}</p><p>自分の答えに必要な要点が入っているか確認してください。</p><div class="answer-actions"><button type="button" class="ghost-btn" data-action="grade-written" data-correct="false">もう一度練習</button><button type="button" class="primary-btn" data-action="grade-written" data-correct="true">理解できた</button></div>` : `${ui.isCorrect ? "" : `<p><strong>正解：${esc(q.choices?.[q.answer] || "")}</strong></p>`}<p>${esc(q.explanation)}</p><p class="application"><strong>実務では：</strong>${esc(q.application || '理由を説明できるようにしましょう。')}</p><button type="button" class="primary-btn full" data-action="next">${session.index + 1 === session.ids.length ? '結果を見る' : '次の問題へ'}</button>`}</div>` : '';
    return shell(`<div class="question-layout"><div class="session-bar"><button type="button" class="session-exit" data-action="exit-session" aria-label="セッションを閉じる">✕</button>${progressBar(session.index, session.ids.length, 'クエスト進捗')}<span class="tiny-label">${session.index + 1}/${session.ids.length}</span></div><div class="card question-card"><div class="question-meta"><span class="tag">${esc(TRACKS[q.track]?.short || q.track)} · 科目${isB ? 'B' : 'A'}練習</span><span class="tag cyan">${esc(w?.icon || '📘')} ${esc(w?.title || '')}</span><span class="tag gold">難易度 ${q.difficulty || 1}/3</span></div><h1 class="question-title">${esc(q.topic)}</h1><p class="prompt">${esc(q.prompt)}</p>${visual(q)}${choices}${!ui.answered ? `<button type="button" class="hint-btn" data-action="hint">${ui.hintOpen ? 'ヒントを閉じる' : 'ヒントを見る'}</button>${ui.hintOpen ? `<div class="hint-box">${esc(q.hint || '図の流れを手がかりに考えましょう。')}</div>` : ''}` : ''}${answer}</div><p class="footer-note">本問題は学習用のオリジナル問題です。2026年度現行制度の出題分野を参考にしています。</p></div>`,'');
  }
  function complete() {
    const c = completion || { title: 'クエスト', correct: 0, ids: [], gained: 0, bonus: 0 };
    return shell(`<div class="completion card pad"><div class="trophy" aria-hidden="true">✓</div><p class="eyebrow">QUEST COMPLETE</p><h1>クエストを完了しました</h1><p>${esc(c.title)}を最後まで進めました。間違えた問題も、復習するたびに力になります。</p><div class="reward-row"><div class="reward"><b>+${c.gained + c.bonus}</b>XP</div><div class="reward"><b>${c.correct}/${c.ids.length}</b>理解できた</div></div>${c.bonus ? '<div class="callout"><strong>今日の継続ボーナス</strong><p>連続学習の記録が更新されました。明日も少しずつ続けましょう。</p></div>' : ''}<div class="answer-actions"><button type="button" class="ghost-btn" data-action="nav" data-tab="review">復習を見る</button><button type="button" class="primary-btn" data-action="nav" data-tab="home">ホームへ</button></div></div>`,'');
  }
  function render() {
    root.innerHTML = ({ home, map, review, profile, question, completion: complete })[screen]?.() || home();
    document.title = `${({home:'ホーム',map:'ワールド',review:'復習',profile:'マイページ',question:'クエスト',completion:'クリア'})[screen]} | 情報処理クエスト`;
  }
  root.addEventListener('click', event => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'nav') return nav(btn.dataset.tab);
    if (action === 'track') { state.track = btn.dataset.track; save(); render(); return; }
    if (action === 'daily') return startSession(dailyQueue(), 'daily', '今日のクエスト');
    if (action === 'world') { const w = worldById.get(btn.dataset.world); return startSession(worldQuestions(btn.dataset.world).map(q => q.id), 'world', w?.title || 'ワールド'); }
    if (action === 'review-start') return startSession(dueQuestions().map(q => q.id), 'review', '復習ラボ');
    if (action === 'retry-mistakes') return startSession(trackQuestions().filter(q => state.attempts[q.id] && state.attempts[q.id].correctCount < state.attempts[q.id].count).map(q => q.id), 'review', 'つまずき特訓');
    if (action === 'sound') { state.sound = !state.sound; save(); render(); return; }
    if (action === 'visual') { ui.visualPhase = 1 - ui.visualPhase; if (state.activeSession) { state.activeSession.ui = ui; save(); } render(); return; }
    if (action === 'hint') { ui.hintOpen = !ui.hintOpen; if (state.activeSession) { state.activeSession.ui = ui; save(); } render(); return; }
    if (action === 'exit-session') return nav('home');
    if (action === 'next') return nextQuestion();
    const session = state.activeSession;
    const q = session && questionById.get(session.ids[session.index]);
    if (!q) return;
    if (action === 'answer' && !ui.answered) { ui.selected = Number(btn.dataset.index); ui.isCorrect = ui.selected === q.answer; ui.answered = true; ui.visualPhase = 1; state.activeSession.ui = ui; markAnswer(q, ui.isCorrect); render(); return; }
    if (action === 'reveal-written' && !ui.answered) {
      const input = root.querySelector('#written-answer');
      ui.written = input?.value.trim() || '';
      if (!ui.written) { input?.focus(); input?.setAttribute('placeholder', 'まずは自分の考えを一文書いてみよう'); return; }
      ui.answered = true; ui.visualPhase = 1; state.activeSession.ui = ui; save(); render(); return;
    }
    if (action === 'grade-written' && ui.answered) { const correct = btn.dataset.correct === 'true'; markAnswer(q, correct); nextQuestion(); }
  });
  root.addEventListener('input', event => {
    if (event.target.id === 'written-answer') { ui.written = event.target.value; if (state.activeSession) { state.activeSession.ui = ui; save(); } }
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
  render();
})();
