(() => {
  const $=id=>document.getElementById(id);
  const boardEl=$('board'), pad=$('numberPad'), message=$('message');
  let puzzle,solution,values,notes,selected=-1,history=[],mistakes=0,hints=3,seconds=0,paused=false,finished=false,noteMode=false,timerId;
  const formatTime=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  function startClock(){clearInterval(timerId);timerId=setInterval(()=>{if(!paused&&!finished){seconds++;$('timer').textContent=formatTime(seconds)}},1000)}
  function saveHistory(){history.push({values:values.map(r=>r.slice()),notes:notes.map(r=>r.map(s=>new Set(s)))});if(history.length>100)history.shift()}
  function candidates(r,c){const used=new Set([...values[r],...values.map(row=>row[c]),...values.slice(Math.floor(r/3)*3,Math.floor(r/3)*3+3).flatMap(row=>row.slice(Math.floor(c/3)*3,Math.floor(c/3)*3+3))]);return [1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n))}
  function render(){
    boardEl.innerHTML='';const sr=Math.floor(selected/9),sc=selected%9,chosen=selected>=0?values[sr][sc]:0;
    for(let i=0;i<81;i++){const r=Math.floor(i/9),c=i%9,v=values[r][c],cell=document.createElement('button');cell.type='button';cell.className='cell';cell.setAttribute('role','gridcell');cell.setAttribute('aria-label',`Row ${r+1}, column ${c+1}${v?`, ${v}`:', empty'}`);if(puzzle[r][c])cell.classList.add('given');if(selected===i)cell.classList.add('selected');else if(selected>=0&&(r===sr||c===sc||(Math.floor(r/3)===Math.floor(sr/3)&&Math.floor(c/3)===Math.floor(sc/3))))cell.classList.add('related');if(chosen&&v===chosen)cell.classList.add('same-number');if(v){cell.textContent=v;if(!puzzle[r][c]&&v!==solution[r][c])cell.classList.add('error')}else if(notes[r][c].size){const mini=document.createElement('span');mini.className='notes-grid';for(let n=1;n<=9;n++){const s=document.createElement('span');s.textContent=notes[r][c].has(n)?n:'';mini.append(s)}cell.append(mini)}cell.addEventListener('click',()=>{if(!paused&&!finished){selected=i;render()}});boardEl.append(cell)}
    for(let n=1;n<=9;n++){const b=pad.children[n-1];const count=values.flat().filter(x=>x===n).length;b.disabled=count===9;b.classList.toggle('used',count===9)}
    $('mistakes').textContent=`${mistakes} / 3`;$('hints').textContent=hints;$('notesBtn').classList.toggle('active',noteMode);$('notesBtn').setAttribute('aria-pressed',String(noteMode));
  }
  function isLocallyValid(r,c,n){for(let k=0;k<9;k++){if(k!==c&&values[r][k]===n)return false;if(k!==r&&values[k][c]===n)return false}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=br;y<br+3;y++)for(let x=bc;x<bc+3;x++)if((y!==r||x!==c)&&values[y][x]===n)return false;return true}
  function recordBestTime(){const level=$('difficulty').value,key=`sudoku-best-${level}`;let best=null;try{best=Number(localStorage.getItem(key))||null}catch(e){}const label={easy:'Easy',medium:'Medium',hard:'Hard'}[level]||level;if(best===null||seconds<best){try{localStorage.setItem(key,String(seconds))}catch(e){}return ` New personal best for ${label}: ${formatTime(seconds)} ♡`}return ` Your best for ${label} is ${formatTime(best)}.`}
  function checkWin(){if(values.every((row,r)=>row.every((v,c)=>v===solution[r][c]))){finished=true;clearInterval(timerId);$('winText').textContent=`Puzzle completed in ${formatTime(seconds)}. A lovely little achievement.${recordBestTime()}`;$('winModal').classList.remove('hidden');message.textContent='Perfectly done. ♡';return true}return false}
  function enterNumber(n){if(paused||finished||selected<0)return;const r=Math.floor(selected/9),c=selected%9;if(puzzle[r][c])return;if(noteMode){saveHistory();if(values[r][c])values[r][c]=0;if(notes[r][c].has(n))notes[r][c].delete(n);else notes[r][c].add(n);render();return}if(values[r][c]===n)return;saveHistory();notes[r][c].clear();values[r][c]=n;if(n!==solution[r][c]){mistakes++;message.textContent='Not quite — try another number. ♡';if(mistakes>=3){finished=true;clearInterval(timerId);message.textContent='Three mistakes — this puzzle is complete. Start fresh when you are ready. ♡';$('gameOverModal').classList.remove('hidden')}}else{message.textContent='Lovely choice. Keep going ♡';for(let y=0;y<9;y++)for(let x=0;x<9;x++)notes[y][x].delete(n)}render();checkWin()}
  function erase(){if(selected<0||paused||finished)return;const r=Math.floor(selected/9),c=selected%9;if(puzzle[r][c])return;saveHistory();values[r][c]=0;notes[r][c].clear();render();message.textContent='Square cleared.'}
  function undo(){if(!history.length||paused||finished)return;const s=history.pop();values=s.values;notes=s.notes;render();message.textContent='One step back.'}
  function hint(){if(finished||paused)return;if(hints<=0){$('noHintsModal').classList.remove('hidden');return}if(selected<0)return;const r=Math.floor(selected/9),c=selected%9;if(puzzle[r][c]){message.textContent='Choose an empty square for a hint.';return}saveHistory();values[r][c]=solution[r][c];notes[r][c].clear();hints--;render();message.textContent='A little helping hand. ♡';checkWin()}
  function newGame(){const g=Sudoku.createPuzzle($('difficulty').value);puzzle=g.puzzle;solution=g.solution;values=puzzle.map(r=>r.slice());notes=Array.from({length:9},()=>Array.from({length:9},()=>new Set()));selected=-1;history=[];mistakes=0;hints=3;seconds=0;paused=false;finished=false;noteMode=false;$('timer').textContent='00:00';$('pauseModal').classList.add('hidden');$('winModal').classList.add('hidden');$('gameOverModal').classList.add('hidden');$('noHintsModal').classList.add('hidden');message.textContent='Choose a square, then a number. You\'ve got this ♡';document.body.classList.remove('paused');render();startClock()}
  function restartCurrentPuzzle(){
    if(!puzzle)return;
    values=puzzle.map(r=>r.slice());
    notes=Array.from({length:9},()=>Array.from({length:9},()=>new Set()));
    selected=-1;history=[];mistakes=0;hints=3;seconds=0;paused=false;finished=false;noteMode=false;
    $('timer').textContent='00:00';$('pauseModal').classList.add('hidden');$('winModal').classList.add('hidden');$('gameOverModal').classList.add('hidden');$('noHintsModal').classList.add('hidden');
    message.textContent='Choose a square, then a number. You\'ve got this ♡';document.body.classList.remove('paused');render();startClock();
  }
  function beginPlaying(){
    $('difficulty').value=$('welcomeDifficulty').value;
    $('welcomeScreen').classList.add('hidden');
    $('gameScreen').classList.remove('hidden');
    $('gameFooter').classList.remove('hidden');
    newGame();
  }
  $('startBtn').addEventListener('click',beginPlaying);
  for(let n=1;n<=9;n++){const b=document.createElement('button');b.className='number-btn';b.textContent=n;b.setAttribute('aria-label',`Enter ${n}`);b.addEventListener('click',()=>enterNumber(n));pad.append(b)}
  $('notesBtn').addEventListener('click',()=>{noteMode=!noteMode;render();message.textContent=noteMode?'Pencil mode is on. ♡':'Pencil mode is off.'});$('eraseBtn').addEventListener('click',erase);$('undoBtn').addEventListener('click',undo);$('hintBtn').addEventListener('click',hint);$('newGameBtn').addEventListener('click',newGame);$('difficulty').addEventListener('change',newGame);
  $('pauseBtn').addEventListener('click',()=>{if(finished)return;paused=true;$('pauseModal').classList.remove('hidden');document.body.classList.add('paused')});$('resumeBtn').addEventListener('click',()=>{paused=false;$('pauseModal').classList.add('hidden');document.body.classList.remove('paused')});$('nextBtn').addEventListener('click',newGame);$('freshGameBtn').addEventListener('click',newGame);$('restartBtn').addEventListener('click',restartCurrentPuzzle);$('closeNoHintsBtn').addEventListener('click',()=>$('noHintsModal').classList.add('hidden'));
  document.addEventListener('keydown',e=>{if(paused||finished)return;if(/^[1-9]$/.test(e.key)){enterNumber(Number(e.key));return}if(e.key==='Backspace'||e.key==='Delete'){erase();return}if(selected<0)return;let r=Math.floor(selected/9),c=selected%9;if(e.key==='ArrowUp')r=Math.max(0,r-1);else if(e.key==='ArrowDown')r=Math.min(8,r+1);else if(e.key==='ArrowLeft')c=Math.max(0,c-1);else if(e.key==='ArrowRight')c=Math.min(8,c+1);else return;e.preventDefault();selected=r*9+c;render()});
  const themeBtns=document.querySelectorAll('.theme-toggle');
  function applyTheme(dark){document.body.classList.toggle('dark',dark);themeBtns.forEach(b=>{b.textContent=dark?'☀︎ Light mode':'☾ Dark mode';b.setAttribute('aria-pressed',String(dark))});try{localStorage.setItem('sudoku-theme',dark?'dark':'light')}catch(e){}}
  themeBtns.forEach(b=>b.addEventListener('click',()=>applyTheme(!document.body.classList.contains('dark'))));
  let savedTheme=null;try{savedTheme=localStorage.getItem('sudoku-theme')}catch(e){}
  applyTheme(savedTheme==='dark');
})();
