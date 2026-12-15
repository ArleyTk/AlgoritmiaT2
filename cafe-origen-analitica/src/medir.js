// MiniReto 6 · Medidor de operaciones (cuenta operaciones, NO segundos)
const { generarVentas } = require("./generador");
const { totalVendido, unidadesVendidas, ventaMayor, primeraVenta } = require("./analitica");

const funciones = { totalVendido, unidadesVendidas, ventaMayor, primeraVenta };
const tamanos = [10, 100, 1000, 10000];

const filas = {};
for (const [nombre, fn] of Object.entries(funciones)) {
    filas[nombre] = {};
    for (const n of tamanos) {
        const ventas = generarVentas(n);
        const contador = { operaciones: 0 }; // se pasa por referencia
        fn(ventas, contador);
        filas[nombre][`n = ${n}`] = contador.operaciones;
    }
}

console.log("Operaciones por función y tamaño de entrada");
console.table(filas);