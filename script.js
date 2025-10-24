const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const newBtn = document.getElementById('newBtn');
const modeBtn = document.getElementById('modeBtn');
const firstBtn = document.getElementById('firstBtn');
const difficultySel = document.getElementById('difficulty');

const scoreYouEl = document.getElementById('scoreYou');
const scoreAIE = document.getElementById('scoreAI');
const scoreDrawEl = document.getElementById('scoreDraw');

let cells = Array(9).fill(null);
let vsAI = true;
let humanIsX = true;
let currentPlayer = 'X';
let gameOver = false;
let scores = {you:0,ai:0,draw:0};

function renderBoard(){
  boardEl.innerHTML = '';
  for(let i=0;i<9;i++){
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.dataset.index = i;
    if(cells[i]){
      cell.textContent = cells[i];
      cell.classList.add(cells[i].toLowerCase());
    }
    cell.addEventListener('click', onCellClick);
    boardEl.appendChild(cell);
  }
}

function onCellClick(e){
  if(gameOver) return;
  const idx = Number(e.currentTarget.dataset.index);
  if(cells[idx]) return;
  makeMove(idx, currentPlayer);
  if(!gameOver && vsAI){
    setTimeout(()=> aiTurn(), 200);
  }
}

function makeMove(idx, player){
  if(cells[idx] || gameOver) return;
  cells[idx] = player;
  currentPlayer = player === 'X' ? 'O' : 'X';
  checkGameState();
  renderBoard();
  updateStatus();
}

function checkGameState(){
  const winLines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for(const line of winLines){
    const [a,b,c] = line;
    if(cells[a] && cells[a] === cells[b] && cells[a] === cells[c]){
      gameOver = true;
      highlightWin(line);
      const winner = cells[a];
      const humanIsWinner = (humanIsX && winner==='X') || (!humanIsX && winner==='O');
      if(vsAI){
        if(humanIsWinner) scores.you++; else scores.ai++;
      } else {
        if(winner === (humanIsX ? 'X' : 'O')) scores.you++; else scores.ai++;
      }
      updateScores();
      statusEl.textContent = `Winner: ${winner}`;
      return;
    }
  }
  if(cells.every(Boolean)){
    gameOver = true; scores.draw++;
    updateScores();
    statusEl.textContent = 'Draw';
  }
}

function highlightWin(line){
  const nodeList = boardEl.querySelectorAll('.cell');
  line.forEach(i => nodeList[i].classList.add('winner'));
}

function updateStatus(){
  if(gameOver) return;
  const humanTurn = (humanIsX && currentPlayer==='X') || (!humanIsX && currentPlayer==='O');
  if(vsAI){
    statusEl.textContent = humanTurn ? `Your turn (${humanIsX? 'X':'O'})` : 'AI is thinking...';
  } else {
    statusEl.textContent = `Turn: ${currentPlayer}`;
  }
}

function updateScores(){
  scoreYouEl.textContent = scores.you;
  scoreAIE.textContent = scores.ai;
  scoreDrawEl.textContent = scores.draw;
}

function resetBoard(){
  cells = Array(9).fill(null);
  gameOver = false;
  currentPlayer = 'X';
  renderBoard();
  updateStatus();
}

function newGame(){
  resetBoard();
  if(vsAI && !humanIsX){
    setTimeout(()=> aiTurn(),300);
  }
}

function aiTurn(){
  if(gameOver) return;
  const diff = difficultySel.value;
  if(diff === 'easy'){
    const empties = cells.map((v,i)=>v?null:i).filter(v=>v!==null);
    const choice = empties[Math.floor(Math.random()*empties.length)];
    makeMove(choice, currentPlayer);
    return;
  }
  const aiPlayer = humanIsX ? 'O' : 'X';
  const humanPlayer = humanIsX ? 'X' : 'O';
  const best = minimax(cells.slice(), aiPlayer, aiPlayer, humanPlayer);
  makeMove(best.index, aiPlayer);
}

function minimax(boardState, player, aiPlayer, humanPlayer){
  const avail = boardState.map((v,i)=>v?null:i).filter(v=>v!==null);
  const winner = checkWinnerSimple(boardState);
  if(winner === aiPlayer) return {score:10};
  else if(winner === humanPlayer) return {score:-10};
  else if(avail.length === 0) return {score:0};

  const moves = [];
  for(const i of avail){
    const move = {index:i};
    boardState[i] = player;
    if(player === aiPlayer){
      move.score = minimax(boardState, humanPlayer, aiPlayer, humanPlayer).score;
    } else {
      move.score = minimax(boardState, aiPlayer, aiPlayer, humanPlayer).score;
    }
    boardState[i] = null;
    moves.push(move);
  }

  let bestMove;
  if(player === aiPlayer){
    let bestScore = -Infinity;
    for(const m of moves){ if(m.score > bestScore){ bestScore = m.score; bestMove = m; } }
  } else {
    let bestScore = Infinity;
    for(const m of moves){ if(m.score < bestScore){ bestScore = m.score; bestMove = m; } }
  }
  return bestMove;
}

function checkWinnerSimple(b){
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for(const [a,b1,c] of lines){
    if(b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
}

newBtn.addEventListener('click', newGame);
modeBtn.addEventListener('click', ()=>{
  vsAI = !vsAI;
  modeBtn.textContent = vsAI ? 'Mode: vs AI' : 'Mode: 2 players';
  newGame();
});
firstBtn.addEventListener('click', ()=>{
  humanIsX = !humanIsX;
  firstBtn.textContent = humanIsX ? 'You: X (first)' : 'You: O (second)';
  newGame();
});

renderBoard(); updateScores(); updateStatus();
if(vsAI && !humanIsX){ setTimeout(()=>aiTurn(),400); }

document.addEventListener('keydown', (e)=>{
  if(e.key >= '1' && e.key <= '9'){
    const idx = Number(e.key)-1;
    if(!gameOver && !cells[idx]){
      makeMove(idx, currentPlayer);
      if(!gameOver && vsAI) setTimeout(()=>aiTurn(),180);
    }
  }
  if(e.key === 'r') newGame();
});
