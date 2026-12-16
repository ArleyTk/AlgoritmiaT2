// MiniReto 11 · Ventana deslizante y dos punteros: pruebas, trazas y comparación de tiempos
const ventasDiarias = require("./ventas-diarias");
const catalogo = require("./catalogo");
const { mejorSemanaBruta, mejorSemana, parMasCercano } = require("./ventanas");

console.log("=== Mejor semana de septiembre (miles de pesos) ===");
console.log("Fuerza bruta:       ", mejorSemanaBruta(ventasDiarias, 7));
console.log("Ventana deslizante: ", mejorSemana(ventasDiarias, 7));

console.log("\n=== Las tres primeras posiciones de la ventana ===");
let suma = ventasDiarias.slice(0, 7).reduce((a, b) => a + b, 0);
console.log(`Ventana 1 (días 1-7): ${suma}`);
suma = suma + ventasDiarias[7] - ventasDiarias[0];
console.log(`Ventana 2 (días 2-8): ${suma}  (entra ${ventasDiarias[7]}, sale ${ventasDiarias[0]})`);
suma = suma + ventasDiarias[8] - ventasDiarias[1];
console.log(`Ventana 3 (días 3-9): ${suma}  (entra ${ventasDiarias[8]}, sale ${ventasDiarias[1]})`);

console.log("\n=== Casos borde de la ventana ===");
console.log("k mayor que los días:", mejorSemana([1, 2, 3], 7), mejorSemanaBruta([1, 2, 3], 7));
console.log("k = 0:", mejorSemana([1, 2, 3], 0), "| arreglo vacío:", mejorSemana([], 3), "| k = n:", mejorSemana([5, 1, 2], 3));

console.log("\n=== 100.000 días generados al azar: ambas versiones deben coincidir ===");
const dias = Array.from({ length: 100000 }, () => Math.floor(Math.random() * 700) + 100);
const filas = [];
for (const k of [7, 1000]) {
    let t = performance.now();
    const bruta = mejorSemanaBruta(dias, k);
    const msBruta = performance.now() - t;
    t = performance.now();
    const desliza = mejorSemana(dias, k);
    const msDesliza = performance.now() - t;
    filas.push({
        k,
        "bruta (ms)": Number(msBruta.toFixed(2)),
        "ventana (ms)": Number(msDesliza.toFixed(2)),
        "mismo resultado": JSON.stringify(bruta) === JSON.stringify(desliza) ? "OK" : "DIFERENTE",
    });
}
console.table(filas);

console.log("\n=== parMasCercano (dos punteros) ===");
for (const presupuesto of [100000, 140000, 40000]) {
    const r = parMasCercano(catalogo, presupuesto);
    console.log(`${presupuesto}:`, r ? `${r.productos.map((p) => p.nombre).join(" + ")} = ${r.suma}` : null);
}
console.log("\nTraza de los punteros para 100.000 (precios ordenados: 18, 26, 35, 42, 45, 79, 95, 120 mil)");
const traza = [];
parMasCercano(catalogo, 100000, traza);
console.table(traza);
console.log("Catálogo original intacto:", catalogo.map((p) => p.precio / 1000).join(", "));
