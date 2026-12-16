// MiniReto 10 · Pruebas de combos de regalo y de frecuencias
const catalogo = require("./catalogo");
const ventas = require("./datos");
const { comboRegaloBruta, comboRegalo } = require("./combos");
const { productoEstrellaPorCiudad, primerClienteUnico } = require("./frecuencias");

const nombres = (combo) => (combo ? combo.map((p) => p.nombre).join(" + ") : null);

console.log("=== comboRegalo: fuerza bruta vs. Map ===");
for (const valor of [87000, 61000, 84000, 1000]) {
    const bruta = comboRegaloBruta(catalogo, valor);
    const optima = comboRegalo(catalogo, valor);
    const igual = nombres(bruta) === nombres(optima);
    console.log(`${valor}: bruta = ${nombres(bruta)} | Map = ${nombres(optima)} | ${igual ? "OK" : "DIFERENTE"}`);
}
console.log("Catálogo vacío:", comboRegalo([], 87000), "| un producto:", comboRegalo([catalogo[0]], 52000));

console.log("\n=== Traza de comboRegalo (Map) para 87.000 ===");
const traza = [];
comboRegalo(catalogo, 87000, traza);
console.table(traza);

console.log("\n=== productoEstrellaPorCiudad (datos del Día 1) ===");
console.log(productoEstrellaPorCiudad(ventas));
console.log("Vacío:", productoEstrellaPorCiudad([]));

console.log("\n=== primerClienteUnico (datos del Día 1) ===");
console.log(primerClienteUnico(ventas), "(esperado: C04)");
console.log("Vacío:", primerClienteUnico([]), "| todos repetidos:", primerClienteUnico([ventas[0], ventas[3]]));
