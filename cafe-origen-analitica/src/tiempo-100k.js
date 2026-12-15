// MiniReto 7 · Ejecutar SOLO si tu proyección da menos de 2 minutos (aquí daba ~30 s)
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

const ventas = generarVentas(100000);
console.time("clientesRecurrentes n=100000");
clientesRecurrentes(ventas);
console.timeEnd("clientesRecurrentes n=100000");