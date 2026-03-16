const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
const energyEl = document.getElementById('energy');
const distEl = document.getElementById('dist');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Punctul 5: Importarea graficii
const droneImg = new Image();
droneImg.src = 'https://cdn-icons-png.flaticon.com/512/2590/2590516.png'; // Ex: Navă/Dronă

// Punctul 2: Definirea obiectelor și proprietăților
let gameActive = false;
let score = 0;
let energy = 100;

let player = {
    x: 100,
    y: canvas.height / 2,
    w: 60,
    h: 40,
    targetY: canvas.height / 2
};

let obstacles = [];
let particles = [];

// Clasa pentru Particule (Creativitate & Obiecte)
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 5 + 2;
        this.speedX = -Math.random() * 5 - 2;
        this.speedY = (Math.random() - 0.5) * 3;
        this.color = color;
        this.alpha = 1;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= 0.02;
    }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

// Punctul 3: Utilizarea intervalului de timp (setInterval pentru spawn)
function startSpawning() {
    return setInterval(() => {
        if(gameActive) {
            obstacles.push({
                x: canvas.width,
                y: Math.random() * (canvas.height - 50),
                w: 40 + Math.random() * 60,
                h: 20,
                speed: 5 + (score / 1000)
            });
        }
    }, 800);
}

let spawnTimer;

function startGame() {
    gameActive = true;
    score = 0;
    energy = 100;
    obstacles = [];
    document.getElementById('overlay').style.display = 'none';
    spawnTimer = startSpawning();
    animate();
}

// Punctul 2: Rata cadrelor animației (60 FPS via requestAnimationFrame)
function animate() {
    if (!gameActive) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Smooth Player Movement
    player.y += (player.targetY - player.y) * 0.1;

    // Desenare Jucător cu rotație ușoară (Punctul 5 - Transformare în canvas)
    ctx.save();
    ctx.translate(player.x, player.y);
    let tilt = (player.targetY - player.y) * 0.05;
    ctx.rotate(tilt * Math.PI / 180);
    ctx.drawImage(droneImg, -player.w/2, -player.h/2, player.w, player.h);
    ctx.restore();

    // Spawn propulsie (Particule)
    particles.push(new Particle(player.x - 20, player.y, '#00ffcc'));

    // Update & Draw Obstacles
    obstacles.forEach((obs, index) => {
        obs.x -= obs.speed;
        ctx.fillStyle = '#ff00ff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff00ff';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.shadowBlur = 0;

        // Collision Detection
        if (player.x < obs.x + obs.w && player.x + player.w > obs.x &&
            player.y < obs.y + obs.h && player.y + player.h > obs.y) {
            energy -= 0.5;
            // Punctul 4: Aplicăm un filtru de "damage" pe canvas via JS
            canvas.style.filter = "hue-rotate(90deg) brightness(2)";
            setTimeout(() => canvas.style.filter = "none", 100);
        }

        if (obs.x + obs.w < 0) obstacles.splice(index, 1);
    });

    // Update Particule
    particles.forEach((p, index) => {
        p.update();
        p.draw();
        if (p.alpha <= 0) particles.splice(index, 1);
    });

    // Scor și Energie
    score += 1;
    distEl.innerText = Math.floor(score / 10);
    energyEl.innerText = Math.floor(energy);

    if (energy <= 0) {
        gameActive = false;
        clearInterval(spawnTimer);
        alert("SISTEM COMPROMIS! Distanță parcursă: " + distEl.innerText + "m");
        location.reload();
    }

    requestAnimationFrame(animate);
}

// Input Control
window.addEventListener('mousemove', (e) => {
    player.targetY = e.clientY;
});

document.getElementById('start-btn').addEventListener('click', startGame);