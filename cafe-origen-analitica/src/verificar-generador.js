// Verificación del MiniReto 5
const { generarVentas } = require("./generador");

const PROPIEDADES = ["id", "fecha", "cliente", "producto", "ciudad", "cantidad", "precio"];

for (const n of [0, 12, 1000]) {
    const datos = generarVentas(n);
    const cantidadOk = datos.length === n;
    const formaOk = datos.every(
        (v) =>
            PROPIEDADES.every((p) => p in v) &&
            Object.keys(v).length === 7 &&
            v.cantidad >= 1 &&
            v.cantidad <= 5
    );
    console.log(
        `generarVentas(${n}): ${datos.length} registros | cantidad ${cantidadOk ? "OK" : "FALLA"} | forma ${formaOk ? "OK" : "FALLA"}`
    );
}
console.log("Ejemplo:", generarVentas(1)[0]);