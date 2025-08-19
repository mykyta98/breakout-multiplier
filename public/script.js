const socket = io();

// Canvas
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

let myId;
let platform = { x: 350, y: 580, width: 100, height: 20 }; // моя платформа
let opponentPaddle = { x: 350, y: 10, width: 100, height: 20 }; // чужа платформа
let ball = { x: 400, y: 300, radius: 10 };

// Отримуємо початкові дані
socket.on('init', (data) => {
    myId = data.id;
});

// Оновлення з сервера
socket.on('update', (data) => {
    ball = data.ball;

    // Встановлюємо opponentPaddle по координаті платформи суперника
    opponentPaddle.x = data.platform.x;
});

// Рух платформи мишкою
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - platform.width / 2;
    platform.x = Math.max(0, Math.min(canvas.width - platform.width, x));
    socket.emit('move', { x: platform.x });
});

// Малюємо
function draw() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // М'яч
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    // Моя платформа
    ctx.fillStyle = "lime";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

    // Протилежна платформа
    ctx.fillStyle = "red";
    ctx.fillRect(opponentPaddle.x, opponentPaddle.y, opponentPaddle.width, opponentPaddle.height);

    // Відладочний текст
    ctx.fillStyle = "yellow";
    ctx.font = "16px Arial";
    ctx.fillText(`Ball: x=${Math.round(ball.x)}, y=${Math.round(ball.y)}`, 10, 20);
}

function gameLoop() {
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
