const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const PORT = 8080;

let players = {};
let ball = { x: 400, y: 300, vx: 3, vy: 3, radius: 10 };

// Дані платформ окремо
let platform1 = { x: 350, y: 550, width: 100, height: 20 }; // зелена
let platform2 = { x: 350, y: 50, width: 100, height: 20 };  // червона

// Функція для оновлення м'яча
function updateBall() {
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Відскок від лівої/правої стіни
    if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx *= -1;
    } else if (ball.x + ball.radius > 800) {
        ball.x = 800 - ball.radius;
        ball.vx *= -1;
    }

    // Відскок від верхньої/нижньої стіни
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy *= -1;
    } else if (ball.y + ball.radius > 600) {
        ball.y = 600 - ball.radius;
        ball.vy *= -1;
    }

    // Відскок від platform1 (зелена)
    if (
        ball.y + ball.radius >= platform1.y &&
        ball.y + ball.radius <= platform1.y + platform1.height &&
        ball.x >= platform1.x &&
        ball.x <= platform1.x + platform1.width
    ) {
        ball.vy *= -1;
        ball.y = platform1.y - ball.radius;
    }

    // Відскок від platform2 (червона)
    if (
        ball.y - ball.radius <= platform2.y + platform2.height &&
        ball.y - ball.radius >= platform2.y &&
        ball.x >= platform2.x &&
        ball.x <= platform2.x + platform2.width
    ) {
        ball.vy *= -1;
        ball.y = platform2.y + platform2.height + ball.radius;
    }
}

// Основний цикл
setInterval(() => {
    updateBall();

    // Надсилаємо кожному гравцю координати іншої платформи і м'яч
    Object.keys(players).forEach((id, index) => {
        if (index === 0) {
            // Перший гравець бачить платформу другого і м'яч як є
            io.to(id).emit('update', { platform: platform2, ball });
        } else if (index === 1) {
            // Другий гравець бачить платформу першого і м'яч дзеркально
            io.to(id).emit('update', { 
                platform: platform1, 
                ball: { 
                    x: ball.x, 
                    y: 600 - ball.y, // дзеркально по Y відносно середини канвасу
                    radius: ball.radius 
                } 
            });
        }
    });
}, 16);

io.on('connection', (socket) => {
    players[socket.id] = {}; // просто для рахунку

    socket.on('move', (data) => {
        const index = Object.keys(players).indexOf(socket.id);
        // Перший гравець → platform1
        if (index === 0) {
            platform1.x = data.x;
        } 
        // Другий гравець → platform2
        else if (index === 1) {
            platform2.x = data.x;
        }
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
