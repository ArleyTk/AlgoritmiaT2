const valorVenta = (venta) => venta.cantidad * venta.precio;

// ---------- Versión con ciclos ----------
// (v0.2) Las funciones de la sesión 5 reciben un objeto `contador` opcional:
// se pasa por referencia y suma 1 cada vez que se visita un elemento o se compara.
// Si no se pasa, usan uno propio y se comportan igual que en la v0.1.

// Acumulador. Vacío -> 0. O(n) tiempo, O(1) espacio
function totalVendido(ventas, contador = { operaciones: 0 }) {
    let total = 0;
    for (const v of ventas) {
        contador.operaciones++; // visita
        total += valorVenta(v);
    }
    return total;
}

// Acumulador. Vacío -> 0. O(n) tiempo, O(1) espacio
function unidadesVendidas(ventas, contador = { operaciones: 0 }) {
    let unidades = 0;
    for (const v of ventas) {
        contador.operaciones++; // visita
        unidades += v.cantidad;
    }
    return unidades;
}

// Máximo. Devuelve el registro completo. Vacío -> null
// O(n): 2 operaciones por venta (visita + comparación) = 2n, que se simplifica a O(n)
function ventaMayor(ventas, contador = { operaciones: 0 }) {
    if (ventas.length === 0) return null;
    let mayor = ventas[0];
    for (const v of ventas) {
        contador.operaciones++; // visita
        contador.operaciones++; // comparación
        if (valorVenta(v) > valorVenta(mayor)) mayor = v;
    }
    return mayor;
}

// Acceso directo por índice. Vacío -> null. O(1): no depende de cuántas ventas haya
function primeraVenta(ventas, contador = { operaciones: 0 }) {
    contador.operaciones++; // un solo acceso
    return ventas.length === 0 ? null : ventas[0];
}

// Acumulador + contador (solo cantidad > 0). Sin ventas válidas -> 0
function ticketPromedio(ventas) {
    let total = 0;
    let validas = 0;
    for (const v of ventas) {
        if (v.cantidad > 0) {
            total += valorVenta(v);
            validas++;
        }
    }
    return validas === 0 ? 0 : total / validas;
}

// Acumulador condicionado. Ignora mayúsculas y espacios. Vacío -> 0
function ventasPorCiudad(ventas, ciudad) {
    const buscada = ciudad.trim().toLowerCase();
    let total = 0;
    for (const v of ventas) {
        if (v.ciudad.trim().toLowerCase() === buscada) total += valorVenta(v);
    }
    return total;
}

// ---------- Versión con métodos de arreglo ----------

// Vacío -> 0 (gracias al valor inicial del reduce)
const totalVendidoM = (ventas) =>
    ventas.reduce((acc, v) => acc + valorVenta(v), 0);

const unidadesVendidasM = (ventas) =>
    ventas.map((v) => v.cantidad).reduce((acc, c) => acc + c, 0);

const ventasPorCiudadM = (ventas, ciudad) => {
    const buscada = ciudad.trim().toLowerCase();
    return ventas
        .filter((v) => v.ciudad.trim().toLowerCase() === buscada)
        .map(valorVenta)
        .reduce((acc, valor) => acc + valor, 0);
};

// ---------- Agrupaciones y rankings ----------

// { medellín: 356000, bogotá: 276000, cali: 185000, pereira: 168000 }
// VERSIÓN UNA PASADA (la que usa el motor): un solo reduce, sin arreglos intermedios.
// Tiempo O(n). Espacio O(c): solo el diccionario de salida (c = ciudades distintas)
function totalPorCiudad(ventas) {
    return ventas.reduce((grupos, v) => {
        const clave = v.ciudad.trim().toLowerCase();
        grupos[clave] = (grupos[clave] || 0) + valorVenta(v);
        return grupos;
    }, {});
}

// VERSIÓN CADENA (solo para comparar, MiniReto 7): mismo resultado, más memoria.
// 4 recorridos (O(4n) -> O(n) en tiempo) y 3 arreglos nuevos de tamaño n (O(n) en espacio)
function totalPorCiudadCadena(ventas) {
    return ventas
        .map((v) => ({ ...v, ciudad: v.ciudad.trim().toLowerCase() })) // recorrido 1 -> arreglo 1
        .filter((v) => v.cantidad > 0)                                  // recorrido 2 -> arreglo 2
        .map((v) => ({ ciudad: v.ciudad, valor: valorVenta(v) }))       // recorrido 3 -> arreglo 3
        .reduce((grupos, v) => {                                        // recorrido 4
            grupos[v.ciudad] = (grupos[v.ciudad] || 0) + v.valor;
            return grupos;
        }, {});
}

// { "Origen Huila 500 g": 7, ... }
function unidadesPorProducto(ventas) {
    return ventas.reduce((grupos, v) => {
        const clave = v.producto.trim();
        grupos[clave] = (grupos[clave] || 0) + v.cantidad;
        return grupos;
    }, {});
}

// Los k productos con más dinero generado, de mayor a menor (solo nombres)
// [] -> [] | k = 0 -> [] | k mayor que los productos -> devuelve todos
function topProductosPorValor(ventas, k) {
    const totales = ventas.reduce((grupos, v) => {
        const clave = v.producto.trim();
        grupos[clave] = (grupos[clave] || 0) + valorVenta(v);
        return grupos;
    }, {});

    // Spread: copia explícita para que sort nunca toque un arreglo ajeno
    return [...Object.entries(totales)]
        .sort((a, b) => b[1] - a[1])
        .slice(0, k)
        .map(([producto]) => producto);
}

// ---------- Resumen por día ----------

// Sin ventas -> todo en 0 (nunca NaN ni error)
function ventasDelDia(ventas, fecha) {
    const delDia = ventas.filter((v) => v.fecha === fecha);
    return {
        fecha,
        ventasValidas: delDia.filter((v) => v.cantidad > 0).length,
        total: totalVendido(delDia),
        unidades: unidadesVendidas(delDia),
        ticketPromedio: ticketPromedio(delDia), // devuelve 0 si no hay válidas
    };
}

// ---------- Reporte lento (MiniReto 7) ----------

// Clientes que compran más de una vez. Es CORRECTA pero CUADRÁTICA:
// cada venta se compara con todas las que le siguen -> n(n-1)/2 comparaciones = O(n²).
// Espacio O(r), r = clientes recurrentes. Vacío -> []
function clientesRecurrentes(ventas, contador = { operaciones: 0 }) {
    const recurrentes = [];
    for (let i = 0; i < ventas.length; i++) {
        for (let j = i + 1; j < ventas.length; j++) {
            contador.operaciones++; // una comparación de clientes
            if (
                ventas[i].cliente === ventas[j].cliente &&
                !recurrentes.includes(ventas[i].cliente) // costo escondido: solo corre si coinciden (&& corta antes)
            ) {
                recurrentes.push(ventas[i].cliente);
            }
        }
    }
    return recurrentes;
}

module.exports = {
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    primeraVenta,
    ticketPromedio,
    ventasPorCiudad,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    totalPorCiudadCadena,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia,
    clientesRecurrentes,
};

// ---------- Pruebas (solo al ejecutar este archivo directamente) ----------

if (require.main === module) {
    const ventas = require("./datos"); // dentro del bloque: sin variables globales

    const casos = { "completo": ventas, "un elemento": [ventas[0]], "vacío": [] };
    for (const [nombre, datos] of Object.entries(casos)) {
        console.log(`\n--- ${nombre} ---`);
        console.log("totalVendido:    ", totalVendido(datos));
        console.log("unidadesVendidas:", unidadesVendidas(datos));
        console.log("ventaMayor:      ", ventaMayor(datos));
        console.log("primeraVenta:    ", primeraVenta(datos));
        console.log("ticketPromedio:  ", ticketPromedio(datos));
        console.log("ventasPorCiudad: ", ventasPorCiudad(datos, "Medellín"));
        console.log("clientesRecurrentes:", clientesRecurrentes(datos));
    }

    console.log("\n--- Agrupaciones y ranking ---");
    console.log(totalPorCiudad(ventas));
    console.log(totalPorCiudadCadena(ventas));
    console.log(unidadesPorProducto(ventas));
    console.log(topProductosPorValor(ventas, 3));
    console.log("primer id:", ventas[0].id); // debe seguir siendo 1
}