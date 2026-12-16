// MiniReto 10 · Combo de regalo: dos productos DISTINTOS cuyo precio suma exactamente `valor`

// FUERZA BRUTA: prueba todos los pares (i < j). O(n²) en tiempo, O(1) en espacio.
// Sin combinación -> null
function comboRegaloBruta(catalogo, valor) {
    for (let i = 0; i < catalogo.length; i++) {
        for (let j = i + 1; j < catalogo.length; j++) {
            if (catalogo[i].precio + catalogo[j].precio === valor) {
                return [catalogo[i], catalogo[j]];
            }
        }
    }
    return null;
}

// OPTIMIZADA (complemento con Map): un solo recorrido del catálogo. O(n) en tiempo, O(n) en espacio.
// Para cada producto pregunta si ya apareció su complemento (valor - precio).
// IMPORTANTE: primero se pregunta y DESPUÉS se guarda; si se guardara antes, un producto
// se encontraría a sí mismo (Huila de 42.000 es el complemento de sí mismo para 84.000).
// `traza` (opcional): arreglo donde se anota cada paso, para documentarlo en la bitácora.
function comboRegalo(catalogo, valor, traza = null) {
    const vistos = new Map(); // precio -> producto
    for (const producto of catalogo) {
        const complemento = valor - producto.precio;
        const encontrado = vistos.has(complemento);
        if (traza) {
            traza.push({
                producto: producto.nombre,
                precio: producto.precio,
                complemento,
                "¿ya visto?": encontrado ? "Sí (" + vistos.get(complemento).nombre + ")" : "No",
                "vistos antes": [...vistos.keys()].join(", ") || "(vacío)",
            });
        }
        if (encontrado) return [vistos.get(complemento), producto];
        vistos.set(producto.precio, producto);
    }
    return null;
}

module.exports = { comboRegaloBruta, comboRegalo };
