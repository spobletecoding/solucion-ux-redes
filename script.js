/* ============================================================
   NodoUX · script.js
   1. Fondo de red animado (nodos + paquetes)
   2. Consola de despliegue que se "escribe" sola
   3. Contadores de métricas animados
   4. Botón de copiar URL
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    // Año dinámico en el pie
    document.getElementById("anio").textContent = new Date().getFullYear();

    iniciarRedAnimada();
    escribirConsola();
    animarMetricas();
    configurarCopiar();
});

/* ----------------------------------------------------------
   1. FONDO DE RED ANIMADO
   Dibuja nodos flotantes unidos por líneas cuando están cerca.
---------------------------------------------------------- */
function iniciarRedAnimada() {
    const canvas = document.getElementById("red-canvas");
    if (!canvas) return;

    // Respeta a quien prefiere menos movimiento
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d");
    let ancho, alto, nodos;

    const CIAN = "#4dd0e1";
    const CORAL = "#ff7a66";

    function redimensionar() {
        ancho = canvas.width = window.innerWidth;
        alto = canvas.height = window.innerHeight;
        const cantidad = Math.min(70, Math.floor((ancho * alto) / 22000));
        nodos = Array.from({ length: cantidad }, () => ({
            x: Math.random() * ancho,
            y: Math.random() * alto,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 1.8 + 1,
        }));
    }

    function dibujar() {
        ctx.clearRect(0, 0, ancho, alto);

        // Líneas entre nodos cercanos
        for (let i = 0; i < nodos.length; i++) {
            for (let j = i + 1; j < nodos.length; j++) {
                const dx = nodos[i].x - nodos[j].x;
                const dy = nodos[i].y - nodos[j].y;
                const dist = Math.hypot(dx, dy);
                if (dist < 140) {
                    ctx.strokeStyle = `rgba(77, 208, 225, ${1 - dist / 140})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(nodos[i].x, nodos[i].y);
                    ctx.lineTo(nodos[j].x, nodos[j].y);
                    ctx.stroke();
                }
            }
        }

        // Nodos
        nodos.forEach((n, idx) => {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > ancho) n.vx *= -1;
            if (n.y < 0 || n.y > alto) n.vy *= -1;

            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fillStyle = idx % 9 === 0 ? CORAL : CIAN;
            ctx.fill();
        });

        requestAnimationFrame(dibujar);
    }

    redimensionar();
    window.addEventListener("resize", redimensionar);

    if (sinMovimiento) {
        dibujarEstatico(ctx, nodos, ancho, alto, CIAN, CORAL);
    } else {
        dibujar();
    }
}

// Versión estática (sin animación) para accesibilidad
function dibujarEstatico(ctx, nodos, ancho, alto, CIAN, CORAL) {
    ctx.clearRect(0, 0, ancho, alto);
    nodos.forEach((n, idx) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = idx % 9 === 0 ? CORAL : CIAN;
        ctx.fill();
    });
}

/* ----------------------------------------------------------
   2. CONSOLA DE DESPLIEGUE
   Escribe línea por línea como una terminal real.
---------------------------------------------------------- */
function escribirConsola() {
    const destino = document.getElementById("consola-cuerpo");
    if (!destino) return;

    const lineas = [
        "$ git push origin main",
        "<span class='info'>→ Subiendo paquetes al repositorio...</span>",
        "<span class='ok'>✔ index.html, style.css y /img recibidos</span>",
        "",
        "$ github-pages build",
        "<span class='info'>→ Instanciando servidor web...</span>",
        "<span class='ok'>✔ Servidor web activo (rama: main)</span>",
        "<span class='info'>→ Propagando registros DNS...</span>",
        "<span class='ok'>✔ Subdominio asignado y enrutado</span>",
        "",
        "<span class='ok'>● Sitio EN LÍNEA → 200 OK</span>",
    ];

    let i = 0;
    function siguienteLinea() {
        if (i >= lineas.length) {
            destino.innerHTML += "<span class='cursor'>&nbsp;</span>";
            return;
        }
        destino.innerHTML += lineas[i] + "\n";
        i++;
        setTimeout(siguienteLinea, 420);
    }
    siguienteLinea();
}

/* ----------------------------------------------------------
   3. CONTADORES DE MÉTRICAS
   Animan de 0 hasta su valor objetivo al cargar.
---------------------------------------------------------- */
function animarMetricas() {
    document.querySelectorAll(".metrica-num").forEach((el) => {
        const objetivo = parseInt(el.dataset.objetivo, 10);
        let actual = 0;
        const paso = Math.max(1, Math.ceil(objetivo / 60));
        const intervalo = setInterval(() => {
            actual += paso;
            if (actual >= objetivo) {
                actual = objetivo;
                clearInterval(intervalo);
            }
            el.textContent = actual;
        }, 25);
    });
}

/* ----------------------------------------------------------
   4. BOTÓN COPIAR URL
---------------------------------------------------------- */
function configurarCopiar() {
    const boton = document.getElementById("btn-copiar");
    if (!boton) return;

    boton.addEventListener("click", () => {
        const url = document.querySelector(".url-texto").innerText;
        navigator.clipboard?.writeText(url).catch(() => { });
        boton.textContent = "¡Copiado!";
        boton.classList.add("copiado");
        setTimeout(() => {
            boton.textContent = "Copiar";
            boton.classList.remove("copiado");
        }, 1600);
    });
}