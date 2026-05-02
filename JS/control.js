let estado = {
  tiempo: 0,
  m: 0,
  cpus: [],
  asignaciones: [],
  distanciasPaso: []
};

let cpusDeseadas = 3;

// Crear CPUs
function ajustarCPUs() {
  estado.cpus = [];

  estado.distanciasHist = [];

  for (let i = 0; i < cpusDeseadas; i++) {
    estado.cpus.push({
      id: "CPU" + (i + 1),
      q: 0,
      D: 0
    });
  }
}

// Round-robin α(t)
function alpha(t, n) {
  return (t - 1) % n;
}

// botones
document.getElementById("btnAddCPU").addEventListener("click", () => {
  cpusDeseadas++;
  ajustarCPUs();
});

document.getElementById("btnRemoveCPU").addEventListener("click", () => {
  if (cpusDeseadas > 1) cpusDeseadas--;
  ajustarCPUs();
});

document.getElementById("btnReset").addEventListener("click", () => {

  // ⏱ reset tiempo
  estado.m = 0;
  estado.tiempo = 0;

  // 🧱 reset CPUs
  estado.cpus.forEach(cpu => {
    cpu.q = 0;
    cpu.D = 0;
  });

  // 📊 limpiar historial
  estado.asignaciones = [];
  estado.distanciasHist = [];

  // ⏹ detener animación si estaba corriendo
  corriendo = false;

  // 🎨 volver a dibujar
  render();
});

// INIT
ajustarCPUs();

