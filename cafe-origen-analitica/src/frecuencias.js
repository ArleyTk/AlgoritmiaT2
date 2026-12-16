// MiniReto 10 · Conteo de frecuencias con Map

// Producto estrella de cada ciudad = el que más veces aparece en sus ventas.
// Reglas (documentadas en la bitácora):
//  - Ciudad normalizada con trim() + toLowerCase() (igual que totalPorCiudad).
//  - Las ventas con cantidad 0 no cuentan (no son compras válidas).
//  - EMPATE: gana el producto que apareció primero (el Map conserva el orden de inserción
//    y solo se reemplaza al mejor cuando otro lo supera ESTRICTAMENTE).
// O(n) en tiempo; O(c·p) en espacio (un Map por ciudad con un contador por producto). Vacío -> {}
function productoEstrellaPorCiudad(ventas) {
    const porCiudad = new Map(); // ciudad -> Map(producto -> veces)
    for (const v of ventas) {
        if (v.cantidad <= 0) continue;
        const ciudad = v.ciudad.trim().toLowerCase();
        const producto = v.producto.trim();
        if (!porCiudad.has(ciudad)) porCiudad.set(ciudad, new Map());
        const conteo = porCiudad.get(ciudad);
        conteo.set(producto, (conteo.get(producto) || 0) + 1);
    }

    const estrellas = {};
    for (const [ciudad, conteo] of porCiudad) {
        let mejor = null;
        let veces = 0;
        for (const [producto, n] of conteo) {
            if (n > veces) { // estricto: en empate se conserva el primero
                mejor = producto;
                veces = n;
            }
        }
        estrellas[ciudad] = mejor;
    }
    return estrellas;
}

// Primer cliente (en orden de las ventas) que compró UNA sola vez en todo el historial.
// Dos recorridos: (1) contar compras válidas por cliente, (2) buscar el primero con conteo 1.
// O(n) en tiempo, O(k) en espacio. Sin cliente único -> null. Vacío -> null
function primerClienteUnico(ventas) {
    const compras = new Map();
    for (const v of ventas) {
        if (v.cantidad <= 0) continue; // una venta con cantidad 0 no es una compra
        compras.set(v.cliente, (compras.get(v.cliente) || 0) + 1);
    }
    for (const v of ventas) {
        if (compras.get(v.cliente) === 1) return v.cliente;
    }
    return null;
}

module.exports = { productoEstrellaPorCiudad, primerClienteUnico };
