(() => {
  const cells = Array.from(document.querySelectorAll('.cell'));
  const statusEl = document.getElementById('status');
  const modeEl = document.getElementById('mode');
  const resetBtn = document.getElementById('reset');
  const resetScoresBtn = document.getElementById('resetScores');
  const xWinsEl = document.getElementById('xWins');
  const oWinsEl = document.getElementById('oWins');
  const drawsEl = document.getElementById('draws');

  const WIN_LINES = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  // Game state
  let board = Array(9).fill(null); // 'X' or 'O' or null
  let currentPlayer = 'X';
  let locked = false;
  let scores = { X: 0, O: 0, D: 0 }; // D = draws

  // Helpers
  const emptyIndices = (b) => b.map((v,i) => v ? null : i).filter(v => v !== null);

  function render(){
    board.forEach((v,i)=>{
      const cell = cells[i];
      cell.textContent = v ? v : '';
      cell.classList.toggle('x', v === 'X');
      cell.classList.toggle('o', v === 'O');
    });
    xWinsEl.textContent = String(scores.X);
    oWinsEl.textContent = String(scores.O);
    drawsEl.textContent = String(scores.D);
    if (!locked) statusEl.textContent = `Current player: ${currentPlayer}`;
  }

  function checkWinner(b){
    for (const [a,b1,c] of WIN_LINES){
      if (b[a] && b[a] === b[b1] && b[a] === b[c]){
        return { winner: b[a], line: [a,b1,c] };
      }
    }
    if (emptyIndices(b).length === 0) return { winner: 'D', line: []};
    return null;
  }

  function setWinHighlight(line){
    line.forEach(i => cells[i].classList.add('win'));
  }
  function clearWinHighlight(){
    cells.forEach(c => c.classList.remove('win'));
  }

  function makeMove(index, mark){
    if (board[index] || locked) return false;
    board[index] = mark;
    render();
    const res = checkWinner(board);
    if (res){
      locked = true;
      if (res.winner === 'D'){
        scores.D += 1;
        statusEl.textContent = 'Draw!';
      } else {
        scores[res.winner] += 1;
        setWinHighlight(res.line);
        statusEl.textContent = `${res.winner} wins!`;
      }
      render();
      return true;
    }
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusEl.textContent = `Current player: ${currentPlayer}`;
    return true;
  }

  // AI — Easy: random empty
  function aiEasyMove(){
    const empties = emptyIndices(board);
    if (empties.length === 0) return;
    const idx = empties[Math.floor(Math.random() * empties.length)];
    makeMove(idx, 'O');
  }

  // AI — Hard: minimax (O is the AI, human is X)
  function aiBestMove(){
    const best = minimax(board, 'O');
    if (best.index != null) makeMove(best.index, 'O');
  }

  function minimax(b, player){
    const res = checkWinner(b);
    if (res){
      if (res.winner === 'X') return { score: +10 };
      if (res.winner === 'O') return { score: -10 };
      return { score: 0 };
    }
    // We define scores from O's perspective (O tries to minimize score)
    const moves = [];
    for (const i of emptyIndices(b)){
      const newB = b.slice();
      newB[i] = player;
      const next = player === 'X' ? 'O' : 'X';
      const result = minimax(newB, next);
      moves.push({ index: i, score: result.score });
    }
    if (player === 'X'){
      // X tries to maximize score
      let max = -Infinity, move = null;
      for (const m of moves){
        if (m.score > max){ max = m.score; move = m; }
      }
      return move;
    } else {
      // O tries to minimize score
      let min = +Infinity, move = null;
      for (const m of moves){
        if (m.score < min){ min = m.score; move = m; }
      }
      return move;
    }
  }

  function resetGame(){
    board = Array(9).fill(null);
    currentPlayer = 'X';
    locked = false;
    clearWinHighlight();
    render();
  }

  function resetScores(){
    scores = { X: 0, O: 0, D: 0 };
    render();
  }

  // Event wiring
  cells.forEach(cell => {
    cell.addEventListener('click', () => {
      const idx = Number(cell.dataset.index);
      const mode = modeEl.value;
      if (locked) return;

      if (mode === 'two'){
        if (makeMove(idx, currentPlayer)){
          // Two players mode; nothing else
        }
      } else {
        // Human is X
        if (currentPlayer !== 'X') return;
        if (!makeMove(idx, 'X')) return;
        if (!locked){
          // small delay for UX
          setTimeout(() => {
            if (mode === 'easy') aiEasyMove();
            else aiBestMove();
          }, 150);
        }
      }
    });
  });

  resetBtn.addEventListener('click', resetGame);
  resetScoresBtn.addEventListener('click', resetScores);
  modeEl.addEventListener('change', () => {
    resetGame();
    statusEl.textContent = modeEl.value === 'two' ?
      'Two players mode. X starts.' :
      'Vs Computer. You are X.';
  });

  // First render
  render();
})();
