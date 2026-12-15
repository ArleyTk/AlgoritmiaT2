// MiniReto 7 · Cadena vs. una pasada: mismo resultado, distinta memoria
const ventas = require("./datos");
const { totalPorCiudad, totalPorCiudadCadena, clientesRecurrentes } = require("./analitica");

const unaPasada = JSON.stringify(totalPorCiudad(ventas));
const cadena = JSON.stringify(totalPorCiudadCadena(ventas));
console.log("totalPorCiudad (una pasada):", totalPorCiudad(ventas));
console.log("totalPorCiudadCadena:       ", totalPorCiudadCadena(ventas));
console.log("¿Mismo resultado?", unaPasada === cadena ? "OK" : "DIFERENTE");
console.log("Ciudades:", Object.keys(totalPorCiudad(ventas)).length);

// Análisis (no medición: el heap de Node es ruidoso por el recolector de basura)
console.log("\nuna pasada: 1 recorrido, 0 arreglos nuevos -> espacio O(c) (solo el diccionario de salida)");
console.log("cadena:     4 recorridos, 3 arreglos nuevos -> espacio O(n)");

// Comprobación de correctitud de clientesRecurrentes con las ventas del día 1
console.log("\nclientesRecurrentes(muestra):", clientesRecurrentes(ventas)); // [ 'C01', 'C02', 'C03' ]