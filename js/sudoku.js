/* Sudoku board creation. The shuffled pattern always produces a valid completed grid. */
(function(){
  const shuffle=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
  function makeSolution(){
    const bands=shuffle([0,1,2]), rows=bands.flatMap(b=>shuffle([0,1,2]).map(r=>b*3+r));
    const stacks=shuffle([0,1,2]), cols=stacks.flatMap(s=>shuffle([0,1,2]).map(c=>s*3+c));
    const nums=shuffle([1,2,3,4,5,6,7,8,9]);
    return rows.map(r=>cols.map(c=>nums[(r*3+Math.floor(r/3)+c)%9]));
  }
  function createPuzzle(level='medium'){
    const solution=makeSolution(), puzzle=solution.map(r=>r.slice());
    const blanks={easy:38,medium:47,hard:54}[level]||47;
    const positions=shuffle(Array.from({length:81},(_,i)=>i));
    positions.slice(0,blanks).forEach(i=>puzzle[Math.floor(i/9)][i%9]=0);
    return {puzzle,solution};
  }
  window.Sudoku={createPuzzle};
})();
