const game = new Chess();
const boardEl = document.getElementById('board');
const recEl = document.getElementById('recommendation');
const stateEl = document.getElementById('engineState');
const moveEl = document.getElementById('moves');
const evalEl = document.getElementById('eval');
const turnEl = document.getElementById('turnLabel');
const glyph = {wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
let selected=null, legalTargets=[], bestMove=null, engine=null, engineReady=false, thinking=false;
const files='abcdefgh';
function squareName(i){return files[i%8]+(8-Math.floor(i/8));}
function render(){
  boardEl.innerHTML='';
  const board=game.board();
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    const sq=squareName(r*8+c), piece=board[r][c], el=document.createElement('button');
    el.className='square '+((r+c)%2?'dark':'light');
    if(selected===sq)el.classList.add('selected');
    if(legalTargets.includes(sq))el.classList.add(piece?'capture':'target');
    if(bestMove && (bestMove.from===sq||bestMove.to===sq))el.classList.add('suggested');
    if(piece)el.textContent=glyph[piece.color+piece.type];
    if(c===0){const co=document.createElement('span');co.className='coord';co.textContent=8-r;el.append(co);}
    if(r===7){const co=document.createElement('span');co.className='coord';co.style.left='auto';co.style.right='3px';co.style.top='auto';co.style.bottom='2px';co.textContent=files[c];el.append(co);}
    el.addEventListener('click',()=>onSquare(sq));boardEl.append(el);
  }
  turnEl.textContent=game.turn()==='w'?'Ход белых':'Ход чёрных';
  const hist=game.history();
  moveEl.textContent=hist.length?hist.map((m,i)=>(i%2===0?`${Math.floor(i/2)+1}. `:'')+m).join(' '):'Партия ещё не началась.';
  if(game.in_checkmate())turnEl.textContent='Мат';
  else if(game.in_draw())turnEl.textContent='Ничья';
}
function onSquare(sq){
  bestMove=null;
  if(selected){
    const move=game.move({from:selected,to:sq,promotion:'q'});
    if(move){selected=null;legalTargets=[];recEl.textContent=`Сыграно: ${move.san}. Теперь можно запросить ответ движка.`;render();return;}
  }
  const p=game.get(sq);
  if(p&&p.color===game.turn()){
    selected=sq;legalTargets=game.moves({square:sq,verbose:true}).map(m=>m.to);
  }else{selected=null;legalTargets=[];}
  render();
}
function initEngine(){
  try{
    const url='https://cdn.jsdelivr.net/npm/stockfish@16.0.0/stockfish.js';
    const blob=new Blob([`importScripts("${url}");`],{type:'application/javascript'});
    engine=new Worker(URL.createObjectURL(blob));
    engine.onmessage=e=>{
      const msg=String(e.data);
      if(msg==='uciok'){engine.postMessage('isready');}
      if(msg==='readyok'){engineReady=true;stateEl.textContent='Движок: готов';}
      if(msg.startsWith('info ')&&msg.includes(' score ')){
        const m=msg.match(/score (cp|mate) (-?\\d+)/);
        if(m)evalEl.textContent='Оценка: '+(m[1]==='mate'?'мат '+m[2]:(Number(m[2])/100).toFixed(2));
      }
      if(msg.startsWith('bestmove ')){
        thinking=false;const u=msg.split(/\\s+/)[1];
        if(u&&u!=='(none)'){
          bestMove={from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]};
          recEl.textContent=`Рекомендация: ${bestMove.from} → ${bestMove.to}${bestMove.promotion?'='+bestMove.promotion:''}. Нажми на подсвеченные клетки, чтобы сыграть ход.`;
          render();
        }else recEl.textContent='В этой позиции нет доступного хода.';
      }
    };
    engine.onerror=()=>{stateEl.textContent='Движок: ошибка загрузки';recEl.textContent='Не удалось загрузить Stockfish. Проверь интернет или попробуй открыть приложение позже.';};
    engine.postMessage('uci');
  }catch(err){stateEl.textContent='Движок: недоступен';}
}
document.getElementById('suggest').onclick=()=>{
  if(!engineReady||thinking){recEl.textContent='Движок ещё загружается или уже считает.';return;}
  if(game.game_over()){recEl.textContent='Партия завершена.';return;}
  const elo=Number(document.getElementById('elo').value), depth=Number(document.getElementById('depth').value), style=document.getElementById('style').value;
  let skill=Math.max(0,Math.min(20,Math.round((elo-400)/120)));
  if(elo===2800)skill=20;
  engine.postMessage('stop');engine.postMessage('setoption name UCI_LimitStrength value true');engine.postMessage('setoption name UCI_Elo value '+Math.max(1320,Math.min(3190,elo)));
  engine.postMessage('setoption name Skill Level value '+skill);
  if(style==='aggressive')engine.postMessage('setoption name Contempt value 20');
  else engine.postMessage('setoption name Contempt value 0');
  engine.postMessage('position fen '+game.fen());
  thinking=true;recEl.textContent='Движок анализирует позицию…';
  engine.postMessage('go depth '+depth);
};
document.getElementById('undo').onclick=()=>{game.undo();selected=null;legalTargets=[];bestMove=null;recEl.textContent='Последний ход отменён.';render();};
document.getElementById('reset').onclick=()=>{game.reset();selected=null;legalTargets=[];bestMove=null;evalEl.textContent='Оценка: —';recEl.textContent='Новая партия.';render();};
document.getElementById('opening').onchange=e=>{
 const data={
 bongcloud:['1. e4 e5 2. Ke2','Король выходит в центр уже на втором ходу.'],
 grob:['1. g4','Ранний фланговый толчок. Рискованно и необычно.'],
 englund:['1. d4 e5','Чёрные жертвуют пешку ради активности.'],
 stafford:['1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6','Агрессивный гамбит в русской партии.'],
 halloween:['1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Nxe5','Жертва коня ради пешечного центра.'],
 muzio:['1. e4 e5 2. f4 exf4 3. Nf3 g5 4. Bc4 g4 5. O-O','Одна из наиболее резких линий королевского гамбита.'],
 cochrane:['1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. Nxe5','Жертва коня в русской партии ради атаки.']
 };
 const d=data[e.target.value];document.getElementById('openingInfo').textContent=d?d[0]+' — '+d[1]:'Выбери дебют, чтобы увидеть его идею.';
};
render();initEngine();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));