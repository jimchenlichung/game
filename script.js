const holes = document.querySelectorAll('.hole');
const scoreBoard = document.getElementById('score');
const timeBoard = document.getElementById('time');
const highScoreBoard = document.getElementById('high-score');
const comboBoard = document.getElementById('combo');
const startBtn = document.getElementById('start-btn');
const boxCombo = document.getElementById('box-combo');
const boxScore = document.getElementById('box-score');

let lastHole;
let timeUp = false;
let score = 0;
let time = 30;
let combo = 0;
let highScore = localStorage.getItem('whackMoleHighScore') || 0;
let gameTimer;
let countdownTimer;

highScoreBoard.textContent = highScore;

function randomTime(min, max) {
    return Math.round(Math.random() * (max - min) + min);
}

function randomHole(holes) {
    const idx = Math.floor(Math.random() * holes.length);
    const hole = holes[idx];
    if (hole === lastHole) {
        return randomHole(holes);
    }
    lastHole = hole;
    return hole;
}

function peep() {
    // 遊戲難度隨著時間加快
    const minTime = Math.max(300, 800 - (30 - time) * 15);
    const maxTime = Math.max(600, 1500 - (30 - time) * 20);
    
    const popTime = randomTime(minTime, maxTime);
    const hole = randomHole(holes);
    const mole = hole.querySelector('.mole');
    
    mole.classList.add('up');
    mole.classList.remove('hit');
    mole.dataset.hit = 'false';
    
    setTimeout(() => {
        mole.classList.remove('up');
        // 如果地鼠縮回去前沒有被打到，重置連擊
        if (mole.dataset.hit === 'false') {
            combo = 0;
            comboBoard.textContent = combo;
        }
        if (!timeUp) peep();
    }, popTime);
}

function startGame() {
    scoreBoard.textContent = 0;
    timeBoard.textContent = 30;
    comboBoard.textContent = 0;
    timeUp = false;
    score = 0;
    time = 30;
    combo = 0;
    
    startBtn.disabled = true;
    startBtn.textContent = '遊戲進行中...';

    peep();
    
    countdownTimer = setInterval(() => {
        time--;
        timeBoard.textContent = time;
        if (time <= 0) {
            clearInterval(countdownTimer);
            timeUp = true;
            endGame();
        }
    }, 1000);
}

function endGame() {
    startBtn.disabled = false;
    startBtn.textContent = '重新開始';
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('whackMoleHighScore', highScore);
        highScoreBoard.textContent = highScore;
        setTimeout(() => alert(`🎉 時間到！恭喜創造新最高分: ${score}！ 🎉`), 100);
    } else {
        setTimeout(() => alert(`⏱️ 時間到！你的分數是: ${score}`), 100);
    }
}

function triggerAnimation(element) {
    element.classList.remove('pop-anim');
    void element.offsetWidth; // trigger reflow
    element.classList.add('pop-anim');
}

function bonk(e) {
    if (!e.isTrusted) return; // 防止外掛腳本
    if (!this.classList.contains('up') || this.dataset.hit === 'true') return;
    
    this.dataset.hit = 'true';
    this.classList.remove('up');
    this.classList.add('hit');
    
    // 計算分數：基礎分10 + 連擊加成
    const points = 10 + (combo * 5);
    score += points;
    combo++;
    
    scoreBoard.textContent = score;
    comboBoard.textContent = combo;
    
    triggerAnimation(boxCombo);
    triggerAnimation(boxScore);
}

holes.forEach(hole => {
    const mole = hole.querySelector('.mole');
    mole.addEventListener('mousedown', bonk);
    mole.addEventListener('touchstart', (e) => {
        e.preventDefault(); // 防止螢幕滾動
        bonk.call(mole, e);
    });
});

startBtn.addEventListener('click', startGame);
