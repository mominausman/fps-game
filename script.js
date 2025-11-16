/* -------------------------------------------------
   FPS Aim Trainer – Cursor AI
   ------------------------------------------------- */
   
   // Wait for DOM to be ready
   document.addEventListener('DOMContentLoaded', () => {
     initGame();
   });
   
   function initGame() {
   try {
   console.log('Initializing game...');
   const canvas = document.getElementById('game-canvas');
   const ctx = canvas.getContext('2d');
   const crosshair = document.getElementById('crosshair');
   const scoreEl = document.getElementById('score-value');
   const timerEl = document.getElementById('timer-value');
   const shootSfx = document.getElementById('shoot-sfx');
   const hitSfx = document.getElementById('hit-sfx');
   
  if (!canvas || !ctx || !crosshair) {
    console.error('Failed to initialize game elements', {canvas, ctx, crosshair});
    return;
  }
  
  console.log('Game elements found, setting up canvas...');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Game state
  let score = 0;
  let timeLeft = 60;
  let targets = [];
  let mouse = { x: canvas.width/2, y: canvas.height/2 };
  let gameOver = false;
  
  console.log('Game state initialized');
   
   // -------------------------------------------------
   // Resize handling
   window.addEventListener('resize', () => {
     canvas.width = window.innerWidth;
     canvas.height = window.innerHeight;
   });
   
  // -------------------------------------------------
  // Mouse handling
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    updateCrosshair();
  });
  window.addEventListener('click', shoot);
   
   // Initialize crosshair position
   function updateCrosshair() {
     if (gameOver || !crosshair) return;
   
     // Find nearest target within assist radius
     const ASSIST_RADIUS = 180;          // pixels
     const ASSIST_STRENGTH = 0.25;       // 0-1, how strong the pull is
   
     let nearest = null;
     let minDist = Infinity;
   
     targets.forEach(t => {
       const dx = t.x - mouse.x;
       const dy = t.y - mouse.y;
       const dist = Math.hypot(dx, dy);
       if (dist < minDist && dist < ASSIST_RADIUS) {
         minDist = dist;
         nearest = t;
       }
     });
   
     if (nearest) {
       const pullX = (nearest.x - mouse.x) * ASSIST_STRENGTH;
       const pullY = (nearest.y - mouse.y) * ASSIST_STRENGTH;
       mouse.x += pullX;
       mouse.y += pullY;
     }
   
    crosshair.style.left = mouse.x + 'px';
    crosshair.style.top  = mouse.y + 'px';
  }
  
  // Initialize crosshair position after function is defined
  updateCrosshair();
  
   // -------------------------------------------------
   // Target class
   class Target {
     constructor() {
       this.radius = 30 + Math.random()*20;
       // Create element FIRST
       this.element = document.createElement('div');
       this.element.className = 'target';
       document.getElementById('game-container').appendChild(this.element);
       // Then reset (which calls updateElement)
       this.reset();
     }
     reset() {
       this.x = this.radius + Math.random()*(canvas.width  - 2*this.radius);
       this.y = this.radius + Math.random()*(canvas.height - 2*this.radius);
       this.vx = (Math.random()-0.5)*3;
       this.vy = (Math.random()-0.5)*3;
       this.alive = true;
       this.element.classList.remove('hit');
       this.updateElement();
     }
     updateElement() {
       if (!this.element) return; // Safety check
       this.element.style.left = this.x + 'px';
       this.element.style.top  = this.y + 'px';
       this.element.style.width = this.element.style.height = (this.radius*2) + 'px';
       this.element.style.display = 'block'; // Ensure it's visible
     }
     update() {
       if (!this.alive) return;
       this.x += this.vx;
       this.y += this.vy;
   
       // Bounce off walls
       if (this.x - this.radius < 0 || this.x + this.radius > canvas.width) this.vx *= -1;
       if (this.y - this.radius < 0 || this.y + this.radius > canvas.height) this.vy *= -1;
   
       this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
       this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));
   
       this.updateElement();
     }
     hit() {
       this.alive = false;
       this.element.classList.add('hit');
       hitSfx.currentTime = 0; hitSfx.play();
       setTimeout(() => this.reset(), 300);
     }
   }
   
  // -------------------------------------------------
  // Spawn targets
  function spawnTarget() {
    if (gameOver) return;
    try {
      const target = new Target();
      targets.push(target);
      console.log('Target spawned:', target.x, target.y, 'radius:', target.radius, 'total:', targets.length);
    } catch (e) {
      console.error('Error spawning target:', e);
    }
  }
  // Spawn first target immediately, then every 1.2s
  console.log('Spawning first target...');
  setTimeout(() => {
    spawnTarget();
    setInterval(spawnTarget, 1200);   // new target every ~1.2s
    console.log('Target spawner started');
  }, 100); // Small delay to ensure DOM is ready
   
   // -------------------------------------------------
   // Shooting logic
   function shoot() {
     if (gameOver) return;
     shootSfx.currentTime = 0; shootSfx.play();
   
     for (let i = targets.length-1; i >= 0; i--) {
       const t = targets[i];
       if (!t.alive) continue;
       const dx = t.x - mouse.x;
       const dy = t.y - mouse.y;
       if (Math.hypot(dx, dy) <= t.radius) {
         score++;
         scoreEl.textContent = score;
         t.hit();
         break;
       }
     }
   }
   
   // -------------------------------------------------
   // Timer
   console.log('Starting timer...');
   const timerInterval = setInterval(() => {
     timeLeft--;
     if (timerEl) timerEl.textContent = timeLeft;
     if (timeLeft <= 0) endGame();
   }, 1000);
   
   function endGame() {
     gameOver = true;
     clearInterval(timerInterval);
     alert(`Game Over! Final Score: ${score}`);
   }
   
   // -------------------------------------------------
   // Main loop
   function loop() {
     ctx.clearRect(0,0,canvas.width,canvas.height);
   
     // Draw subtle grid for battlefield feel
     ctx.strokeStyle = 'rgba(255,255,255,0.08)';
     ctx.lineWidth = 1;
     const step = 80;
     for (let x=0; x<canvas.width; x+=step) {
       ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke();
     }
     for (let y=0; y<canvas.height; y+=step) {
       ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke();
     }
   
     targets.forEach(t => t.update());
     updateCrosshair();
     requestAnimationFrame(loop);
   }
   console.log('Starting game loop...');
   requestAnimationFrame(loop);
   
   } catch (e) {
     console.error('Error initializing game:', e);
     alert('Error loading game. Check console for details.');
   }
   } // end initGame