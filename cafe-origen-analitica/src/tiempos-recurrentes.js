// MiniReto 9 · Tabla de tiempos: original (O(n²)) vs. Set vs. Map (O(n))
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");
const { clientesRecurrentesSet, clientesRecurrentesMap } = require("./recurrentes");

const TAMANOS = [1000, 10000, 100000, 1000000];
const MAX_ORIGINAL = 100000; // la original con 1.000.000 tardaría ~1 hora: no se ejecuta

function medir(fn, ventas, repeticiones) {
    const tiempos = [];
    for (let i = 0; i < repeticiones; i++) {
        const inicio = performance.now();
        fn(ventas);
        tiempos.push(performance.now() - inicio);
    }
    return tiempos.sort((a, b) => a - b)[Math.floor(tiempos.length / 2)]; // mediana
}

const filas = [];
let anteriorSet = null;
for (const n of TAMANOS) {
    const ventas = generarVentas(n);
    const original = n <= MAX_ORIGINAL ? medir(clientesRecurrentes, ventas, 1) : null;
    const set = medir(clientesRecurrentesSet, ventas, 7);
    const map = medir(clientesRecurrentesMap, ventas, 7);
    filas.push({
        n,
        "original (ms)": original === null ? "no se ejecuta" : Number(original.toFixed(2)),
        "Set (ms)": Number(set.toFixed(2)),
        "Map (ms)": Number(map.toFixed(2)),
        "Set: factor vs. anterior": anteriorSet ? Number((set / anteriorSet).toFixed(1)) : "-",
    });
    anteriorSet = set;
}
console.log("Tiempo de clientes recurrentes (mediana de 7 ejecuciones para Set y Map; 1 ejecución para la original)");
console.table(filas);
console.log("Si n se multiplica por 10: original ~ x100 (cuadrática); Set y Map ~ x10 (lineal).");
