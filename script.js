// Embedded cosmic astronaut kitten artwork
const catImageBase64 = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 320'><rect width='320' height='320' fill='%2322134a'/><g opacity='0.4'><circle cx='40' cy='50' r='1' fill='%23fff'/><circle cx='280' cy='40' r='1.5' fill='%23fff'/><circle cx='80' cy='280' r='1' fill='%23fff'/><circle cx='290' cy='250' r='2' fill='%23fff'/><circle cx='150' cy='60' r='1' fill='%23fff'/><circle cx='220' cy='290' r='1.5' fill='%23fff'/></g><circle cx='160' cy='160' r='140' fill='%23190e38' stroke='%234d2a8a' stroke-width='3'/><path d='M220 100 A 75 75 0 0 1 120 220 A 85 85 0 0 0 220 100' fill='%23ffd166'/><circle cx='215' cy='115' r='5' fill='%23fff' opacity='0.3'/><circle cx='180' cy='140' r='7' fill='%23fff' opacity='0.3'/><g id='cat'><circle cx='160' cy='165' r='45' fill='%23e0d4f7'/><path d='M125 130 L105 95 L140 120 Z' fill='%23bfaee3'/><path d='M195 130 L215 95 L180 120 Z' fill='%23bfaee3'/><path d='M127 125 L113 103 L136 120 Z' fill='%23fca5a5'/><path d='M193 125 L207 103 L184 120 Z' fill='%23fca5a5'/><circle cx='140' cy='155' r='6' fill='%230b0521'/><circle cx='180' cy='155' r='6' fill='%230b0521'/><circle cx='138' cy='152' r='2' fill='%23fff'/><circle cx='178' cy='152' r='2' fill='%23fff'/><polygon points='160,166 154,161 166,161' fill='%23f43f5e'/><path d='M152 172 Q160 178 168 172' stroke='%230b0521' stroke-width='2.5' fill='none'/><circle cx='138' cy='190' r='10' fill='%23fbcfe8'/><circle cx='182' cy='190' r='10' fill='%23fbcfe8'/><circle cx='160' cy='198' r='6' fill='%23f43f5e'/><path d='M110 200 Q120 240 145 225' stroke='%23e0d4f7' stroke-width='16' stroke-linecap='round' fill='none'/><path d='M210 200 Q200 240 175 225' stroke='%23e0d4f7' stroke-width='16' stroke-linecap='round' fill='none'/></g><circle cx='160' cy='165' r='65' fill='none' stroke='%2360a5fa' stroke-width='3' opacity='0.6'/><path d='M110 120 Q160 90 210 120' stroke='%23fff' stroke-width='2' fill='none' opacity='0.7'/></svg>";

document.getElementById("goal-img").src = catImageBase64;

let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // 8 is the empty space
let moves = 0;
let timerInterval = null;
let seconds = 0;
let gameActive = false;

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        s.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function startGame() {
    showScreen('screen-puzzle');
    initPuzzle();
    shuffleTiles();
    startTimer();
    gameActive = true;
}

function initPuzzle() {
    moves = 0;
    document.getElementById("moves-val").innerText = moves;
    renderBoard();
}

function renderBoard() {
    const board = document.getElementById("board");
    board.innerHTML = "";

    tiles.forEach((tileValue, index) => {
        const tile = document.createElement("div");
        tile.classList.add("puzzle-tile");

        if (tileValue === 8) {
            tile.classList.add("empty");
        } else {
            tile.style.backgroundImage = `url("${catImageBase64}")`;
            const row = Math.floor(tileValue / 3);
            const col = tileValue % 3;
            tile.style.backgroundPosition = `-${col * 106.6}px -${row * 106.6}px`;
            tile.addEventListener("click", () => moveTile(index));
        }
        board.appendChild(tile);
    });
}

function moveTile(index) {
    if (!gameActive) return;

    const emptyIndex = tiles.indexOf(8);
    const validMoves = getValidMoves(emptyIndex);

    if (validMoves.includes(index)) {
        // Swap
        tiles[emptyIndex] = tiles[index];
        tiles[index] = 8;
        moves++;
        document.getElementById("moves-val").innerText = moves;
        renderBoard();
        checkWin();
    }
}

function getValidMoves(emptyIdx) {
    const row = Math.floor(emptyIdx / 3);
    const col = emptyIdx % 3;
    const valid = [];

    if (row > 0) valid.push(emptyIdx - 3); // top
    if (row < 2) valid.push(emptyIdx + 3); // bottom
    if (col > 0) valid.push(emptyIdx - 1); // left
    if (col < 2) valid.push(emptyIdx + 1); // right

    return valid;
}

function shuffleTiles() {
    // Shuffle by making 40 random valid sliding moves
    for (let i = 0; i < 40; i++) {
        const emptyIdx = tiles.indexOf(8);
        const movesList = getValidMoves(emptyIdx);
        const randomMove = movesList[Math.floor(Math.random() * movesList.length)];
        tiles[emptyIdx] = tiles[randomMove];
        tiles[randomMove] = 8;
    }
    // Ensure solved is not hit on shuffle
    if (isSolved()) {
        shuffleTiles();
    }
    moves = 0;
    document.getElementById("moves-val").innerText = moves;
    renderBoard();
}

function isSolved() {
    for (let i = 0; i < 9; i++) {
        if (tiles[i] !== i) return false;
    }
    return true;
}

function checkWin() {
    if (isSolved()) {
        gameActive = false;
        clearInterval(timerInterval);
        setTimeout(() => {
            triggerWin();
        }, 500);
    }
}

function triggerWin() {
    document.getElementById("summary-time").innerText = formatTime(seconds);
    document.getElementById("summary-moves").innerText = moves;
    showScreen('screen-prize');
    spawnConfetti();
}

function autoSolve() {
    // Quick complete for evaluation & testing
    tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    renderBoard();
    checkWin();
}

function startTimer() {
    clearInterval(timerInterval);
    seconds = 0;
    document.getElementById("timer-val").innerText = "00:00";
    timerInterval = setInterval(() => {
        seconds++;
        document.getElementById("timer-val").innerText = formatTime(seconds);
    }, 1000);
}

function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const secs = (totalSec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
}

function restartGame() {
    showScreen('screen-welcome');
}

function spawnConfetti() {
    const colors = ['#f43f5e', '#3b82f6', '#10b981', '#fbbf24', '#a855f7', '#ff7849'];
    for (let i = 0; i < 60; i++) {
        const el = document.createElement('div');
        el.classList.add('confetti');
        el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        el.style.left = Math.random() * 100 + '%';
        el.style.animationDelay = Math.random() * 2 + 's';
        el.style.animationDuration = (2 + Math.random() * 3) + 's';
        document.getElementById('screen-prize').appendChild(el);
        setTimeout(() => el.remove(), 4000);
    }
}
