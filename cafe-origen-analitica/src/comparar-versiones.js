// MiniReto 12 · Tiempo TOTAL del reporte completo: v0.1 (línea base) vs. v1.0
// Se ejecuta cada reporte como un proceso aparte (como lo haría la gerente) y se mide el tiempo de pared:
// incluye arrancar Node, generar las ventas, calcular todo e imprimir.
const { spawnSync } = require("child_process");
const path = require("path");

const TAMANOS = [10000, 100000];
const REPETICIONES_V10 = 5;

function correr(script, n) {
    const inicio = performance.now();
    const r = spawnSync("node", [path.join(__dirname, script), String(n)], { encoding: "utf8", maxBuffer: 1 << 26 });
    const ms = performance.now() - inicio;
    if (r.status !== 0) throw new Error(`${script} falló: ${r.stderr}`);
    const match = r.stdout.match(/Clientes recurrentes\s+(\d+)/);
    return { ms, recurrentes: match ? Number(match[1]) : null };
}

const mediana = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const filas = [];
for (const n of TAMANOS) {
    const v01 = correr("reporte-v01.js", n); // una sola ejecución: con 100.000 tarda ~35 s
    const v10 = Array.from({ length: REPETICIONES_V10 }, () => correr("reporte.js", n));
    const msV10 = mediana(v10.map((x) => x.ms));
    filas.push({
        n,
        "v0.1 (ms)": Math.round(v01.ms),
        "v1.0 (ms)": Math.round(msV10),
        "mejora (veces más rápido)": Number((v01.ms / msV10).toFixed(0)),
        "recurrentes v0.1 / v1.0": `${v01.recurrentes} / ${v10[0].recurrentes}`,
    });
}
console.log(`Tiempo total del reporte completo (v1.0: mediana de ${REPETICIONES_V10} ejecuciones; v0.1: 1 ejecución)`);
console.table(filas);
