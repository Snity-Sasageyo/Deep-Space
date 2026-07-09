const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let W = window.innerWidth;
let H = window.innerHeight;

function handleResize() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W;
  canvas.height = H;
}

handleResize();
window.addEventListener("resize", handleResize);

const keys = {};
window.addEventListener("keydown", (e) => (keys[e.code] = true));
window.addEventListener("keyup", (e) => (keys[e.code] = false));

class Star {
  constructor(layer) {
    this.layer = layer;
    this.spawn(true);
  }

  spawn(initial) {
    this.x = initial ? Math.random() * W : W + Math.random() * 20;
    this.y = Math.random() * H;
    this.depth = Math.random();
    this.size = this.depth * 2 + 0.5;
    this.speed = this.depth * 1.5 + 0.5;
    this.alpha = this.depth * 0.6 + 0.2;
  }

  update() {
    let mult = 1;
    if (this.layer === 0) mult = 0.5;
    if (this.layer === 2) mult = 3;

    this.x -= this.speed * mult;

    if (this.x < -10) {
      this.spawn(false);
    }
  }

  draw() {
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = "#c8d6e5";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

let stars = [];
for (let i = 0; i < 300; i++) {
  stars.push(new Star(Math.floor(i / 100)));
}

let ship = {
  x: W / 2,
  y: H / 2,
  vx: 0,
  vy: 0,
  radius: 14,
  update() {
    if (keys["ArrowUp"] || keys["KeyW"]) this.vy -= 0.35;
    if (keys["ArrowDown"] || keys["KeyS"]) this.vy += 0.35;
    if (keys["ArrowLeft"] || keys["KeyA"]) this.vx -= 0.35;
    if (keys["ArrowRight"] || keys["KeyD"]) this.vx += 0.35;

    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < this.radius) this.x = this.radius;
    if (this.x > W - this.radius) this.x = W - this.radius;
    if (this.y < this.radius) this.y = this.radius;
    if (this.y > H - this.radius) this.y = H - this.radius;
  },
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);

    let angle = Math.atan2(this.vy, this.vx);
    if (Math.abs(this.vx) < 0.1 && Math.abs(this.vy) < 0.1) angle = 0;
    ctx.rotate(angle);

    ctx.fillStyle = "#00e5ff";
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(this.radius * 1.6, 0);
    ctx.lineTo(-this.radius, -this.radius * 0.75);
    ctx.lineTo(-this.radius * 0.4, 0);
    ctx.lineTo(-this.radius, this.radius * 0.75);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  },
};

function loop() {
  ctx.fillStyle = "rgba(8, 8, 18, 0.25)";
  ctx.fillRect(0, 0, W, H);

  for (let s of stars) {
    s.update();
    s.draw();
  }

  ship.update();
  ship.draw();

  requestAnimationFrame(loop);
}

loop();
