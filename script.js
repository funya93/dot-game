
const field = document.getElementById("game-field");
const player = document.getElementById("player");
const message = document.getElementById("message");
const startButton = document.getElementById("start");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");

let score = 0;
const targetScore = 30;
let lives = 3;
let playerX = 50;
let playerY = 50;
let speed = 4;
let playing = false;
let canBeHit = true;

let keys = {};
let dots = [];
let enemies = [];
let animationId;
let hazards = [];
let nextHazardTime = 0;
let slowUntil = 0;

const fieldWidth = () => field.clientWidth;
const fieldHeight = () => field.clientHeight;

function createDot() {
  const dot = document.createElement("div");

  const roll = Math.random();

  let type = "normal";

  if (roll < 0.06) {
  type = "heal";
} else if (roll < 0.11) {
  type = "gold";
} else if (roll < 0.15) {
  type = "slow";
}

  dot.className = "star " + type;

  const starShape = document.createElement("div");
  starShape.className = "star-shape " + type;

  dot.appendChild(starShape);

  dot.style.left =
    Math.random() * (fieldWidth() - 30) + 10 + "px";

  dot.style.top =
    Math.random() * (fieldHeight() - 30) + 10 + "px";

  field.appendChild(dot);
  dots.push(dot);
}


function createEnemy(x, y, dx, dy, type = "wanderer") {
  const enemy = document.createElement("div");

  enemy.className = "enemy";
  enemy.style.left = x + "px";
  enemy.style.top = y + "px";

  if (type === "hunter") {
    enemy.classList.add("hunter");
  }

  field.appendChild(enemy);

  enemies.push({
    x,
    y,
    dx,
    dy,
    type,
    element: enemy
  });
}

function updateStats() {
  scoreDisplay.textContent = score + " / " + targetScore;
  livesDisplay.textContent = "♥ ".repeat(lives);
}

function createHazard() {
  const size = 160;
  let x = 0;
  let y = 0;

  // Ищем плитку подальше от DOT
  for (let i = 0; i < 20; i++) {
    x = Math.floor(Math.random() * Math.floor(fieldWidth() / size)) * size;
    y = Math.floor(Math.random() * Math.floor(fieldHeight() / size)) * size;

    const dx = x + size / 2 - (playerX + 21);
    const dy = y + size / 2 - (playerY + 20);

    if (Math.hypot(dx, dy) > 110) break;
  }

  const element = document.createElement("div");
  element.className = "hazard-zone warning";
  element.style.left = x + "px";
  element.style.top = y + "px";

  field.appendChild(element);

 hazards.push({
  element,
  x,
  y,
  size,
  activeAt: Date.now() + 1500,
  endAt: Date.now() + 3500,
  hit: false
});
}

function takeDamage() {
  if (!canBeHit || !playing) return;

  canBeHit = false;

  field.classList.add("shake");
  setTimeout(() => field.classList.remove("shake"), 250);

  lives--;
  updateStats();

  playerX = fieldWidth() / 2;
  playerY = fieldHeight() / 2;

  if (lives <= 0) {
    endGame(false);
  } else {
    player.classList.add("invulnerable");

    setTimeout(() => {
      if (playing) {
        canBeHit = true;
        player.classList.remove("invulnerable");
      }
    }, 1000);
  }
}

function startGame() {
  score = 0;
  lives = 3;
  canBeHit = true;
player.classList.remove("invulnerable");
  playerX = fieldWidth() / 2;
  playerY = fieldHeight() / 2;

  dots.forEach(dot => dot.remove());
  enemies.forEach(enemy => enemy.element.remove());

  hazards.forEach(h => h.element.remove());
hazards = [];

nextHazardTime = Date.now() + 3000;

  dots = [];
  enemies = [];

  for (let i = 0; i < 5; i++) createDot();

  createEnemy(60, 60, 2.4, 1.1, "wanderer");

createEnemy(
  Math.max(0, fieldWidth() - 60),
  Math.max(0, fieldHeight() - 60),
  -1.3,
  2.2,
  "hunter"
);

  player.style.display = "block";
  message.style.display = "none";

  updateStats();
  playing = true;

  cancelAnimationFrame(animationId);
  gameLoop();
}

function gameLoop() {
  if (!playing) return;


// Максимальное количество ловушек зависит от счёта
const maxHazards =
  score >= 20 ? 3 :
  score >= 10 ? 2 : 1;

// Создаём новые ловушки
if (
  hazards.length < maxHazards &&
  Date.now() >= nextHazardTime
) {
  createHazard();
  nextHazardTime = Date.now() + 2500;
}

// Обновляем каждую ловушку
hazards.forEach((h, index) => {
  if (Date.now() >= h.activeAt) {
    h.element.classList.remove("warning");
    h.element.classList.add("active");
  }

  if (Date.now() >= h.endAt) {
    h.element.remove();
    hazards.splice(index, 1);
    return;
  }

  const playerCenterX = playerX + 21;
  const playerCenterY = playerY + 20;

  const insideX =
    playerCenterX >= h.x &&
    playerCenterX <= h.x + h.size;

  const insideY =
    playerCenterY >= h.y &&
    playerCenterY <= h.y + h.size;

  if (
    Date.now() >= h.activeAt &&
    insideX &&
    insideY &&
    !h.hit
  ) {
    h.hit = true;
    takeDamage();
  }
});


  const isMoving =
  keys["ArrowUp"] ||
  keys["ArrowDown"] ||
  keys["ArrowLeft"] ||
  keys["ArrowRight"] ||
  keys["w"] ||
  keys["a"] ||
  keys["s"] ||
  keys["d"];

player.classList.toggle("walking", isMoving);

  if (keys["ArrowUp"] || keys["w"]) playerY -= speed;
  if (keys["ArrowDown"] || keys["s"]) playerY += speed;
  if (keys["ArrowLeft"] || keys["a"]) playerX -= speed;
  if (keys["ArrowRight"] || keys["d"]) playerX += speed;

playerX = Math.max(0, Math.min(fieldWidth() - player.offsetWidth - 4, playerX));

playerY = Math.max(0, Math.min(fieldHeight() - player.offsetHeight - 8, playerY));

  player.style.left = playerX + "px";
  player.style.top = playerY + "px";

  dots.forEach((dot, index) => {
  const dx = playerX + 19 - (dot.offsetLeft + 8);
  const dy = playerY + 21 - (dot.offsetTop + 8);

  if (Math.hypot(dx, dy) < 15) {
    const type = dot.classList.contains("gold") ? "gold" :
                 dot.classList.contains("heal") ? "heal" :
                 dot.classList.contains("slow") ? "slow" :
                 "normal";

    dot.remove();
    dots.splice(index, 1);

    if (type === "gold") {
      score += 3;
    } else if (type === "heal") {
      lives = Math.min(3, lives + 1);
    } else if (type === "slow") {
      slowUntil = Date.now() + 4000;
    } else {
      score++;
    }

    createDot();
    updateStats();

    if (score >= targetScore) endGame(true);
  }
});

  enemies.forEach(enemy => {

  // Охотник постепенно направляется к DOT
  if (enemy.type === "hunter") {
    const targetX = playerX + 21 - (enemy.x + 19);
    const targetY = playerY + 20 - (enemy.y + 19);

    const distance = Math.hypot(targetX, targetY);

    if (distance > 0) {
      const desiredSpeed = 2.1;

      const targetDX = (targetX / distance) * desiredSpeed;
      const targetDY = (targetY / distance) * desiredSpeed;

      enemy.dx += (targetDX - enemy.dx) * 0.025;
      enemy.dy += (targetDY - enemy.dy) * 0.025;
    }
  }

 const slowFactor = Date.now() < slowUntil ? 0.45 : 1;

enemy.x += enemy.dx * slowFactor;
enemy.y += enemy.dy * slowFactor;

  
const enemyWidth = enemy.element.offsetWidth;
const enemyHeight = enemy.element.offsetHeight;

if (enemy.x < 0) {
  enemy.x = 0;
  enemy.dx = Math.abs(enemy.dx) * (0.85 + Math.random() * 0.3);
  enemy.dy += (Math.random() - 0.5) * 0.8;
}

if (enemy.x > fieldWidth() - enemyWidth) {
  enemy.x = fieldWidth() - enemyWidth;
  enemy.dx = -Math.abs(enemy.dx) * (0.85 + Math.random() * 0.3);
  enemy.dy += (Math.random() - 0.5) * 0.8;
}

if (enemy.y < 0) {
  enemy.y = 0;
  enemy.dy = Math.abs(enemy.dy) * (0.85 + Math.random() * 0.3);
  enemy.dx += (Math.random() - 0.5) * 0.8;
}

if (enemy.y > fieldHeight() - enemyHeight) {
  enemy.y = fieldHeight() - enemyHeight;
  enemy.dy = -Math.abs(enemy.dy) * (0.85 + Math.random() * 0.3);
  enemy.dx += (Math.random() - 0.5) * 0.8;
}

    enemy.element.style.left = enemy.x + "px";
    enemy.element.style.top = enemy.y + "px";

    const dx = playerX + 9 - (enemy.x + 11);
    const dy = playerY + 9 - (enemy.y + 11);

    
if (Math.hypot(dx, dy) < 22 && canBeHit) {
  takeDamage();
}
  });

  animationId = requestAnimationFrame(gameLoop);
}

function endGame(won) {
  playing = false;

  message.style.display = "flex";
  message.innerHTML = `
    <h2>${won ? "YOU WIN!" : "GAME OVER"}</h2>
    <p>${won ? "Ты собрала все точки!" : "Попробуй ещё раз"}</p>
    <button id="start">PLAY AGAIN</button>
  `;

  document.getElementById("start").addEventListener("click", startGame);
}

document.addEventListener("keydown", event => {
  keys[event.key] = true;

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
  }
});

document.addEventListener("keyup", event => {
  keys[event.key] = false;
});

startButton.addEventListener("click", startGame);
