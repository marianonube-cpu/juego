
const canvas = document.getElementById('zenCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray;

// Mouse position
const mouse = {
    x: null,
    y: null,
    radius: 150 // Area of effect around the mouse
};

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

// Ripple effect on click
window.addEventListener('mousedown', (event) => {
    const clickX = event.x;
    const clickY = event.y;
    const rippleRadius = 200;
    const rippleStrength = 15;

    for (let i = 0; i < particlesArray.length; i++) {
        const dx = particlesArray[i].x - clickX;
        const dy = particlesArray[i].y - clickY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < rippleRadius) {
            const angle = Math.atan2(dy, dx);
            // Push particles away from the click
            particlesArray[i].directionX += Math.cos(angle) * (rippleStrength / (distance / 10 + 1));
            particlesArray[i].directionY += Math.sin(angle) * (rippleStrength / (distance / 10 + 1));
            // Change color on ripple
            particlesArray[i].color = `hsl(${Math.random() * 360}, 100%, 75%)`;
        }
    }
});

// Particle class
class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
    }

    // Method to draw individual particle
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    // Check particle position, mouse position, move the particle, and draw it
    update() {
        // Check if particle is still within canvas
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }

        // Check for mouse attraction
        if (mouse.x !== null && mouse.y !== null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                // Apply a force towards the mouse, which modifies velocity
                const forceX = dx / distance;
                const forceY = dy / distance;
                const strength = (mouse.radius - distance) / mouse.radius; // Stronger when closer
                this.directionX += forceX * strength * 0.5;
                this.directionY += forceY * strength * 0.5;
            }
        }

        // Natural movement
        this.x += this.directionX;
        this.y += this.directionY;

        // Apply friction
        this.directionX *= 0.95;
        this.directionY *= 0.95;

        // Draw the particle
        this.draw();
    }
}

// Create particle array
function init() {
    particlesArray = [];
    let numberOfParticles = (canvas.height * canvas.width) / 9000;
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 5) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * .4) - 0.2;
        let directionY = (Math.random() * .4) - 0.2;
        let color = `hsl(${Math.random() * 360}, 100%, 75%)`;

        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    // Use a semi-transparent background to create a fading trail effect
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
}

// Resize event
window.addEventListener('resize', () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    mouse.radius = 150;
    init();
});

init();
animate();
