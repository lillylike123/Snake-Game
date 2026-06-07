const gameBoard = document.querySelector(".gameBoard");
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
 snakeColor = "lightgreen";
const snakeBorder = "black";
const unitSize = 25;

const visibilityRadius = 80;
const timeLeft = 60;
let timerInterval;
let gameLoopTimeout;

let running = false;
let xVelocity = unitySize;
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




