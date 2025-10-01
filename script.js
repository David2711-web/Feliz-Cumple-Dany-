document.addEventListener("DOMContentLoaded", () => {
  const btnAbrir = document.getElementById("btnAbrir");
  const btnCerrar = document.getElementById("btnCerrar");
  const mensaje = document.getElementById("mensaje");
  const musica = document.getElementById("musica");

  btnAbrir.addEventListener("click", () => {
    mensaje.style.display = "block";
    musica.play().catch(() => {});
  });

  btnCerrar.addEventListener("click", () => {
    mensaje.style.display = "none";
    musica.pause();
    musica.currentTime = 0;
  });
// =====================
// Fuegos Artificiales
// =====================
window.oncontextmenu = function () { return false; };

const canvas = document.getElementById("fuegos");
const ctx = canvas.getContext("2d");

let ancho = (canvas.width = window.innerWidth);
let alto = (canvas.height = window.innerHeight);

const minParticulas = 200;   // puedes ajustar para menos o más partículas
const maxParticulas = 400;
let temporizador = 0;
let fuegos = [];
let particulas = [];
let siguienteDisparo = 0;
let intervaloFuego = 600;

// Paleta de colores
const paletaColores = [
  ["rgba(179,255,129,", "rgba(0,255,0,"],
  ["rgba(0,0,255,", "rgba(100,217,255,"],
  ["rgba(255,0,0,", "rgba(255,255,0,"],
  ["rgba(145,0,213,", "rgba(251,144,204,"],
  ["rgba(255,128,0,", "rgba(255,255,153,"],
  ["rgba(255,0,127,", "rgba(255,182,193,"],
  ["rgba(173,216,230,", "rgba(0,191,255,"],
  ["rgba(255,215,0,", "rgba(255,255,255,"],
  ["rgba(64,224,208,", "rgba(0,255,255,"],
  ["rgba(255,69,0,", "rgba(255,165,0,"],
];

function obtenerDistancia(x1, y1, x2, y2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
}

function aleatorio(min, max, redondear) {
  const valor = Math.random() * (max - min) + min;
  return redondear ? Math.round(valor) : valor;
}

// ----- Fuego automático -----
function lanzarFuegoAuto() {
  fuegos.push(new FuegoAuto());
}

function FuegoAuto() {
  this.x = this.sx = aleatorio(100, ancho - 100);
  this.y = this.sy = alto;

  this.tx = aleatorio(100, ancho - 100);
  this.ty = aleatorio(alto * 0.1, alto * 0.7);

  const angulo = Math.atan2(this.ty - this.sy, this.tx - this.sx);

  this.velocidad = aleatorio(8, 12);
  this.vx = Math.cos(angulo) * this.velocidad;
  this.vy = Math.sin(angulo) * this.velocidad;

  this.paleta = paletaColores[Math.floor(Math.random() * paletaColores.length)];
  this.colorProyectil = this.paleta[0] + "0.8)";

  this.posicionesPrevias = [];
  this.eliminar = false;

  this.actualizar = function () {
    this.posicionesPrevias.push({ x: this.x, y: this.y });
    if (this.posicionesPrevias.length > 1) this.posicionesPrevias.shift();

    this.x += this.vx;
    this.y += this.vy;

    if (obtenerDistancia(this.x, this.y, this.tx, this.ty) < this.velocidad) {
      const cantidad = aleatorio(minParticulas, maxParticulas, true);
      crearParticulas(cantidad, this.x, this.y, this.paleta);
      this.eliminar = true;
    }
  };

  this.dibujar = function () {
    let ultimaPos = this.posicionesPrevias[0] ?? { x: this.x, y: this.y };
    ctx.beginPath();
    ctx.moveTo(ultimaPos.x, ultimaPos.y);
    ctx.lineTo(this.x, this.y);
    ctx.arc(this.x, this.y, 1.5, 0, 2 * Math.PI);
    ctx.strokeStyle = this.colorProyectil;
    ctx.stroke();
  };
}

// ----- Fuego con click -----
canvas.addEventListener("mousedown", function (evt) {
  if (evt.button === 0) {
    fuegos.push(new FuegoClick(evt.clientX, evt.clientY));
  }
});

function FuegoClick(tx, ty) {
  this.x = this.sx = aleatorio(100, ancho - 100);
  this.y = this.sy = alto;

  this.tx = tx;
  this.ty = ty;

  const angulo = Math.atan2(this.ty - this.sy, this.tx - this.sx);

  this.velocidad = aleatorio(8, 12);
  this.vx = Math.cos(angulo) * this.velocidad;
  this.vy = Math.sin(angulo) * this.velocidad;

  this.paleta = paletaColores[Math.floor(Math.random() * paletaColores.length)];
  this.colorProyectil = this.paleta[0] + "0.8)";

  this.posicionesPrevias = [];
  this.eliminar = false;

  this.actualizar = function () {
    this.posicionesPrevias.push({ x: this.x, y: this.y });
    if (this.posicionesPrevias.length > 1) this.posicionesPrevias.shift();

    this.x += this.vx;
    this.y += this.vy;

    if (obtenerDistancia(this.x, this.y, this.tx, this.ty) < this.velocidad) {
      const cantidad = aleatorio(minParticulas, maxParticulas, true);
      crearParticulas(cantidad, this.x, this.y, this.paleta);
      this.eliminar = true;
    }
  };

  this.dibujar = function () {
    let ultimaPos = this.posicionesPrevias[0] ?? { x: this.x, y: this.y };
    ctx.beginPath();
    ctx.moveTo(ultimaPos.x, ultimaPos.y);
    ctx.lineTo(this.x, this.y);
    ctx.arc(this.x, this.y, 1.5, 0, 2 * Math.PI);
    ctx.strokeStyle = this.colorProyectil;
    ctx.stroke();
  };
}

// ----- Partículas -----
function crearParticulas(cantidad, x, y, colores) {
  for (let i = 0; i < cantidad; i++) {
    particulas.push(new Particula(x, y, colores));
  }
}

function Particula(x, y, colores) {
  this.x = x;
  this.y = y;
  this.velocidad = Math.random() * 6 + 2;
  this.angulo = Math.random() * (Math.PI * 2);
  this.facilidad = 0.2;
  this.gravedad = Math.random() * 3 + 0.1;
  this.alpha = 0.9;
  this.color = Math.random() < 0.7 ? colores[0] : colores[1];
  this.posicionesPrevias = [];

  this.actualizar = function () {
    if (this.alpha <= 0) return;

    this.posicionesPrevias.push({ x: this.x, y: this.y });
    if (this.posicionesPrevias.length > 2) this.posicionesPrevias.shift();

    if (this.velocidad > 1) this.velocidad -= this.facilidad;
    this.alpha -= 0.01;
    this.gravedad += 0.01;

    this.x += Math.cos(this.angulo) * this.velocidad;
    this.y += Math.sin(this.angulo) * this.velocidad + this.gravedad;
  };

  this.dibujar = function () {
    if (this.alpha <= 0) return;
    let ultimaPos = this.posicionesPrevias[0] ?? { x: this.x, y: this.y };
    ctx.beginPath();
    ctx.moveTo(ultimaPos.x, ultimaPos.y);
    ctx.lineTo(this.x, this.y);
    ctx.strokeStyle = this.color + this.alpha + ")";
    ctx.stroke();
  };
}

// ----- Animación -----
function animar() {
  requestAnimationFrame(animar);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(0, 0, ancho, alto);

  if (temporizador > siguienteDisparo) {
    lanzarFuegoAuto();
    siguienteDisparo = temporizador + intervaloFuego / 60;
  }

  for (let i = fuegos.length - 1; i >= 0; i--) {
    fuegos[i].actualizar();
    fuegos[i].dibujar();
    if (fuegos[i].eliminar) fuegos.splice(i, 1);
  }

  for (let i = particulas.length - 1; i >= 0; i--) {
    particulas[i].actualizar();
    particulas[i].dibujar();
    if (particulas[i].alpha <= 0) particulas.splice(i, 1);
  }

  temporizador++;
}
animar();

});