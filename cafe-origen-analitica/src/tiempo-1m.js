// MiniReto 8 · Tiempo de las funciones con 1.000.000 de ventas (sección Proyección del informe)
const { generarVentas } = require("./generador");
const A = require("./analitica");

const ventas = generarVentas(1000000);
const pruebas = {
    totalVendido: () => A.totalVendido(ventas),
    unidadesVendidas: () => A.unidadesVendidas(ventas),
    ventaMayor: () => A.ventaMayor(ventas),
    primeraVenta: () => A.primeraVenta(ventas),
    ticketPromedio: () => A.ticketPromedio(ventas),
    ventasPorCiudad: () => A.ventasPorCiudad(ventas, "Medellín"),
    totalVendidoM: () => A.totalVendidoM(ventas),
    unidadesVendidasM: () => A.unidadesVendidasM(ventas),
    ventasPorCiudadM: () => A.ventasPorCiudadM(ventas, "Medellín"),
    totalPorCiudad: () => A.totalPorCiudad(ventas),
    totalPorCiudadCadena: () => A.totalPorCiudadCadena(ventas),
    unidadesPorProducto: () => A.unidadesPorProducto(ventas),
    topProductosPorValor: () => A.topProductosPorValor(ventas, 3),
};

const filas = {};
for (const [nombre, fn] of Object.entries(pruebas)) {
    const inicio = performance.now();
    fn();
    filas[nombre] = { "ms (n = 1.000.000)": Number((performance.now() - inicio).toFixed(2)) };
}
console.table(filas);