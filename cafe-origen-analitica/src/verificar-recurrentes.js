// MiniReto 9 · Las tres versiones deben devolver los mismos clientes (comparando ORDENADOS)
const ventasDia1 = require("./datos");
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");
const { clientesRecurrentesSet, clientesRecurrentesMap } = require("./recurrentes");

const ordenar = (arr) => [...arr].sort();
const igual = (a, b) => JSON.stringify(ordenar(a)) === JSON.stringify(ordenar(b));

const conjuntos = {
    "Día 1 (12 ventas)": ventasDia1,
    "5.000 ventas generadas": generarVentas(5000),
    "un elemento": [ventasDia1[0]],
    "vacío": [],
};

for (const [nombre, ventas] of Object.entries(conjuntos)) {
    const original = clientesRecurrentes(ventas);
    const conSet = clientesRecurrentesSet(ventas);
    const conMap = clientesRecurrentesMap(ventas);
    console.log(`\n--- ${nombre} ---`);
    console.log("Original:", original.length, "clientes", ventas.length <= 12 ? original : "");
    console.log("Set:     ", conSet.length, "clientes", ventas.length <= 12 ? conSet : "");
    console.log("Map:     ", conMap.length, "clientes", ventas.length <= 12 ? conMap : "");
    console.log("Original vs Set (ordenados):", igual(original, conSet) ? "OK" : "DIFERENTE");
    console.log("Original vs Map (ordenados):", igual(original, conMap) ? "OK" : "DIFERENTE");
    console.log("Orden idéntico sin ordenar?  ", JSON.stringify(original) === JSON.stringify(conSet) ? "sí" : "no (por eso se comparan ordenados)");
}
