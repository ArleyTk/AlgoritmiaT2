// MiniReto 7 · Tiempo real de clientesRecurrentes duplicando n
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

const tamanos = [1000, 2000, 4000, 8000, 16000];
const resultados = [];
let anterior = null;

for (const n of tamanos) {
    const ventas = generarVentas(n);
    const contador = { operaciones: 0 };
    console.time(`clientesRecurrentes n=${n}`);
    const inicio = performance.now();
    clientesRecurrentes(ventas, contador);
    const ms = performance.now() - inicio;
    console.timeEnd(`clientesRecurrentes n=${n}`);
    resultados.push({
        n,
        "tiempo (ms)": Number(ms.toFixed(2)),
        "comparaciones": contador.operaciones,
        "n(n-1)/2": (n * (n - 1)) / 2,
        "factor tiempo": anterior ? Number((ms / anterior).toFixed(2)) : "-",
    });
    anterior = ms;
}
console.table(resultados);

// Proyección por proporción: tiempo_nuevo = tiempo_base × (n_nuevo / n_base)²
const base = resultados[resultados.length - 1];
for (const nuevo of [100000, 1000000]) {
    const factor = (nuevo / base.n) ** 2;
    const seg = (base["tiempo (ms)"] * factor) / 1000;
    console.log(
        `n = ${nuevo.toLocaleString("es-CO")}: factor x${Math.round(factor)} -> ~${seg.toFixed(1)} s (~${(seg / 60).toFixed(1)} min, ~${(seg / 3600).toFixed(2)} h)`
    );
}