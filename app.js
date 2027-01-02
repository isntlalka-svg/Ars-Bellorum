const $ = (id) => document.getElementById(id);
let Chess;
try {
  ({ Chess } = await import('https://cdn.jsdelivr.net/npm/chess.js@1.4.0/dist/esm/chess.js'));
} catch (primaryError) {
  try {
    ({ Chess } = await import('https://unpkg.com/chess.js@1.4.0/dist/esm/chess.js'));
  } catch (fallbackError) {
    document.body.innerHTML = '<main style="max-width:600px;margin:40px auto;padding:20px;color:#eee;font:16px system-ui"><h1>Ars Bellorum</h1><p>Не удалось загрузить шахматную библиотеку. Проверь подключение к интернету и обнови страницу.</p><p style="color:#aaa;font-size:12px">' + String(fallbackError.message || fallbackError) + '</p></main>';
    throw fallbackError;
  }
}
const FILES = 'abcdefgh';
const VALUES = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 100 };
const MEDIEVAL_FORMS = {
  k: `<path d="M50 8V25M40 16H60"/><path d="M34 31L38 22H62L66 31L63 42H37Z"/><path d="M39 42H61L67 78H33Z"/><path d="M29 81H71L77 91H23Z"/><path d="M34 52H66M38 62H62"/>`,
  q: `<path d="M25 27L34 39L43 22L50 37L58 22L67 39L76 27L70 58H30Z"/><path d="M31 61H69L73 78H27Z"/><path d="M24 81H76L82 92H18Z"/><circle cx="34" cy="24" r="4"/><circle cx="50" cy="17" r="4"/><circle cx="66" cy="24" r="4"/>`,
  r: `<path d="M27 25H39V36H47V25H59V36H69V25H79V43H73V78H27V43H21V25Z"/><path d="M37 47H63V78H37Z"/><path d="M43 53V65M57 53V65"/><path d="M22 81H78L83 92H17Z"/>`,
  b: `<path d="M50 14C38 25 33 37 37 49L43 58H57L63 49C67 37 62 25 50 14Z"/><path d="M38 58H62L68 78H32Z"/><path d="M25 81H75L81 92H19Z"/><path d="M50 23L43 39L50 47L57 39Z"/>`,
  n: `<path d="M27 78C25 64 27 52 35 43L31 29L43 18L53 29L69 31L78 45L69 52L64 78Z"/><path d="M42 35L52 39L60 47L51 49L44 44Z"/><path d="M62 39L65 39"/><path d="M31 81H69L77 92H23Z"/><path d="M39 54L33 64M48 58L44 72"/>`,
  p: `<path d="M50 18C39 18 33 27 35 37C36 44 42 49 50 49C58 49 64 44 65 37C67 27 61 18 50 18Z"/><path d="M38 51H62L68 78H32Z"/><path d="M25 81H75L81 92H19Z"/><path d="M50 22V12M44 17H56"/>`
};
function pieceSvg(piece) {
  const shade = piece.color === 'w' ? 'white' : 'black';
  return `<span class="piece ${shade}" aria-hidden="true"><svg viewBox="0 0 100 104" focusable="false"><g class="piece-silhouette">${MEDIEVAL_FORMS[piece.type] || MEDIEVAL_FORMS.p}<path class="piece-base-line" d="M27 87H73M33 95H67"/></g><path class="piece-engraving" d="M50 29V38M46 34H54M42 70H58"/></svg></span>`;
}
const OPENINGS = [
  ['Сицилианская защита', 'e4 c5'],
  ['Французская защита', 'e4 e6'],
  ['Защита Каро — Канн', 'e4 c6'],
  ['Скандинавская защита', 'e4 d5'],
  ['Защита Алехина', 'e4 Nf6'],
  ['Защита Пирца', 'e4 d6'],
  ['Современная защита', 'e4 g6'],
  ['Королевский гамбит', 'e4 e5 f4'],
  ['Венская партия', 'e4 e5 Nc3'],
  ['Шотландская партия', 'e4 e5 Nf3 Nc6 d4'],
  ['Русская партия (защита Петрова)', 'e4 e5 Nf3 Nf6'],
  ['Итальянская партия', 'e4 e5 Nf3 Nc6 Bc4'],
  ['Гамбит Эванса', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4'],
  ['Испанская партия', 'e4 e5 Nf3 Nc6 Bb5'],
  ['Четыре коня', 'e4 e5 Nf3 Nc6 Nc3 Nf6'],
  ['Дебют четырёх коней: вариант Рубинштейна', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5'],
  ['Старый индийский дебют', 'e4 e5 Nf3 Nc6 d3'],
  ['Защита Найдорфа', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],
  ['Сицилианская защита: дракон', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'],
  ['Сицилианская защита: вариант Свешникова', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5'],
  ['Защита Грюнфельда', 'd4 Nf6 c4 g6 Nc3 d5'],
  ['Нимцовичевская защита', 'e4 Nc6'],
  ['Голландская защита', 'd4 f5'],
  ['Ферзевый гамбит', 'd4 d5 c4'],
  ['Принятый ферзевый гамбит', 'd4 d5 c4 dxc4'],
  ['Славянская защита', 'd4 d5 c4 c6'],
  ['Защита Чигорина', 'd4 d5 c4 Nc6'],
  ['Будапештский гамбит', 'd4 Nf6 c4 e5'],
  ['Староиндийская защита', 'd4 Nf6 c4 g6 Nc3 Bg7'],
  ['Нимцо-индийская защита', 'd4 Nf6 c4 e6 Nc3 Bb4'],
  ['Защита Грюнфельда', 'd4 Nf6 c4 g6 Nc3 d5'],
  ['Каталонское начало', 'd4 Nf6 c4 e6 g3'],
  ['Лондонская система', 'd4 d5 Bf4'],
  ['Английское начало', 'c4'],
  ['Дебют Рети', 'Nf3 d5 c4'],
  ['Дебют Берда', 'f4 d5'],
  ['Система Колле', 'd4 d5 Nf3 Nf6 e3'],
  ['Система Стоуна — Уолла', 'd4 d5 e3 Nf6 f4']
].map(([name, moves]) => ({ name, moves: moves.split(' ').map(normalizeSan) }));

let game = new Chess();
let playerColor = 'w';
let style = 'chaos';
let selectedSquare = null;
let selectedLegal = [];
let analysisCandidates = [];
let rawAnalysisCandidates = [];
let selectedCandidateIndex = 0;
let engineWorker = null;
let engineReady = false;
let engineTimer = null;
let requestTimer = null;
let currentSearch = null;
let engineBootAttempt = 0;
let lastEngineInfo = '';
let activeBoardDrag = null;
let suppressNextBoardClick = false;
let computerStartTimer = null;
let lastComputerMove = null;

function normalizeSan(san) { return String(san).replace(/[+#?!]+/g, '').replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O'); }
function setEngineStatus(state, message) {
  $('engineDot').className = `status-dot ${state}`;
  $('engineStatus').textContent = message;
}
function errorBox(message) { $('engineError').textContent = message; $('engineError').classList.remove('hidden'); }
function clearError() { $('engineError').classList.add('hidden'); $('engineError').textContent = ''; }
function myTurn() { return game.turn() === playerColor; }
function gameOverText() {
  if (game.isCheckmate()) return `Мат. Победили ${game.turn() === 'w' ? 'чёрные' : 'белые'}.`;
  if (game.isStalemate()) return 'Пат. Ничья.';
  if (game.isThreefoldRepetition()) return 'Троекратное повторение. Ничья.';
  if (game.isInsufficientMaterial()) return 'Недостаточно материала. Ничья.';
  if (game.isDraw()) return 'Ничья.';
  return '';
}
function currentTurnText() {
  const over = gameOverText();
  if (over) return over;
  if (currentSearch?.mode === 'computer') return 'Компьютер выбирает ход…';
  if (myTurn()) return game.isCheck() ? 'Твой ход — король под шахом' : 'Твой ход';
  return game.isCheck() ? 'Компьютер под шахом — ищет выход' : 'Ход компьютера';
}
function renderBoard() {
  const boardElement = $('board');
  boardElement.innerHTML = '';
  const matrix = game.board();
  const verboseHistory = game.history({ verbose: true });
  const lastMove = verboseHistory[verboseHistory.length - 1];
  const lastFrom = lastMove && lastMove.from;
  const lastTo = lastMove && lastMove.to;
  const recommended = analysisCandidates[selectedCandidateIndex];
  const recommendedFrom = recommended && recommended.move.from;
  const recommendedTo = recommended && recommended.move.to;
  for (let screenRank = 0; screenRank < 8; screenRank++) {
    for (let screenFile = 0; screenFile < 8; screenFile++) {
      const rank = playerColor === 'w' ? 7 - screenRank : screenRank;
      const file = playerColor === 'w' ? screenFile : 7 - screenFile;
      const squareName = `${FILES[file]}${rank + 1}`;
      const piece = matrix[7 - rank][file];
      const light = (file + rank) % 2 === 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `square ${light ? 'light' : 'dark'}`;
      button.dataset.square = squareName;
      button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-label', `${squareName}${piece ? ` ${piece.color === 'w' ? 'белая' : 'чёрная'} ${piece.type}` : ''}`);
      if (squareName === lastFrom || squareName === lastTo) button.classList.add('last-move');
      if (squareName === selectedSquare) button.classList.add('selected');
      const legalMove = selectedLegal.find(move => move.to === squareName);
      if (legalMove) button.classList.add('legal', legalMove.captured ? 'capture' : 'quiet');
      if (squareName === recommendedFrom) button.classList.add('recommended-from');
      if (squareName === recommendedTo) button.classList.add('recommended-to');
      if (screenRank === 7) {
        const coord = document.createElement('span'); coord.className = 'coord'; coord.textContent = FILES[file]; button.appendChild(coord);
      } else if (screenFile === 0) {
        const coord = document.createElement('span'); coord.className = 'coord'; coord.textContent = String(rank + 1); button.appendChild(coord);
      }
      if (piece) {
        const holder = document.createElement('span');
        holder.innerHTML = pieceSvg(piece);
        button.appendChild(holder.firstElementChild);
      }
      button.addEventListener('click', () => onSquareClick(squareName));
      boardElement.appendChild(button);
    }
  }
  $('turnLabel').textContent = currentTurnText();
  $('moveCounter').textContent = `Ход ${game.moveNumber()}`;
  $('orientationLabel').textContent = `Твои фигуры: ${playerColor === 'w' ? 'белые' : 'чёрные'}`;
  $('checkLabel').textContent = game.isCheck() ? 'ШАХ' : '';
  $('instruction').textContent = gameOverText() || (myTurn()
    ? (engineReady ? 'Твой ход. Сделай ход на доске — компьютер автоматически ответит.' : 'Твой ход. Движок подключается; после хода компьютер ответит, когда будет готов.')
    : (engineReady ? 'Компьютер думает и скоро сделает ход.' : 'Сейчас должен ходить компьютер. Подключи Stockfish кнопкой выше.'));
  $('analyzeBtn').textContent = currentSearch?.mode === 'computer' ? 'Компьютер думает…' : 'Подсказать ход';
  $('analyzeBtn').disabled = !myTurn() || !!gameOverText() || !engineReady || !!currentSearch;
  $('undoBtn').disabled = !verboseHistory.some(move => move.color === playerColor);
  if ($('applyBtn')) $('applyBtn').textContent = 'Сыграть подсказку';
  renderOpening();
  renderHistory();
}
function selectBoardSquare(square) {
  const piece = game.get(square);
  if (piece && piece.color === game.turn()) {
    selectedSquare = square;
    selectedLegal = game.moves({ square, verbose: true });
  } else {
    selectedSquare = null;
    selectedLegal = [];
  }
}
function onSquareClick(square) {
  if (!myTurn() || currentSearch?.mode === 'computer') return;
  if (suppressNextBoardClick) { suppressNextBoardClick = false; return; }
  if (gameOverText()) return;
  if (selectedSquare) {
    const move = selectedLegal.find(m => m.to === square);
    if (move) { makeBoardMove(move); return; }
  }
  selectBoardSquare(square);
  renderBoard();
}
function makeBoardMove(move) {
  if (!myTurn() || gameOverText()) return;
  try {
    const made = game.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
    if (!made) return;
    afterPositionChange();
  } catch (e) { errorBox(`Не удалось записать ход: ${e.message}`); }
}
function beginBoardDrag(event) {
  if (!myTurn() || currentSearch?.mode === 'computer') return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  if (gameOverText()) return;
  const squareElement = event.target.closest('.square');
  if (!squareElement) return;
  const from = squareElement.dataset.square;
  const piece = game.get(from);
  if (!piece || piece.color !== game.turn()) return;
  selectedSquare = from;
  selectedLegal = game.moves({ square: from, verbose: true });
  const ghost = document.createElement('div');
  ghost.className = 'piece-drag-ghost';
  ghost.innerHTML = pieceSvg(piece);
  document.body.appendChild(ghost);
  activeBoardDrag = { pointerId: event.pointerId, from, piece, ghost };
  moveDragGhost(event.clientX, event.clientY);
  event.preventDefault();
}
function moveDragGhost(x, y) {
  if (!activeBoardDrag) return;
  activeBoardDrag.ghost.style.left = `${x}px`;
  activeBoardDrag.ghost.style.top = `${y}px`;
  document.querySelectorAll('.square.drag-over').forEach(el => el.classList.remove('drag-over'));
  const target = document.elementFromPoint(x, y)?.closest('.square');
  if (target) target.classList.add('drag-over');
}
function endBoardDrag(event) {
  if (!activeBoardDrag || event.pointerId !== activeBoardDrag.pointerId) return;
  const drag = activeBoardDrag;
  activeBoardDrag = null;
  drag.ghost.remove();
  document.querySelectorAll('.square.drag-over').forEach(el => el.classList.remove('drag-over'));
  const targetElement = document.elementFromPoint(event.clientX, event.clientY)?.closest('.square');
  const to = targetElement?.dataset.square;
  const move = to && selectedLegal.find(m => m.to === to);
  suppressNextBoardClick = true;
  setTimeout(() => { suppressNextBoardClick = false; }, 0);
  if (move) {
    makeBoardMove(move);
    return;
  }
  if (to && to !== drag.from) {
    const targetPiece = game.get(to);
    if (targetPiece && targetPiece.color === game.turn()) selectBoardSquare(to);
    else selectBoardSquare(drag.from);
  } else {
    selectBoardSquare(drag.from);
  }
  renderBoard();
}
function cancelBoardDrag() {
  if (!activeBoardDrag) return;
  activeBoardDrag.ghost.remove();
  activeBoardDrag = null;
  document.querySelectorAll('.square.drag-over').forEach(el => el.classList.remove('drag-over'));
  renderBoard();
}
function clearAnalysis() {
  analysisCandidates = [];
  rawAnalysisCandidates = [];
  selectedCandidateIndex = 0;
  $('analysisResult').classList.add('hidden');
  $('candidateList').innerHTML = '';
}
function stopCurrentSearch() {
  if (requestTimer) clearTimeout(requestTimer);
  requestTimer = null;
  if (currentSearch && engineWorker) {
    try { engineWorker.postMessage('stop'); } catch (_) {}
  }
  currentSearch = null;
  $('progressLine').classList.add('hidden');
}
function afterPositionChange() {
  clearAnalysis(); clearError();
  selectedSquare = null; selectedLegal = [];
  lastComputerMove = null;
  renderBoard();
  scheduleComputerTurn();
}
function scheduleComputerTurn() {
  if (computerStartTimer) clearTimeout(computerStartTimer);
  if (gameOverText() || myTurn() || currentSearch) return;
  if (!engineReady) {
    setEngineStatus('loading', 'Ожидаю подключения движка для хода компьютера…');
    return;
  }
  computerStartTimer = setTimeout(() => {
    computerStartTimer = null;
    startSearch('computer');
  }, 250);
}
function renderHistory() {
  const history = game.history();
  if (!history.length) { $('historyList').textContent = 'Пока ходов нет.'; return; }
  let html = '';
  for (let i = 0; i < history.length; i += 2) {
    const white = history[i] || '';
    const black = history[i + 1] || '';
    html += `<span class="history-pair"><strong>${Math.floor(i / 2) + 1}.</strong> ${escapeHtml(white)} ${escapeHtml(black)}</span>`;
  }
  $('historyList').innerHTML = html;
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function renderOpening() {
  const hist = game.history().map(normalizeSan);
  let best = null;
  for (const opening of OPENINGS) {
    if (opening.moves.length > hist.length) continue;
    const prefixMatches = opening.moves.every((move, i) => move === hist[i]);
    if (prefixMatches && (!best || opening.moves.length > best.moves.length)) best = opening;
  }
  $('openingName').textContent = best ? best.name : 'Пока не распознан';
  $('openingHint').textContent = best
    ? `Совпадение по первым ${best.moves.length} полуходам. Название уточняется по мере развития партии.`
    : 'Дебют определяется автоматически по последовательности ходов. Ничего выбирать не нужно.';
}

function startEngine() {
  stopCurrentSearch();
  engineBootAttempt++;
  const attemptId = engineBootAttempt;
  engineReady = false;
  clearError();
  if (engineWorker) { try { engineWorker.terminate(); } catch (_) {} }
  if (engineTimer) clearTimeout(engineTimer);
  setEngineStatus('loading', 'Загружаю локальный Stockfish 19 Lite…');
  renderBoard();
  try {
    // The engine and its WASM file are served from this GitHub Pages project.
    engineWorker = new Worker('./stockfish-19-lite-single.js');
  } catch (e) {
    engineFailure(`Браузер не смог создать Worker: ${e.message}`);
    return;
  }
  engineWorker.onmessage = (event) => {
    if (attemptId !== engineBootAttempt) return;
    const line = typeof event.data === 'string' ? event.data : String(event.data ?? '');
    if (line.startsWith('Aborted(') || line.startsWith('ENGINE_ABORT')) {
      engineFailure(`Stockfish прервал запуск: ${line}`);
      return;
    }
    handleEngineLine(line);
  };
  engineWorker.onerror = (event) => {
    if (attemptId !== engineBootAttempt) return;
    const detail = event.message || 'не удалось загрузить локальный файл движка';
    engineFailure(`Ошибка Worker: ${detail}. Проверь наличие stockfish-19-lite-single.js и stockfish-19-lite-single.wasm в корне репозитория.`);
  };
  engineWorker.onmessageerror = () => {
    if (attemptId === engineBootAttempt) engineFailure('Браузер не смог прочитать ответ движка. Обнови страницу и проверь файлы Stockfish.');
  };

  // Stockfish accepts UCI commands once its worker script has initialized.
  engineWorker.postMessage('uci');

  engineTimer = setTimeout(() => {
    if (!engineReady && attemptId === engineBootAttempt) {
      engineFailure('Stockfish не ответил за 30 секунд. Проверь, что оба файла движка загружены в корень репозитория и открываются без ошибки.');
    }
  }, 30000);
}
function engineFailure(message) {
  engineReady = false;
  currentSearch = null;
  if (requestTimer) clearTimeout(requestTimer);
  requestTimer = null;
  if (engineTimer) clearTimeout(engineTimer);
  setEngineStatus('error', 'Ошибка подключения движка');
  $('progressLine').classList.add('hidden');
  $('analyzeBtn').disabled = true;
  errorBox(`${message} Если ошибка повторится, пришли мне этот текст и скриншот.`);
  renderBoard();
}
function handleEngineLine(line) {
  if (line === 'uciok') {
    engineWorker.postMessage('setoption name Threads value 1');
    engineWorker.postMessage('setoption name MultiPV value 8');
    engineWorker.postMessage('isready');
    return;
  }
  if (line === 'readyok') {
    engineReady = true;
    if (engineTimer) clearTimeout(engineTimer);
    setEngineStatus('ready', 'Stockfish 19 Lite подключён локально');
    clearError(); renderBoard(); scheduleComputerTurn(); return;
  }
  if (line.startsWith('info ')) {
    lastEngineInfo = line;
    if (!currentSearch) return;
    const parsed = parseInfoLine(line);
    if (parsed) {
      const existing = currentSearch.candidates.get(parsed.multipv);
      if (!existing || parsed.depth >= existing.depth) currentSearch.candidates.set(parsed.multipv, parsed);
      $('engineStatus').textContent = `Анализирую позицию · глубина ${parsed.depth || '…'}`;
    }
    return;
  }
  if (line.startsWith('bestmove ')) finishSearch(line);
}
function parseInfoLine(line) {
  const depth = Number((line.match(/\bdepth (\d+)/) || [])[1] || 0);
  const multipv = Number((line.match(/\bmultipv (\d+)/) || [])[1] || 1);
  const cpMatch = line.match(/\bscore cp (-?\d+)/);
  const mateMatch = line.match(/\bscore mate (-?\d+)/);
  const pv = (line.match(/\bpv (.+)$/) || [])[1];
  if (!pv) return null;
  return { depth, multipv, cp: cpMatch ? Number(cpMatch[1]) : null, mate: mateMatch ? Number(mateMatch[1]) : null, pv: pv.trim().split(/\s+/) };
}
function startAnalysis() { startSearch('hint'); }
function startSearch(mode) {
  if (!engineReady || gameOverText() || currentSearch) return;
  if (mode === 'hint' && !myTurn()) return;
  if (mode === 'computer' && myTurn()) return;
  clearError();
  if (mode === 'hint') clearAnalysis();
  const depth = Number($('depth').value || 10);
  const elo = $('elo').value || 'max';
  const fen = game.fen();
  currentSearch = { mode, fen, depth, candidates: new Map(), started: Date.now() };
  $('progressLine').classList.remove('hidden');
  $('analyzeBtn').disabled = true;
  setEngineStatus('loading', mode === 'computer' ? 'Компьютер обдумывает ход…' : 'Подбираю подсказку…');
  requestTimer = setTimeout(() => {
    if (!currentSearch) return;
    const failedMode = currentSearch.mode;
    stopCurrentSearch();
    setEngineStatus('error', 'Движок не завершил поиск');
    errorBox(failedMode === 'computer'
      ? 'Компьютер не успел выбрать ход. Попробуй уменьшить глубину и нажать «Подключить».'
      : 'Анализ слишком долго не отвечает. Попробуй меньшую глубину.');
    renderBoard();
  }, 90000);
  engineWorker.postMessage(`setoption name UCI_LimitStrength value ${elo === 'max' ? 'false' : 'true'}`);
  if (elo !== 'max') engineWorker.postMessage(`setoption name UCI_Elo value ${elo}`);
  engineWorker.postMessage('setoption name MultiPV value 8');
  engineWorker.postMessage(`position fen ${fen}`);
  engineWorker.postMessage(`go depth ${depth}`);
}
function uciToMove(uci, sourceGame) {
  if (!uci || uci.length < 4) return null;
  const from = uci.slice(0, 2), to = uci.slice(2, 4), promotion = uci[4] || 'q';
  const legal = sourceGame.moves({ verbose: true }).find(m => m.from === from && m.to === to && (!m.promotion || m.promotion === promotion));
  if (!legal) return null;
  return { from, to, promotion: legal.promotion || promotion, san: legal.san, captured: legal.captured, piece: legal.piece, flags: legal.flags };
}
function finishSearch(line) {
  if (!currentSearch) return;
  if (requestTimer) clearTimeout(requestTimer);
  requestTimer = null;
  const search = currentSearch; currentSearch = null;
  $('progressLine').classList.add('hidden');
  setEngineStatus('ready', 'Stockfish 19 Lite подключён локально');
  if (game.fen() !== search.fen) { renderBoard(); return; }
  const candidates = [...search.candidates.values()]
    .filter(c => c.pv && c.pv.length && (c.cp !== null || c.mate !== null))
    .sort((a, b) => a.multipv - b.multipv)
    .map(info => {
      const move = uciToMove(info.pv[0], new Chess(search.fen));
      if (!move) return null;
      const features = inspectCandidate(search.fen, move, info.pv);
      return { ...info, move, features, score: info.mate !== null ? (info.mate > 0 ? 50000 - info.mate * 100 : -50000 - info.mate * 100) : info.cp };
    }).filter(Boolean);
  if (!candidates.length) {
    const uci = (line.match(/^bestmove\s+(\S+)/) || [])[1];
    const fallbackMove = uciToMove(uci, new Chess(search.fen));
    if (fallbackMove) candidates.push({ move: fallbackMove, cp: null, mate: null, pv: [uci], features: {}, score: 0, multipv: 1 });
  }
  if (!candidates.length) {
    errorBox('Движок ответил, но не вернул допустимый ход. Попробуй подключить его снова.');
    renderBoard(); return;
  }
  rawAnalysisCandidates = candidates.slice();
  analysisCandidates = chooseByStyle(rawAnalysisCandidates.slice(), style);
  selectedCandidateIndex = 0;
  if (search.mode === 'computer') {
    const chosen = analysisCandidates[0];
    try {
      const played = game.move({ from: chosen.move.from, to: chosen.move.to, promotion: chosen.move.promotion || 'q' });
      if (!played) throw new Error('ход оказался недопустимым');
      lastComputerMove = { candidate: chosen, san: played.san };
      clearAnalysis();
      renderBoard();
      showComputerMoveResult(lastComputerMove);
      scheduleComputerTurn();
    } catch (e) {
      errorBox(`Компьютер выбрал некорректный ход: ${e.message}`);
      renderBoard();
    }
    return;
  }
  showAnalysisResult();
  renderBoard();
}
function showComputerMoveResult(result) {
  if (!result) return;
  $('analysisResult').classList.remove('hidden');
  $('recommendedMove').textContent = result.san;
  $('recommendedExplanation').textContent = `Ход компьютера · ${explanationFor(result.candidate)} Стиль: ${style.toUpperCase()}.`;
  $('candidateList').innerHTML = '';
  $('applyBtn').classList.add('hidden');
}
function inspectCandidate(fen, move, pv) {
  const position = new Chess(fen);
  let made;
  try { made = position.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' }); } catch (_) { return {}; }
  const check = position.isCheck();
  const mate = position.isCheckmate();
  const replies = position.moves({ verbose: true });
  const capturesOnDestination = replies.filter(reply => reply.to === move.to && !!reply.captured);
  const hangingValue = capturesOnDestination.length ? (VALUES[position.get(move.to)?.type || 'p'] || 1) : 0;
  const availableCaptures = replies.filter(reply => !!reply.captured);
  let pvTrap = 0, pvCaptureBait = false, pvCounter = false;
  let pvChecks = 0, pvCaptures = 0, pvSacrifices = 0, pvPromotions = 0;
  if (pv.length >= 3) {
    const lineGame = new Chess(fen);
    try {
      lineGame.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
      const opponentReply = lineGame.move({ from: pv[1].slice(0, 2), to: pv[1].slice(2, 4), promotion: pv[1][4] || 'q' });
      if (opponentReply && opponentReply.captured) {
        pvCaptureBait = true;
        const counter = lineGame.move({ from: pv[2].slice(0, 2), to: pv[2].slice(2, 4), promotion: pv[2][4] || 'q' });
        if (counter) {
          pvCounter = lineGame.isCheck() || !!counter.captured || lineGame.isCheckmate();
          if (lineGame.isCheckmate()) pvTrap = 5;
          else if (lineGame.isCheck()) pvTrap = 2.4;
          else if (counter.captured) pvTrap = Math.max(1.2, (VALUES[counter.captured] || 1) * 0.55);
        }
      }
    } catch (_) { /* a truncated PV is not a fatal error */ }
  }
  // Read the engine's principal variation as a short tactical story, not just a first move.
  const lineGame = new Chess(fen);
  try {
    for (const uci of pv.slice(0, 9)) {
      const before = lineGame.turn();
      const played = lineGame.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
      if (!played) break;
      if (played.captured) pvCaptures++;
      if (played.promotion) pvPromotions++;
      if (lineGame.isCheck()) pvChecks++;
      // A capture that wins material immediately after an offered piece is a counter-sacrifice motif.
      if (before !== position.turn() && played.captured && (VALUES[played.captured] || 0) >= 3) pvSacrifices++;
    }
  } catch (_) { /* incomplete engine lines are expected */ }
  const ownMaterial = position.board().flat().filter(p => p && p.color === made.color).reduce((sum, p) => sum + (VALUES[p.type] || 0), 0);
  const enemyMaterial = position.board().flat().filter(p => p && p.color !== made.color).reduce((sum, p) => sum + (VALUES[p.type] || 0), 0);
  return {
    givesCheck: check,
    givesMate: mate,
    hangingValue,
    hanging: hangingValue > 0,
    baitCaptures: availableCaptures.length,
    baitValue: availableCaptures.reduce((sum, m) => sum + (VALUES[m.captured] || 0), 0),
    pvCaptureBait, pvCounter, pvTrap,
    pvChecks, pvCaptures, pvSacrifices, pvPromotions,
    isCapture: !!made.captured,
    capturedValue: VALUES[made.captured] || 0,
    isCastle: String(made.flags).includes('k') || String(made.flags).includes('q'),
    isPromotion: !!made.promotion,
    lowMaterial: position.board().flat().filter(Boolean).length <= 10,
    materialImbalance: Math.abs(ownMaterial - enemyMaterial)
  };
}
function chooseByStyle(candidates, currentStyle) {
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0].score;
  // Chaos may wander far from the engine's first choice, but it is not allowed to throw away a winning position.
  const pool = candidates.filter(c => best - c.score <= (currentStyle === 'chaos' ? 320 : 190));
  const scored = pool.map(c => {
    const gap = Math.max(0, (best - c.score) / 100);
    const f = c.features || {};
    let styleScore = 0;
    if (currentStyle === 'chaos') {
      // A deranged tactician: checks, collisions, sacrifices, promotions and forcing continuations.
      styleScore += f.givesMate ? 30 : 0;
      styleScore += f.givesCheck ? 2.8 : 0;
      styleScore += f.isCapture ? 1.5 + f.capturedValue * 0.22 : 0;
      styleScore += f.isPromotion ? 4.5 : 0;
      styleScore += f.hanging ? 2.0 + f.hangingValue * 0.42 : 0;
      styleScore += f.pvTrap * 1.15;
      styleScore += f.pvChecks * 0.48;
      styleScore += f.pvCaptures * 0.38;
      styleScore += f.pvSacrifices * 0.9;
      styleScore += f.pvPromotions * 1.8;
      styleScore += f.lowMaterial && f.givesCheck ? 1.2 : 0;
      styleScore += f.isCastle ? 0.25 : 0;
      // Bounded chaos: random preference changes the choice, never overrides the engine's safety window.
      styleScore += Math.random() * 3.2;
      styleScore -= gap * 1.55;
      if (gap > 2.0) styleScore -= (gap - 2.0) * 1.4;
      if (f.hanging && !f.pvCounter && !f.pvTrap) styleScore -= 1.8 + f.hangingValue * 0.35;
    } else {
      styleScore += f.pvTrap * 1.5;
      styleScore += f.pvCaptureBait && f.pvCounter ? 2.0 : 0;
      styleScore += f.hanging ? 1.7 + f.hangingValue * 0.12 : 0;
      styleScore += f.baitCaptures > 0 ? Math.min(1.3, f.baitCaptures * 0.35) : 0;
      styleScore += f.givesCheck ? 0.7 : 0;
      styleScore += f.givesMate ? 10 : 0;
      styleScore += f.lowMaterial && f.givesCheck ? 1.1 : 0;
      styleScore += Math.random() * 0.45;
      styleScore -= gap * 1.65;
    }
    return { candidate: c, styleScore };
  });
  scored.sort((a, b) => b.styleScore - a.styleScore);
  const selected = scored.map(x => x.candidate);
  // Keep the engine's principal variation visible as an alternative even when the style selects another move.
  for (const candidate of candidates) if (!selected.includes(candidate) && selected.length < 5) selected.push(candidate);
  return selected.slice(0, 5);
}
function evaluationLabel(c) {
  if (c.mate !== null) return `Мат ${c.mate > 0 ? 'через' : 'у соперника через'} ${Math.abs(c.mate)}`;
  if (c.cp === null) return 'оценка —';
  const pawns = c.cp / 100;
  return `оценка ${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}
function explanationFor(c) {
  const f = c.features || {};
  const reasons = [];
  if (f.givesMate) reasons.push('немедленный мат');
  if (f.givesCheck) reasons.push('шах');
  if (f.hanging) reasons.push('приманка: фигуру можно попробовать взять');
  if (f.pvTrap) reasons.push('в линии движка есть тактический ответ на взятие');
  if (f.isCapture) reasons.push('взятие');
  if (style === 'chaos') {
    if (f.hanging) reasons.push('фигура выставлена под удар');
    if (f.pvChecks > 1) reasons.push('форсированная серия шахов');
    if (f.pvCaptures > 1) reasons.push('разменная мясорубка');
    if (f.pvSacrifices) reasons.push('тактическая жертва с продолжением');
    if (f.isPromotion || f.pvPromotions) reasons.push('гонка пешек к превращению');
    if (!reasons.length) reasons.push('хаотичный активный ход из безопасного пула движка');
  } else if (!reasons.length) {
    reasons.push('сохранение скрытых ресурсов и практических контршансов');
  }
  return `${reasons.join(' · ')}. ${evaluationLabel(c)}.`;
}
function showAnalysisResult() {
  const candidate = analysisCandidates[selectedCandidateIndex];
  if (!candidate) return;
  $('analysisResult').classList.remove('hidden');
  $('recommendedMove').textContent = candidate.move.san;
  $('recommendedExplanation').textContent = `${explanationFor(candidate)} Это подсказка; ход будет сделан только после нажатия кнопки.`;
  const list = $('candidateList'); list.innerHTML = '';
  analysisCandidates.forEach((c, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `candidate ${index === selectedCandidateIndex ? 'selected' : ''}`;
    button.innerHTML = `<span class="candidate-san">${escapeHtml(c.move.san)}</span><span class="candidate-note">${index === 0 ? 'вариант стиля' : 'альтернатива'}</span><span class="candidate-eval">${escapeHtml(evaluationLabel(c))}</span>`;
    button.addEventListener('click', () => { selectedCandidateIndex = index; showAnalysisResult(); renderBoard(); });
    list.appendChild(button);
  });
  $('applyBtn').textContent = 'Сыграть подсказку';
  $('applyBtn').classList.remove('hidden');
}
function applyRecommendation() {
  const candidate = analysisCandidates[selectedCandidateIndex];
  if (!candidate || !myTurn()) return;
  try {
    game.move({ from: candidate.move.from, to: candidate.move.to, promotion: candidate.move.promotion || 'q' });
    afterPositionChange();
  } catch (e) { errorBox(`Не удалось применить подсказку: ${e.message}`); }
}
function changePlayerColor(color) {
  if (color === playerColor) return;
  if (game.history().length && !confirm('Смена стороны начнёт новую партию. Продолжить?')) return;
  stopCurrentSearch();
  if (computerStartTimer) clearTimeout(computerStartTimer);
  playerColor = color;
  document.querySelectorAll('[data-color]').forEach(btn => btn.classList.toggle('active', btn.dataset.color === color));
  game = new Chess();
  afterPositionChange();
}
function changeStyle(nextStyle) {
  style = nextStyle;
  document.querySelectorAll('[data-style]').forEach(btn => btn.classList.toggle('active', btn.dataset.style === style));
  if (rawAnalysisCandidates.length) {
    analysisCandidates = chooseByStyle(rawAnalysisCandidates, style);
    selectedCandidateIndex = 0; showAnalysisResult(); renderBoard();
  }
}
function resetGame() {
  if (game.history().length && !confirm('Начать новую партию? Текущая история будет очищена.')) return;
  stopCurrentSearch();
  if (computerStartTimer) clearTimeout(computerStartTimer);
  game = new Chess();
  afterPositionChange();
}
function undoMove() {
  stopCurrentSearch();
  const history = game.history({ verbose: true });
  const lastPlayerMove = history.map(move => move.color).lastIndexOf(playerColor);
  if (lastPlayerMove < 0) return;
  for (let i = history.length - 1; i >= lastPlayerMove; i--) game.undo();
  afterPositionChange();
}


$('board').addEventListener('pointerdown', beginBoardDrag);
document.addEventListener('pointermove', event => { if (activeBoardDrag && event.pointerId === activeBoardDrag.pointerId) moveDragGhost(event.clientX, event.clientY); }, { passive: true });
document.addEventListener('pointerup', endBoardDrag);
document.addEventListener('pointercancel', cancelBoardDrag);

$('analyzeBtn').addEventListener('click', startAnalysis);
$('applyBtn').addEventListener('click', applyRecommendation);
$('undoBtn').addEventListener('click', undoMove);
$('resetBtn').addEventListener('click', resetGame);
$('retryEngine').addEventListener('click', () => startEngine());
document.querySelectorAll('[data-color]').forEach(btn => btn.addEventListener('click', () => changePlayerColor(btn.dataset.color)));
document.querySelectorAll('[data-style]').forEach(btn => btn.addEventListener('click', () => changeStyle(btn.dataset.style)));

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js?v=7').catch(() => {});
}
renderBoard();
startEngine();
