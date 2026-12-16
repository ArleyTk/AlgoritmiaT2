// MiniReto 9 · Clientes recurrentes en tiempo lineal (Set y Map)
// La versión original O(n²) sigue en analitica.js (clientesRecurrentes) como línea base.

// Versión con Set. Un solo recorrido: O(n) en tiempo, O(n) en espacio (un cliente por elemento del Set).
// Pregunta "¿ya lo vi?" en O(1) en lugar de recorrer todas las ventas restantes.
// Vacío -> []
function clientesRecurrentesSet(ventas) {
    const vistos = new Set();       // clientes que ya aparecieron
    const recurrentes = new Set();  // clientes que aparecieron más de una vez (sin repetir)
    for (const v of ventas) {
        if (vistos.has(v.cliente)) recurrentes.add(v.cliente);
        else vistos.add(v.cliente);
    }
    return [...recurrentes];
}

// Map cliente -> cantidad de compras. Un recorrido: O(n) en tiempo, O(k) en espacio (k = clientes distintos)
function comprasPorCliente(ventas) {
    const compras = new Map();
    for (const v of ventas) {
        compras.set(v.cliente, (compras.get(v.cliente) || 0) + 1);
    }
    return compras;
}

// Versión con Map: los recurrentes son los que tienen más de una compra.
// Dos pasos: contar (O(n)) y filtrar el Map (O(k)) -> O(n) en total
function clientesRecurrentesMap(ventas) {
    const recurrentes = [];
    for (const [cliente, compras] of comprasPorCliente(ventas)) {
        if (compras > 1) recurrentes.push(cliente);
    }
    return recurrentes;
}

module.exports = { clientesRecurrentesSet, comprasPorCliente, clientesRecurrentesMap };
