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

let particles = [];

class Particle {
  constructor(x, y, vx, vy, color, size, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
  }

  draw() {
    let alpha = this.life / this.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

class Asteroid {
  constructor() {
    this.spawn(true);
  }

  spawn(initial) {
    this.x = initial ? Math.random() * W : W + Math.random() * 400 + 150;
    this.y = Math.random() * H;
    this.radius = Math.random() * 60 + 45;
    this.speed = Math.random() * 1.2 + 0.6;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.01;

    this.vertices = [];
    let numVerts = Math.floor(Math.random() * 4) + 7;
    for (let i = 0; i < numVerts; i++) {
      let angle = (i / numVerts) * Math.PI * 2;
      let dist = this.radius * (0.75 + Math.random() * 0.35);
      this.vertices.push({ angle: angle, dist: dist });
    }
  }

  update(warpMult) {
    this.x -= this.speed * (warpMult > 1.5 ? 1.5 : 1);
    this.rotation += this.rotSpeed;

    if (this.x < -this.radius * 2) {
      this.spawn(false);
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.fillStyle = "#08080c";
    ctx.strokeStyle = "#2a2a35";
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = -8;
    ctx.shadowOffsetY = 8;

    ctx.beginPath();
    for (let i = 0; i < this.vertices.length; i++) {
      let v = this.vertices[i];
      let px = Math.cos(v.angle) * v.dist;
      let py = Math.sin(v.angle) * v.dist;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}

class Star {
  constructor(layer) {
    this.layer = layer;
    this.spawn(true);
  }

  spawn(initial) {
    this.x = initial ? Math.random() * W : W + Math.random() * 100;
    this.y = Math.random() * H;
    this.depth = Math.random();
    this.size = this.depth * 2 + 0.5;
    this.speed = this.depth * 2 + 1;
    this.alpha = this.depth * 0.6 + 0.2;
  }

  update(warpMult) {
    let mult = 1;
    if (this.layer === 0) mult = 0.5;
    if (this.layer === 2) mult = 3;

    this.x -= this.speed * mult * warpMult;

    if (this.x < -20) {
      this.spawn(false);
    }
  }

  draw(color, warpMult) {
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = color;

    if (warpMult > 1.5) {
      let len =
        this.speed *
        (this.layer === 0 ? 0.5 : this.layer === 2 ? 3 : 1) *
        4 *
        warpMult;
      ctx.fillRect(this.x, this.y, len, this.size * 0.8);
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }
}

let stars = [];
for (let i = 0; i < 400; i++) {
  stars.push(new Star(Math.floor(i / 133)));
}

let asteroids = [];
for (let i = 0; i < 12; i++) {
  asteroids.push(new Asteroid());
}

let ship = {
  x: W / 2,
  y: H / 2,
  vx: 0,
  vy: 0,
  angle: 0,
  radius: 14,
  invulnerable: 0,
  update(warpMult) {
    let ax = 0;
    let ay = 0;
    if (keys["ArrowUp"] || keys["KeyW"]) ay -= 0.4;
    if (keys["ArrowDown"] || keys["KeyS"]) ay += 0.4;
    if (keys["ArrowLeft"] || keys["KeyA"]) ax -= 0.4;
    if (keys["ArrowRight"] || keys["KeyD"]) ax += 0.4;

    this.vx += ax;
    this.vy += ay;

    this.vx *= 0.94;
    this.vy *= 0.94;
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < this.radius) {
      this.x = this.radius;
      this.vx *= -0.5;
    }
    if (this.x > W - this.radius) {
      this.x = W - this.radius;
      this.vx *= -0.5;
    }
    if (this.y < this.radius) {
      this.y = this.radius;
      this.vy *= -0.5;
    }
    if (this.y > H - this.radius) {
      this.y = H - this.radius;
      this.vy *= -0.5;
    }

    let speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed > 0.5) {
      this.angle = Math.atan2(this.vy, this.vx);
    }

    if (speed > 1 || warpMult > 1.5) {
      let exhaustX = this.x - Math.cos(this.angle) * this.radius;
      let exhaustY = this.y - Math.sin(this.angle) * this.radius;
      let pSpeed = speed * 0.5 + (warpMult > 1.5 ? 3 : 0);
      let spread = 0.5;
      let pVx =
        -Math.cos(this.angle + (Math.random() - 0.5) * spread) * pSpeed +
        this.vx * 0.5;
      let pVy =
        -Math.sin(this.angle + (Math.random() - 0.5) * spread) * pSpeed +
        this.vy * 0.5;
      let life = warpMult > 1.5 ? 30 : 15;
      if (particles.length < 600) {
        particles.push(
          new Particle(
            exhaustX,
            exhaustY,
            pVx,
            pVy,
            warpMult > 1.5 ? "#ff3366" : "#00e5ff",
            3,
            life,
          ),
        );
      }
    }

    if (this.invulnerable > 0) this.invulnerable--;
  },
  draw() {
    if (this.invulnerable > 0 && Math.floor(this.invulnerable / 3) % 2 === 0)
      return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.fillStyle = "#e0f7fa";
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 20;

    ctx.beginPath();
    ctx.moveTo(this.radius * 1.8, 0);
    ctx.lineTo(-this.radius, -this.radius * 0.8);
    ctx.lineTo(-this.radius * 0.3, 0);
    ctx.lineTo(-this.radius, this.radius * 0.8);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  },
};

let time = 0;
let shake = { x: 0, y: 0 };

function getEnvironmentColors(t) {
  let cycle = (t % 120) / 30;

  if (cycle < 1) {
    return {
      bg: "rgba(5, 8, 20, 0.2)",
      star: "#cce0ff",
      nebula: "transparent",
    };
  } else if (cycle < 2) {
    return {
      bg: "rgba(15, 5, 25, 0.2)",
      star: "#e0b0ff",
      nebula: "rgba(138, 43, 226, 0.03)",
    };
  } else if (cycle < 3) {
    return {
      bg: "rgba(25, 10, 5, 0.2)",
      star: "#ffcc80",
      nebula: "rgba(255, 87, 34, 0.04)",
    };
  } else {
    return {
      bg: "rgba(5, 15, 20, 0.2)",
      star: "#80deea",
      nebula: "rgba(0, 188, 212, 0.03)",
    };
  }
}

function loop() {
  time += 0.016;
  let isWarping = keys["ShiftLeft"] || keys["ShiftRight"];
  let warpMult = isWarping ? 3.5 : 1;

  if (isWarping) {
    shake.x = (Math.random() - 0.5) * 4;
    shake.y = (Math.random() - 0.5) * 4;
  } else {
    shake.x *= 0.8;
    shake.y *= 0.8;
  }

  let env = getEnvironmentColors(time);

  ctx.save();
  ctx.translate(shake.x, shake.y);

  ctx.fillStyle = env.bg;
  ctx.fillRect(-10, -10, W + 20, H + 20);

  if (env.nebula !== "transparent") {
    let grad = ctx.createRadialGradient(
      W * 0.3,
      H * 0.4,
      0,
      W * 0.3,
      H * 0.4,
      W * 0.6,
    );
    grad.addColorStop(0, env.nebula);
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    let grad2 = ctx.createRadialGradient(
      W * 0.8,
      H * 0.7,
      0,
      W * 0.8,
      H * 0.7,
      W * 0.5,
    );
    grad2.addColorStop(0, env.nebula);
    grad2.addColorStop(1, "transparent");
    ctx.fillStyle = grad2;
    ctx.fillRect(-10, -10, W + 20, H + 20);
  }

  for (let s of stars) {
    s.update(warpMult);
    s.draw(env.star, warpMult);
  }

  let hitAsteroid = false;
  for (let ast of asteroids) {
    ast.update(warpMult);
    ast.draw();

    if (ship.invulnerable === 0) {
      let dx = ship.x - ast.x;
      let dy = ship.y - ast.y;
      let dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < ship.radius + ast.radius * 0.75) {
        hitAsteroid = true;
        let angle = Math.atan2(dy, dx);
        ship.vx = Math.cos(angle) * 10;
        ship.vy = Math.sin(angle) * 10;

        for (let i = 0; i < 20; i++) {
          let pAngle = angle + (Math.random() - 0.5) * 2;
          let pSpeed = Math.random() * 5 + 2;
          particles.push(
            new Particle(
              ship.x,
              ship.y,
              Math.cos(pAngle) * pSpeed,
              Math.sin(pAngle) * pSpeed,
              "#ffaa00",
              4,
              30,
            ),
          );
        }
      }
    }
  }

  if (hitAsteroid) {
    shake.x = (Math.random() - 0.5) * 40;
    shake.y = (Math.random() - 0.5) * 40;
    ship.invulnerable = 60;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }

  ship.update(warpMult);
  ship.draw();

  ctx.restore();

  requestAnimationFrame(loop);
}

loop();
