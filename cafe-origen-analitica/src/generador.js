// MiniReto 5 · Generador de ventas aleatorias con la misma forma que las ventas reales
const CLIENTES = Array.from({ length: 50 }, (_, i) => `C${String(i + 1).padStart(2, "0")}`);

const PRODUCTOS = [
    { nombre: "Origen Huila 500 g", precio: 42000 },
    { nombre: "Origen Nariño 250 g", precio: 26000 },
    { nombre: "Origen Sierra 500 g", precio: 45000 },
    { nombre: "Prensa francesa", precio: 95000 },
    { nombre: "Molino manual", precio: 120000 },
];

const CIUDADES = ["Medellín", "Bogotá", "Cali", "Pereira"];

const escoger = (lista) => lista[Math.floor(Math.random() * lista.length)];

function fechaAleatoria() {
    const dia = Math.floor(Math.random() * 30) + 1; // 1 a 30
    return `2026-09-${String(dia).padStart(2, "0")}`;
}

// Devuelve exactamente n ventas. Con n = 0 devuelve [] (un arreglo vacío es un resultado válido).
function generarVentas(n) {
    const ventas = [];
    for (let i = 1; i <= n; i++) {
        const producto = escoger(PRODUCTOS);
        ventas.push({
            id: i,
            fecha: fechaAleatoria(),
            cliente: escoger(CLIENTES),
            producto: producto.nombre,
            ciudad: escoger(CIUDADES),
            cantidad: Math.floor(Math.random() * 5) + 1, // 1 a 5
            precio: producto.precio,
        });
    }
    return ventas;
}

module.exports = { generarVentas };