let corriendo = false;

const btnAuto = document.getElementById("btnAuto");

if (btnAuto) {
  btnAuto.addEventListener("click", () => {
    corriendo = !corriendo;
  });
}

// ⏭️ step manual
document.getElementById("btnStep").addEventListener("click", () => {
  corriendo = false;
  step();
  render();
});

// 🔥 paso del algoritmo
function step() {

  let n = estado.cpus.length;
  let t = estado.m + 1;

  // 1. computo 
    estado.cpus.forEach(cpu => {
    estado.distanciasHist.push({
      cpu: cpu.id,
      t: t-1,
      q: cpu.q 
    });
  });

  // 🔹 2. computo de D (usa q anterior)
  estado.cpus.forEach(cpu => { 
    cpu.D += cpu.q; 
  });

  // 🔹 3. asignación (cambia q después)
  let index = alpha(t, n); 
  let cpuAsignada = estado.cpus[index]; 
  cpuAsignada.q++; 
  
  estado.asignaciones.push({ 
    t: t, 
    cpu: cpuAsignada.id 
  });

  estado.m++;
  estado.tiempo++;
}

// 🔁 loop
function loop() {
  if (corriendo) {
    step();
  }
  render();
  requestAnimationFrame(loop);
}


function render() {
  const svg = document.getElementById("canvas");
  svg.innerHTML = "";

  document.getElementById("tiempo").innerText = estado.m - 1;

  document.getElementById("cpuCount").innerText = estado.cpus.length;

  const unit = 40;
  const offsetX = 120;
  const alturaPorCPU = 80;
  const headerHeight = 30;
  


  const altura = estado.cpus.length * alturaPorCPU + 40;
  const ancho = (estado.m + 1) * unit + offsetX + 50;

  svg.setAttribute("height", altura );
  svg.setAttribute("width", ancho);

  // 🟦 GRID
  for (let t = 0; t <= estado.m; t++) {
    let line = document.createElementNS("http://www.w3.org/2000/svg", "line");

    line.setAttribute("x1", t * unit + offsetX);
    line.setAttribute("y1", headerHeight);
    line.setAttribute("x2", t * unit + offsetX);
    line.setAttribute("y2", altura+headerHeight);
    line.setAttribute("stroke", "#ddd");

    svg.appendChild(line);
  }

  // 🔢 NÚMEROS DE TIEMPO (encabezado)
  for (let t = 0; t <= estado.m; t++) {

    let text = document.createElementNS("http://www.w3.org/2000/svg", "text");

    text.setAttribute("x", t * unit + offsetX + unit / 2 - 5); // centrado
    text.setAttribute("y", 15); // arriba del todo
    text.setAttribute("font-size", "12");
    text.setAttribute("fill", "#333");

    text.textContent = t;

    svg.appendChild(text);
  }

  // 🟨 CPUs
  estado.cpus.forEach((cpu, i) => {

    // nombre
    let text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", 5);
    text.setAttribute("y", i * alturaPorCPU + 25 + headerHeight);
    text.textContent = cpu.id;
    svg.appendChild(text);

    // stats
    let stats = document.createElementNS("http://www.w3.org/2000/svg", "text");
    stats.setAttribute("x", 5);
    stats.setAttribute("y", i * alturaPorCPU + 45 +headerHeight);
    stats.setAttribute("font-size", "12");
    //stats.setAttribute("fill", "steelblue"); // 🔵
    stats.textContent = `q=${cpu.q}`;
    svg.appendChild(stats);

    let stats2 = document.createElementNS("http://www.w3.org/2000/svg", "text");
    stats2.setAttribute("x", 5);
    stats2.setAttribute("y", i * alturaPorCPU + 60+headerHeight);
    stats2.setAttribute("font-size", "12");
    //stats2.setAttribute("fill", "#ff6b6b"); // 🔴
    stats2.textContent = `D=${cpu.D}`;
    svg.appendChild(stats2);
  });

  // 🧱 VARIABLES (v)
  estado.asignaciones.forEach(a => {
    let cpuIndex = estado.cpus.findIndex(c => c.id === a.cpu);
    if (cpuIndex === -1) return;

    let rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");

    rect.setAttribute("x", (a.t - 1) * unit + offsetX);
    rect.setAttribute("y", cpuIndex * alturaPorCPU + 20 + headerHeight);
    rect.setAttribute("width", unit);
    rect.setAttribute("height", 15);
    rect.setAttribute("fill", "steelblue");

    rect.setAttribute("stroke", "rgba(0,0,0,0.3)");
    rect.setAttribute("stroke-width", "1");
    rect.setAttribute("rx", "3");
    rect.setAttribute("ry", "3");

    svg.appendChild(rect);

    let text = document.createElementNS("http://www.w3.org/2000/svg", "text");

    text.setAttribute("x", (a.t - 1) * unit + offsetX + 5);
    text.setAttribute("y", cpuIndex * alturaPorCPU + 32 +headerHeight);
    text.setAttribute("font-size", "12");
    text.setAttribute("fill", "white");

    text.textContent = `+1`;

    svg.appendChild(text); // 👈 ESTA LÍNEA FALTABA
  });

  // 🔴 DISTANCIAS (d)
  // 🔴 DISTANCIAS (histórico con +q)
  (estado.distanciasHist || []).forEach(d => {

    let cpuIndex = estado.cpus.findIndex(c => c.id === d.cpu);
    if (cpuIndex === -1) return;

    if (d.q === 0) return; // opcional (no dibujar +0)

    // 🟥 rectángulo
    let rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");

    rect.setAttribute("x", d.t * unit + offsetX);
    rect.setAttribute("y", cpuIndex * alturaPorCPU + 45 + headerHeight);
    rect.setAttribute("width", unit);
    rect.setAttribute("height", 20);
    rect.setAttribute("fill", "#ff6b6b");

    rect.setAttribute("stroke", "rgba(0,0,0,0.3)");
    rect.setAttribute("stroke-width", "1");
    rect.setAttribute("rx", "3");
    rect.setAttribute("ry", "3");

    svg.appendChild(rect);

    // 🔢 texto "+q"
    let text = document.createElementNS("http://www.w3.org/2000/svg", "text");

    text.setAttribute("x", d.t * unit + offsetX + 5);
    text.setAttribute("y", cpuIndex * alturaPorCPU + 60 + headerHeight);
    text.setAttribute("font-size", "12");
    text.setAttribute("fill", "white");

    text.textContent = `+${d.q}`;

    svg.appendChild(text);
  });

  // 📌 LEYENDA
  let legend = document.createElementNS("http://www.w3.org/2000/svg", "text");

  legend.setAttribute("x", 10);
  legend.setAttribute("y", altura + 20 );
  legend.setAttribute("font-size", "12");
  legend.setAttribute("fill", "steelblue");

  legend.textContent = "q = n° variables";

  svg.appendChild(legend);

  let legend2 = document.createElementNS("http://www.w3.org/2000/svg", "text");

  legend2.setAttribute("x", 10);
  legend2.setAttribute("y", altura + 40 );
  legend2.setAttribute("font-size", "12");
  legend2.setAttribute("fill", "#ff6b6b");

  legend2.textContent = "D = n° distancias";

  svg.appendChild(legend2);
}


loop();