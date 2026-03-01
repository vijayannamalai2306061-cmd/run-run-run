const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    player.y = canvas.height - groundHeight - player.height;
});

let groundHeight = 120;
let gravity = 1;
let baseSpeed = 7;
let gameSpeed = baseSpeed;
let frame = 0;

let player = {
    x: 150,
    y: 0,
    width: 40,
    normalHeight: 70,
    duckHeight: 40,
    height: 70,
    velocityY: 0,
    jumping: false,
    ducking: false
};

player.y = canvas.height - groundHeight - player.height;

let groundObstacles = [];
let airObstacles = [];

let score = 0;
let gameOver = false;

/* ================= CONTROLS ================= */

document.addEventListener("keydown", (e) => {

    if ((e.code === "Space" || e.code === "ArrowUp") && !player.jumping && !gameOver) {
        player.velocityY = -24;
        player.jumping = true;
    }

    if (e.code === "ArrowDown" && !player.jumping) {
        player.ducking = true;
        player.height = player.duckHeight;
        player.y = canvas.height - groundHeight - player.height;
    }

    if (e.code === "Enter" && gameOver) restartGame();
});

document.addEventListener("keyup", (e) => {
    if (e.code === "ArrowDown") {
        player.ducking = false;
        player.height = player.normalHeight;
        player.y = canvas.height - groundHeight - player.height;
    }
});

/* ================= MOBILE CONTROLS ================= */

canvas.addEventListener("touchstart", (e) => {

    if (gameOver) return;

    let touchX = e.touches[0].clientX;

    if (touchX > canvas.width / 2) {
        if (!player.jumping) {
            player.velocityY = -24;
            player.jumping = true;
        }
    } else {
        if (!player.jumping) {
            player.ducking = true;
            player.height = player.duckHeight;
            player.y = canvas.height - groundHeight - player.height;
        }
    }
});

canvas.addEventListener("touchend", () => {
    player.ducking = false;
    player.height = player.normalHeight;
    player.y = canvas.height - groundHeight - player.height;
});

/* ================= SPAWN ================= */

setInterval(() => {
    if (!gameOver) {
        let types = ["rock", "tree", "mountain"];
        let type = types[Math.floor(Math.random() * types.length)];

        groundObstacles.push({
            x: canvas.width,
            type: type
        });
    }
}, 1600);

setInterval(() => {
    if (!gameOver) {
        airObstacles.push({
            x: canvas.width,
            y: canvas.height - groundHeight - 100,
            width: 40,
            height: 25,
            flapOffset: Math.random() * 100
        });
    }
}, 3500);

/* ================= DRAW ================= */

function drawPlayer() {

    let run = Math.sin(frame * 0.3) * 8;

    ctx.fillStyle = "black";

    ctx.beginPath();
    ctx.arc(player.x + 20, player.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(player.x + 15, player.y + 25, 10, player.height - 40);

    if (!player.ducking) {
        ctx.fillRect(player.x + 5, player.y + 30 + run, 10, 4);
        ctx.fillRect(player.x + 25, player.y + 30 - run, 10, 4);
        ctx.fillRect(player.x + 10, player.y + player.height - 15 + run, 8, 20);
        ctx.fillRect(player.x + 22, player.y + player.height - 15 - run, 8, 20);
    }
}

function drawRock(x, groundY) {
    ctx.fillStyle = "#777";
    ctx.fillRect(x, groundY - 40, 50, 40);
}

function drawTree(x, groundY) {
    ctx.fillStyle = "#5b3a1a";
    ctx.fillRect(x + 20, groundY - 80, 20, 80);
    ctx.fillStyle = "green";
    ctx.fillRect(x, groundY - 140, 60, 80);
}

function drawMountain(x, groundY) {
    ctx.fillStyle = "#444";
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x + 60, groundY - 120);
    ctx.lineTo(x + 120, groundY);
    ctx.closePath();
    ctx.fill();
}

function drawDino(d) {

    let y = d.y + Math.sin((frame + d.flapOffset) * 0.1) * 5;

    ctx.fillStyle = "darkgreen";
    ctx.fillRect(d.x, y, 40, 20);
    ctx.fillRect(d.x + 35, y - 10, 15, 15);

    if (frame % 20 < 10)
        ctx.fillRect(d.x + 10, y - 12, 18, 8);
    else
        ctx.fillRect(d.x + 10, y + 2, 18, 8);

    return y;
}

/* ================= COLLISION ================= */

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

/* ================= LOOP ================= */

function update() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#00c6ff");
    gradient.addColorStop(1, "#0072ff");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    frame++;
    gameSpeed = baseSpeed + Math.min(score * 0.02, 5);

    ctx.fillStyle = "#222";
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, groundHeight);

    if (!gameOver) {

        player.velocityY += gravity;
        player.y += player.velocityY;

        if (player.y >= canvas.height - groundHeight - player.height) {
            player.y = canvas.height - groundHeight - player.height;
            player.jumping = false;
        }

        drawPlayer();

        for (let i = groundObstacles.length - 1; i >= 0; i--) {

            let ob = groundObstacles[i];
            ob.x -= gameSpeed;

            let groundY = canvas.height - groundHeight;

            if (ob.type === "rock") drawRock(ob.x, groundY);
            if (ob.type === "tree") drawTree(ob.x, groundY);
            if (ob.type === "mountain") drawMountain(ob.x, groundY);

            let box = {
                x: ob.x,
                y: groundY - 80,
                width: 60,
                height: 80
            };

            if (isColliding(player, box)) gameOver = true;

            if (ob.x < -150) {
                groundObstacles.splice(i, 1);
                score++;
            }
        }

        for (let i = airObstacles.length - 1; i >= 0; i--) {

            let d = airObstacles[i];
            d.x -= gameSpeed;

            let y = drawDino(d);

            let box = {
                x: d.x,
                y: y,
                width: 40,
                height: 20
            };

            if (isColliding(player, box)) gameOver = true;

            if (d.x < -100) {
                airObstacles.splice(i, 1);
                score++;
            }
        }

        ctx.fillStyle = "white";
        ctx.font = "30px Arial";
        ctx.fillText("Score: " + score, canvas.width - 200, 50);
    }
    else {
        ctx.fillStyle = "white";
        ctx.font = "60px Arial";
        ctx.fillText("GAME OVER", canvas.width / 2 - 200, canvas.height / 2);
        ctx.font = "25px Arial";
        ctx.fillText("Press ENTER to Restart", canvas.width / 2 - 150, canvas.height / 2 + 50);
    }

    requestAnimationFrame(update);
}

function restartGame() {
    groundObstacles = [];
    airObstacles = [];
    score = 0;
    gameOver = false;
}

update();