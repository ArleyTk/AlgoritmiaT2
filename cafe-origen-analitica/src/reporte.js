const inicioReporte = performance.now();
const datosDia1 = require("./datos");
const { generarVentas } = require("./generador");

// ---------- Datos: node src/reporte.js [n] ----------
// Sin argumento usa las 12 ventas reales del Día 1; con un número n genera n ventas aleatorias.
const argumento = process.argv[2];
let ventas = datosDia1;
let origenDatos = `${datosDia1.length} ventas reales del Día 1`;
if (argumento !== undefined) {
    const n = Number(argumento);
    if (!Number.isInteger(n) || n < 0) {
        console.log("Uso: node src/reporte.js [n]   (n = cantidad de ventas a generar; sin n usa los datos del Día 1)");
        process.exit(1);
    }
    ventas = generarVentas(n);
    origenDatos = `${n.toLocaleString("es-CO")} ventas generadas`;
}
const {
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    ticketPromedio,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
} = require("./analitica");
const { clientesRecurrentesSet } = require("./recurrentes");
const { comboRegalo } = require("./combos");
const { productoEstrellaPorCiudad, primerClienteUnico } = require("./frecuencias");
const { mejorSemana, totalesDiarios, sumarDias } = require("./ventanas");
const catalogo = require("./catalogo");

// ---------- Formato ----------
const ANCHO = 46;
const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-CO");
const capitalizar = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fila = (etiqueta, valor) => etiqueta.padEnd(ANCHO - 16) + String(valor).padStart(16);

function titulo(texto) {
    console.log("\n" + "=".repeat(ANCHO));
    console.log(texto.toUpperCase());
    console.log("=".repeat(ANCHO));
}

// ---------- Secciones ----------
function resumenGeneral(datos) {
    titulo("1. Resumen general");
    const mayor = ventaMayor(datos);
    console.log(fila("Total vendido", pesos(totalVendido(datos))));
    console.log(fila("Unidades vendidas", unidadesVendidas(datos).toLocaleString("es-CO")));
    console.log(fila("Ticket promedio", pesos(ticketPromedio(datos))));
    console.log(fila(
        "Venta mayor",
        mayor ? `#${mayor.id} · ${pesos(mayor.cantidad * mayor.precio)}` : "Sin ventas"
    ));
}

function seccionCiudades(datos) {
    titulo("2. Ventas por ciudad");
    const filas = Object.entries(totalPorCiudad(datos)).sort((a, b) => b[1] - a[1]);
    for (const [ciudad, total] of filas) console.log(fila(capitalizar(ciudad), pesos(total)));
}

function seccionProductos(datos) {
    titulo("3. Unidades por producto");
    console.table(
        Object.entries(unidadesPorProducto(datos))
            .sort((a, b) => b[1] - a[1])
            .map(([producto, unidades]) => ({ Producto: producto, Unidades: unidades }))
    );
}

function seccionTop(datos, k) {
    titulo(`4. Top ${k} productos por valor`);
    topProductosPorValor(datos, k).forEach((p, i) => console.log(`${i + 1}. ${p}`));
}

function resumenDia(datos, fecha) {
    const d = ventasDelDia(datos, fecha);
    console.log(`\nDía ${fecha}`);
    if (d.ventasValidas === 0) console.log("  (sin ventas registradas)");
    console.log(fila("  Ventas válidas", d.ventasValidas));
    console.log(fila("  Total", pesos(d.total)));
    console.log(fila("  Unidades", d.unidades));
    console.log(fila("  Ticket promedio", pesos(d.ticketPromedio)));
}

// ---------- Secciones nuevas (v1.0) ----------
const VALOR_TARJETA = 87000; // tarjeta de regalo de la campaña de fin de año

function seccionRecurrentes(datos) {
    titulo("5. Clientes recurrentes");
    const recurrentes = clientesRecurrentesSet(datos).sort(); // versión O(n) con Set
    console.log(fila("Clientes recurrentes", recurrentes.length));
    if (recurrentes.length > 0) {
        const muestra = recurrentes.slice(0, 10).join(", ");
        console.log(recurrentes.length > 10 ? `Primeros 10: ${muestra}` : muestra);
    }
}

function seccionEstrella(datos) {
    titulo("6. Producto estrella por ciudad");
    const estrellas = Object.entries(productoEstrellaPorCiudad(datos));
    if (estrellas.length === 0) console.log("(sin ventas)");
    for (const [ciudad, producto] of estrellas) console.log(`${capitalizar(ciudad).padEnd(12)}${producto}`);
}

function seccionCombo() {
    titulo("7. Combo de regalo sugerido");
    const combo = comboRegalo(catalogo, VALOR_TARJETA);
    console.log(`Tarjeta de ${pesos(VALOR_TARJETA)}:`);
    console.log(combo ? `  ${combo[0].nombre} + ${combo[1].nombre}` : "  No hay dos productos distintos que sumen ese valor");
}

function seccionCupon(datos) {
    titulo("8. Cliente para el cupón de regreso");
    const cliente = primerClienteUnico(datos);
    console.log(cliente ? `Primer cliente con una sola compra: ${cliente}` : "Ningún cliente compró una sola vez");
}

function seccionMejorSemana(datos) {
    titulo("9. Mejor semana de ventas");
    const { fechaInicio, totales } = totalesDiarios(datos);
    const mejor = mejorSemana(totales, 7);
    if (!mejor) {
        console.log(`Datos insuficientes: se necesitan al menos 7 días y hay ${totales.length}`);
        return;
    }
    const desde = sumarDias(fechaInicio, mejor.diaInicio - 1);
    const hasta = sumarDias(fechaInicio, mejor.diaFin - 1);
    console.log(fila(`Del ${desde} al ${hasta}`, pesos(mejor.total)));
}

// ---------- Reporte ----------
console.log("CAFÉ ORIGEN · REPORTE DE VENTAS v1.0");
console.log(`Datos: ${origenDatos}`);
resumenGeneral(ventas);
seccionCiudades(ventas);
seccionProductos(ventas);
seccionTop(ventas, 3);

titulo("Resumen por día");
resumenDia(ventas, "2026-09-05");  // día con ventas
resumenDia(ventas, "2026-09-10");  // día sin ventas

seccionRecurrentes(ventas);
seccionEstrella(ventas);
seccionCombo();
seccionCupon(ventas);
seccionMejorSemana(ventas);

console.log(`\nReporte generado en ${Math.round(performance.now() - inicioReporte).toLocaleString("es-CO")} ms`);
