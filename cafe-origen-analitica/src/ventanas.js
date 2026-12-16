// MiniReto 11 · Ventana deslizante y dos punteros

// FUERZA BRUTA: suma cada bloque de k días desde cero. O(n·k) en tiempo, O(1) en espacio.
// Devuelve { total, diaInicio, diaFin } (días contados desde 1) o null si k es inválido o k > días
function mejorSemanaBruta(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) return null;
    let mejor = null;
    for (let inicio = 0; inicio + k <= dias.length; inicio++) {
        let suma = 0;
        for (let i = inicio; i < inicio + k; i++) suma += dias[i];
        if (mejor === null || suma > mejor.total) {
            mejor = { total: suma, diaInicio: inicio + 1, diaFin: inicio + k };
        }
    }
    return mejor;
}

// VENTANA DESLIZANTE de tamaño fijo: primera ventana + (entra uno, sale otro). O(n) en tiempo, O(1) en espacio.
// Empate: gana la primera ventana encontrada (comparación estricta).
function mejorSemana(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) return null;
    let suma = 0;
    for (let i = 0; i < k; i++) suma += dias[i]; // primera ventana
    let mejor = { total: suma, diaInicio: 1, diaFin: k };
    for (let i = k; i < dias.length; i++) {
        suma = suma + dias[i] - dias[i - k]; // entra dias[i], sale dias[i - k]
        if (suma > mejor.total) {
            mejor = { total: suma, diaInicio: i - k + 2, diaFin: i + 1 };
        }
    }
    return mejor;
}

// DOS PUNTEROS sobre los precios ordenados: los dos productos cuya suma sea la mayor posible SIN superar el presupuesto.
// Ordenar cuesta O(n log n); el recorrido con dos punteros es O(n) -> O(n log n) en total. Espacio O(n) por la copia ordenada.
// `traza` (opcional): arreglo donde se anota cada paso, para documentarlo en la bitácora.
// Sin solución (menos de 2 productos o ningún par cabe) -> null
function parMasCercano(productos, presupuesto, traza = null) {
    const ordenados = [...productos].sort((a, b) => a.precio - b.precio); // copia: no toca el original
    let izq = 0;
    let der = ordenados.length - 1;
    let mejor = null;
    while (izq < der) {
        const suma = ordenados[izq].precio + ordenados[der].precio;
        const paso = { izq, der, suma, accion: "" }; // posiciones ANTES de mover el puntero
        if (suma > presupuesto) {
            paso.accion = "se pasa -> der--";
            der--;
        } else {
            paso.accion = "cabe -> izq++";
            if (mejor === null || suma > mejor.suma) {
                mejor = { productos: [ordenados[izq], ordenados[der]], suma };
                paso.accion = "cabe y mejora -> izq++";
            }
            izq++;
        }
        if (traza) traza.push(paso);
    }
    return mejor;
}

// Auxiliar para el reporte: totales por día (en pesos), SIN huecos entre la primera y la última fecha.
// O(n + d) en tiempo, O(d) en espacio (d = días distintos). Vacío -> { fechaInicio: null, totales: [] }
function totalesDiarios(ventas) {
    const porFecha = new Map();
    for (const v of ventas) {
        porFecha.set(v.fecha, (porFecha.get(v.fecha) || 0) + v.cantidad * v.precio);
    }
    if (porFecha.size === 0) return { fechaInicio: null, totales: [] };

    const fechas = [...porFecha.keys()].sort(); // AAAA-MM-DD se ordena bien como texto
    const inicio = new Date(fechas[0] + "T00:00:00Z");
    const fin = new Date(fechas[fechas.length - 1] + "T00:00:00Z");
    const totales = [];
    for (let d = new Date(inicio); d <= fin; d.setUTCDate(d.getUTCDate() + 1)) {
        totales.push(porFecha.get(d.toISOString().slice(0, 10)) || 0);
    }
    return { fechaInicio: fechas[0], totales };
}

// Suma n días a una fecha AAAA-MM-DD
function sumarDias(fecha, n) {
    const d = new Date(fecha + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}

module.exports = { mejorSemanaBruta, mejorSemana, parMasCercano, totalesDiarios, sumarDias };
