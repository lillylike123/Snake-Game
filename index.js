const gameBoard = document.querySelector("#gameBoard");
const ctx = gameBoard.getContext("2d");
const scoreText = document.querySelector("#scoreText");
const resetBtn = document.querySelector("#resetBtn");

let timerText = document.getElementById("timerText");
if (!timerText) {
    timerText = document.createElement("div");
    timerText.id = "timerText";
    document.getElementById("gameContainer").insertBefore(timerText,gameBoard);
}

const gameWidth = gameBoard.width;
const gameHeight = gameBoard.height;
const boardBackground = "white";
const snakeColor = "lightgreen";
const snakeBorder = "black";
const unitSize = 25;

const visibilityRadius = 80;
let timeLeft = 60;
let timerInterval;
let gameLoopTimeout;

let running = false;
let xVelocity = unitSize;
let yVelocity = 0;
let foodX;
let foodY;
let score = 0;
let changingDirection = false;
let foodColor = "red";
let gameSpeed = 85;
let foodType = "normal";

let snake = [
    {x: unitSize * 4, y: 0},
    {x: unitSize * 3, y: 0},
    {x: unitSize * 2, y: 0},
    {x: unitSize, y: 0},
    {x: 0, y: 0}

];

window.addEventListener("keydown", changeDirection);

resetBtn.addEventListener("click", resetGame);

gameStart();

function gameStart() {
    running = true;
    scoreText.textContent = `Score: ${score}`;
    createFood();
    startTimer();
    nextTick();
}

function nextTick() {
     if(running) {
        setTimeout(() => {
            changingDirection = false;
            clearBoard();
            drawFood();
            moveSnake();
            drawSnake();
            applyFogOfWar();
            checkGameOver();
            nextTick();
        }, gameSpeed);
    }
    else{
        displayGameOver();
    }
            
}

function applyFogOfWar() {
    const fogCanvas = document.createElement("canvas");
    fogCanvas.width = gameWidth;
    fogCanvas.height = gameHeight;
    const fogCtx = fogCanvas.getContext("2d");

    fogCtx.fillStyle = "rgba(10, 10, 15, 0.98)";
    fogCtx.fillRect(0, 0, gameWidth, gameHeight);

    const headX = snake[0].x + unitSize / 2;
    const headY = snake[0].y + unitSize / 2;
    const gradient = fogCtx.createRadialGradient(
        headX, headY, visibilityRadius * 0.4,
        headX, headY, visibilityRadius
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 1)");
    gradient.addColorStop(0.8, "rgba(0, 0, 0, 0.5)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    fogCtx.globalCompositeOperation = "destination-out";
    fogCtx.fillStyle = gradient;
    fogCtx.beginPath();
    fogCtx.arc(headX, headY, visibilityRadius, 0, Math.PI * 2);
    fogCtx.fill();

    ctx.drawImage(fogCanvas, 0, 0);
}

function startTimer () {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (running) {
            timeLeft--;
            timerText.textContent = `Time Left: ${timeLeft}s`;

            if (timeLeft <= 0) {
                running = false;
                playSound("GameOver");
                displayGameOver();
            }
        }
    }, 1000);
}

function clearBoard() {
    ctx.fillStyle = boardBackground;
    ctx.fillRect(0, 0, gameWidth, gameHeight);
}

function createFood() {
    foodX = Math.floor(Math.random() * (gameWidth / unitSize)) * unitSize;
    foodY = Math.floor(Math.random() * (gameHeight / unitSize)) * unitSize;

    let rand = Math.random();
    if (rand < 0.1)       { foodType = "gold";   foodColor = "gold"; }
    else if (rand < 0.3)  { foodType = "purple";  foodColor = "purple"; }
    else                  { foodType = "normal";  foodColor = "red"; }
}

function drawFood() {
    ctx.fillStyle = foodColor;
    ctx.fillRect(foodX, foodY, unitSize, unitSize);
}

function moveSnake() {
    const head = {
        x: snake[0].x + xVelocity, 
        y: snake[0].y + yVelocity
    };

    snake.unshift(head);

    if(snake[0].x === foodX && snake[0].y === foodY) {
        if(foodType === "gold") {
            score += 3;
            gameSpeed = Math.min(gameSpeed + 15, 120); 
            playSound("eatPowerup"); 
        } else if (foodType === "purple") {
            score += 2;
            gameSpeed = Math.max(gameSpeed - 15, 40)
            playSound("eatPowerup");
        } else {
            score += 1;
            playSound("eatNormal");
        }

        scoreText.textContent = `Score: ${score}`;
        createFood();
    } 
    else {
        snake.pop();
    }
}

function drawSnake() {
    ctx.fillStyle = snakeColor;
    ctx.strokeStyle = snakeBorder;

    snake.forEach (snakePart => {
         ctx.fillRect(snakePart.x, snakePart.y, unitSize, unitSize);
        ctx.strokeRect(snakePart.x, snakePart.y, unitSize, unitSize);
    });
}

function changeDirection(event) {
    if(changingDirection) return;

    const keyPressed = event.key;
    const goingUp = (yVelocity === -unitSize);
    const goingDown = (yVelocity === unitSize);
    const goingRight = (xVelocity === unitSize);
    const goingLeft = (xVelocity === -unitSize);

    switch(keyPressed){
        case "ArrowLeft":
        case "a":
            if(!goingRight) { xVelocity = -unitSize; yVelocity = 0; changingDirection = true; }
            break;
        case "ArrowUp":
        case "w":
            if(!goingDown) { xVelocity = 0; yVelocity = -unitSize; changingDirection = true; }
            break;
        case "ArrowRight":
        case "d":
            if(!goingLeft) { xVelocity = unitSize; yVelocity = 0; changingDirection = true; }
            break;
        case "ArrowDown":
        case "s":
            if(!goingUp) { xVelocity = 0; yVelocity = unitSize; changingDirection = true; }
            break;
    }
}

function checkGameOver() {
    if (snake[0].x < 0 || snake[0].x >= gameWidth || snake[0].y < 0 || snake[0].y >= gameHeight) {
        running = false;
        playSound("gameOver"); 
        return;
    }

    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === snake [0].x && snake[i].y === snake[0].y) {
            running = false;
            playSound("gameOver");
            break;
        }
    }
}

function displayGameOver() {
    applyFogOfWar();
    ctx.font = "30px 'Press Start 2P', cursive";
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Game Over", gameWidth / 2, gameHeight / 2);
    running = false;
}

function resetGame() {
    score = 0;
    xVelocity = unitSize;
    yVelocity = 0;
    gameSpeed = 85;
    timeLeft = 60;
    clearInterval(timerInterval);
    snake = [
        {x: unitSize * 4, y: 0},
        {x: unitSize * 3, y: 0},
        {x: unitSize * 2, y: 0},
        {x: unitSize, y: 0},
        {x: 0, y: 0}
    ];

    running = false;

    setTimeout(() => { gameStart(); }, 100);

}

function playSound(type) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const audioCtx = new AudioContext();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    switch(type) {
        case "eatNormal":
            oscillator.type = "square";
            oscillator.frequency.setValueAtTime(300, now); 
            oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.1); 
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1); 
            oscillator.start(now);
            oscillator.stop(now + 0.1);
            break;
            
        case "eatPowerup":
            oscillator.type = "triangle";
            oscillator.frequency.setValueAtTime(523.25, now); 
            oscillator.frequency.setValueAtTime(659.25, now + 0.08); 
            oscillator.frequency.setValueAtTime(783.99, now + 0.16); 
            gainNode.gain.setValueAtTime(0.15, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            oscillator.start(now);
            oscillator.stop(now + 0.3);
            break;

        case "gameOver":
            oscillator.type = "sawtooth";
            oscillator.frequency.setValueAtTime(150, now);
            oscillator.frequency.linearRampToValueAtTime(40, now + 0.4); 
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            oscillator.start(now);
            oscillator.stop(now + 0.4);
            break;
    }
}

            


