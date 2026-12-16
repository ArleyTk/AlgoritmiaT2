# Bitácora · Café Origen analítica v1.0

## 1. Archivos del proyecto

| Archivo | Función |
|---|---|
| `ReporteCafeOrigen.psc` | Reporte en PSeInt: indicadores, totales por ciudad, ranking de productos y casos borde |
| `src/datos.js` | Muestra de 12 ventas (incluye datos sucios a propósito) |
| `src/analitica.js` | Funciones puras: indicadores con ciclos (instrumentados con contador), versiones con métodos, agrupaciones, ranking, ventasDelDia y clientesRecurrentes |
| `src/explorar.js` | Exploración inicial de los datos |
| `src/verificar.js` | Compara ciclo vs. métodos y reproduce los errores reportados |
| `src/reporte.js` | Reporte por consola para la gerente |
| `src/generador.js` | **(v0.2)** Genera n ventas aleatorias con la misma forma que las reales |
| `src/verificar-generador.js` | **(v0.2)** Comprueba el generador con n = 0, 12 y 1.000 |
| `src/medir.js` | **(v0.2)** Cuenta las operaciones de cada función con n = 10 a 10.000 |
| `src/tiempos.js` | **(v0.2)** Mide el tiempo de `clientesRecurrentes` duplicando n y proyecta |
| `src/tiempo-100k.js` | **(v0.2)** Ejecuta `clientesRecurrentes` con 100.000 ventas |
| `src/tiempo-1m.js` | **(v0.2)** Mide todas las funciones lineales con 1.000.000 de ventas |
| `src/comparar-memoria.js` | **(v0.2)** Cadena vs. una pasada: mismo resultado, distinta memoria |
| `src/recurrentes.js` | **(v1.0)** Clientes recurrentes en O(n) con Set y con Map |
| `src/catalogo.js` | **(v1.0)** Catálogo de 8 productos con su precio |
| `src/combos.js` | **(v1.0)** Combo de regalo: fuerza bruta y versión con Map (complemento) |
| `src/frecuencias.js` | **(v1.0)** Producto estrella por ciudad y primer cliente único (conteo de frecuencias) |
| `src/ventas-diarias.js` | **(v1.0)** Totales diarios de septiembre, en miles de pesos |
| `src/ventanas.js` | **(v1.0)** Ventana deslizante (mejor semana), dos punteros (par más cercano) y totales diarios |
| `src/verificar-recurrentes.js` | **(v1.0)** Compara original, Set y Map con los datos del Día 1 y con 5.000 ventas |
| `src/tiempos-recurrentes.js` | **(v1.0)** Tabla de tiempos original vs. Set vs. Map |
| `src/probar-combos.js` | **(v1.0)** Pruebas y traza de combos y frecuencias |
| `src/probar-ventanas.js` | **(v1.0)** Pruebas, trazas y tiempos de ventana y dos punteros |
| `src/reporte-v01.js` | **(v1.0)** Línea base: reporte v0.1 + clientes recurrentes cuadrático, solo para comparar |
| `src/comparar-versiones.js` | **(v1.0)** Tiempo total del reporte v0.1 vs. v1.0 con 10.000 y 100.000 ventas |
| `RENDIMIENTO.md` | **(v0.2, ampliado en v1.0)** Informe técnico de rendimiento |
| `README.md` | Qué es, cómo ejecutarlo y qué preguntas responde |
| `bitacora.md` | Este documento |

## 2. Diccionario de datos

| Campo | Tipo | Descripción | Observaciones |
|---|---|---|---|
| id | número | Identificador de la venta | 1 a 12, único |
| fecha | texto | Fecha de la venta (AAAA-MM-DD) | del 2026-09-01 al 2026-09-06 |
| cliente | texto | Código del cliente | C01 a C08; C01 compra varias veces |
| producto | texto | Producto vendido | 5 productos distintos |
| ciudad | texto | Ciudad de la venta | Datos sucios: "medellín " y "Bogotá " (espacios y mayúsculas) |
| cantidad | número | Unidades vendidas | La venta 8 tiene cantidad 0 (no válida) |
| precio | número | Precio unitario en pesos COP | |

Valor de una venta = cantidad × precio.

### Hallazgos de la exploración (`explorar.js`)

- 12 registros y 7 campos por registro.
- Ciudades escritas sin normalizar: Medellín, medellín , Bogotá, Bogotá , Cali, Pereira (6 valores crudos, 4 ciudades reales).
- Una venta con cantidad 0 (id 8).
- No hay ventas el 2026-09-10 (sirve como día sin ventas).

## 3. Decisiones sobre los datos de prueba

En `datos.js` la venta 5 tiene "medellín " y la venta 12 tiene "Bogotá " (con espacio al final). Así el `trim()` se ejercita con datos sucios y el Error 1 se puede reproducir con la versión ingenua.

El reporte en PSeInt usa los mismos 12 registros, con los mismos datos sucios.

## 4. Casos borde

| Función | Arreglo vacío `[]` | Justificación |
|---|---|---|
| totalVendido / totalVendidoM | 0 | Valor inicial del acumulador |
| unidadesVendidas / unidadesVendidasM | 0 | Valor inicial del acumulador |
| ventaMayor | null | No existe un registro que devolver |
| primeraVenta | null | No existe una primera venta (igual que `ventaMayor`) |
| ticketPromedio | 0 | Evita 0/0 = NaN |
| ventasPorCiudad / ventasPorCiudadM | 0 | No hubo ventas en esa ciudad |
| totalPorCiudad | {} | Sin ventas no hay grupos |
| unidadesPorProducto | {} | Sin ventas no hay grupos |
| topProductosPorValor | [] | Sin productos no hay ranking; con k = 0 también []; si k excede los productos, devuelve todos |
| ventasDelDia | todo en 0 | Un día sin ventas muestra ceros, no error |
| clientesRecurrentes | [] | Sin ventas no hay clientes que se repitan; con una sola venta tampoco |
| generarVentas(0) | [] | Cero ventas es un resultado válido; los ciclos no dan ninguna vuelta |

- Con un solo elemento, `ventaMayor` devuelve ese mismo registro.
- Una venta con `cantidad = 0` no cuenta como válida para `ticketPromedio`.
- `ordenar` se hace sobre una copia (`[...Object.entries(...)]`), así que `ventas` conserva su orden.

### Equivalencias en la versión PSeInt

PSeInt no tiene `null`, así que algunos casos borde se resuelven de otra forma:

| Función (PSeInt) | n = 0 | n = 1 | Justificación |
|---|---|---|---|
| totalVendido | 0 | 84.000 (venta 1: 2 × 42.000) | Valor inicial del acumulador |
| unidadesVendidas | 0 | 2 | Valor inicial del acumulador |
| indiceVentaMayor | 0 | 1 | Devuelve la posición; 0 significa "no existe" (equivale al `null` de JavaScript) |
| ticketPromedio | 0 | 84.000 | Evita dividir entre 0 cuando no hay ventas válidas |

- `recortar(t)` equivale a `trim()`. Una cadena solo de espacios se maneja con una condición aparte (`izq = der` y el carácter es un espacio) y devuelve `""`.
- `ventasDelDia` solo existe en la versión JavaScript.

## 5. Pseudocódigo

**totalVendido** (acumulador)

```
total ← 0
para cada venta en ventas:
    total ← total + valorVenta(venta)
devolver total
```

**unidadesVendidas** (acumulador)

```
unidades ← 0
para cada venta en ventas:
    unidades ← unidades + venta.cantidad
devolver unidades
```

**ventaMayor** (máximo)

```
si ventas está vacío: devolver null
mayor ← ventas[0]
para cada venta en ventas:
    si valorVenta(venta) > valorVenta(mayor): mayor ← venta
devolver mayor
```

**ticketPromedio** (acumulador + contador)

```
total ← 0; validas ← 0
para cada venta en ventas:
    si venta.cantidad > 0:
        total ← total + valorVenta(venta)
        validas ← validas + 1
si validas = 0: devolver 0
devolver total / validas
```

**ventasPorCiudad** (acumulador condicionado)

```
buscada ← normalizar(ciudad)      // trim + toLowerCase
total ← 0
para cada venta en ventas:
    si normalizar(venta.ciudad) = buscada:
        total ← total + valorVenta(venta)
devolver total
```

**totalPorCiudad** (agrupar + acumular)

```
grupos ← {}
para cada venta en ventas:
    clave ← trim + minúsculas de venta.ciudad
    grupos[clave] ← (grupos[clave] o 0) + valorVenta(venta)
devolver grupos
```

**unidadesPorProducto**

```
grupos ← {}
para cada venta en ventas:
    clave ← trim de venta.producto
    grupos[clave] ← (grupos[clave] o 0) + venta.cantidad
devolver grupos
```

**topProductosPorValor**

```
totales ← agrupar valorVenta por producto
pares ← copia de las entradas [producto, total]
ordenar pares de mayor a menor total
quedarme con los primeros k
devolver solo los nombres
```

**ventasDelDia**

```
delDia ← ventas cuya fecha = fecha
devolver { fecha, ventasValidas, total, unidades, ticketPromedio }
// sin ventas: todo en 0
```

**primeraVenta** (acceso directo, v0.2)

```
si ventas está vacío: devolver null
devolver ventas[0]
```

**clientesRecurrentes** (ciclos anidados, v0.2)

```
recurrentes ← []
para i desde 0 hasta n-1:
    para j desde i+1 hasta n-1:
        si ventas[i].cliente = ventas[j].cliente
           y el cliente aún no está en recurrentes:
            agregarlo a recurrentes
devolver recurrentes
```

## 6. Trazas manuales

### Traza A: `ventasPorCiudad(ventas, "Medellín")`, buscada = "medellín"

| id | ciudad normalizada | ¿coincide? | valorVenta | total |
|---|---|---|---|---|
| (inicio) | | | | 0 |
| 1 | medellín | sí | 84.000 | 84.000 |
| 2 | bogotá | no | | 84.000 |
| 3 | cali | no | | 84.000 |
| 4 | medellín | sí | 42.000 | 126.000 |
| 5 | medellín (venía como "medellín ") | sí | 135.000 | 261.000 |
| 6 a 10 | bogotá, bogotá, cali, cali, pereira | no | | 261.000 |
| 11 | medellín | sí | 95.000 | 356.000 |
| 12 | bogotá | no | | 356.000 |

**Resultado manual: 356.000.** Coincide con el programa.

### Traza B: `ticketPromedio(ventas)`

| id | cantidad > 0 | valorVenta | total | validas |
|---|---|---|---|---|
| (inicio) | | | 0 | 0 |
| 1 | sí | 84.000 | 84.000 | 1 |
| 2 | sí | 26.000 | 110.000 | 2 |
| 3 | sí | 95.000 | 205.000 | 3 |
| 4 | sí | 42.000 | 247.000 | 4 |
| 5 | sí | 135.000 | 382.000 | 5 |
| 6 | sí | 52.000 | 434.000 | 6 |
| 7 | sí | 120.000 | 554.000 | 7 |
| 8 | no | (se omite) | 554.000 | 7 |
| 9 | sí | 90.000 | 644.000 | 8 |
| 10 | sí | 168.000 | 812.000 | 9 |
| 11 | sí | 95.000 | 907.000 | 10 |
| 12 | sí | 78.000 | 985.000 | 11 |

**Resultado manual: 985.000 / 11 ≈ 89.545,45.** Coincide con el programa.

### Resultados manuales adicionales (agrupaciones)

| Ciudad | Ventas incluidas | Total |
|---|---|---|
| medellín | 1, 4, 5, 11 | 356.000 |
| bogotá | 2, 6, 7, 12 | 276.000 |
| cali | 3, 8 (valor 0), 9 | 185.000 |
| pereira | 10 | 168.000 |

Suma: 985.000, igual a `totalVendido`.

| Producto | Unidades | Valor generado |
|---|---|---|
| Origen Huila 500 g | 7 | 294.000 |
| Origen Sierra 500 g | 5 | 225.000 |
| Prensa francesa | 2 | 190.000 |
| Origen Nariño 250 g | 6 | 156.000 |
| Molino manual | 1 | 120.000 |

El top 3 por valor es Huila, Sierra y Prensa francesa.

## 7. Preguntas sobre colecciones por función

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
|---|---|---|---|---|---|
| totalVendidoM | cada venta | nada | nada | suma de valorVenta | no agrupa |
| unidadesVendidasM | cada venta | nada | venta → cantidad (`map`) | suma de cantidades | no agrupa |
| ventasPorCiudadM | cada venta | las de la ciudad buscada (`filter`) | venta → valor (`map`) | suma de valores | no agrupa |
| totalPorCiudad | cada venta | nada | ciudad → clave normalizada | total por clave | objeto con clave = ciudad normalizada |
| unidadesPorProducto | cada venta | nada | producto → clave con `trim` | unidades por clave | objeto con clave = producto |
| topProductosPorValor | cada venta, luego cada par [producto, total] | nada | pares → solo nombres (`map`) | valor por producto | objeto por producto, ordenado con `sort` y cortado con `slice` |
| ventasDelDia | cada venta | las de la fecha (`filter`) | nada | total, unidades y ventas válidas del día | no agrupa |

## 8. Registro de depuración

### Error 1: "Bogotá aparecía dos veces"

- **Síntoma:** el reporte mostraba dos filas para Bogotá, con totales parciales distintos.
- **Entrada que lo produce:** ventas con `ciudad: "Bogotá"` y `ciudad: "Bogotá "` (espacio al final). También ocurre con "medellín " frente a "Medellín".
- **Hipótesis:** el agrupador usa el texto tal cual como clave del objeto; para JavaScript, "Bogotá" y "Bogotá " son claves distintas.
- **Prueba realizada:** agrupé con `g[v.ciudad]` y mostré `Object.keys(...)`: aparecieron 6 claves (Medellín, Bogotá, Cali, medellín , Bogotá , Pereira). Luego agrupé con `v.ciudad.trim().toLowerCase()` y quedaron 4 claves.
- **Causa:** clave sin normalizar (espacios y mayúsculas distintos = grupos distintos).
- **Corrección:** `totalPorCiudad` y `ventasPorCiudad` normalizan con `trim()` y `toLowerCase()` antes de usar el nombre como clave o compararlo.
- **Verificación:** `Object.keys(totalPorCiudad(ventas)).length === 4`.

### Error 2: "El ticket promedio daba NaN en un día sin ventas"

- **Síntoma:** al filtrar un día sin ventas, el ticket promedio mostraba `NaN` en lugar de un número.
- **Entrada que lo produce:** la fecha `"2026-09-10"`, que no tiene ventas y deja el arreglo del día vacío (`[]`).
- **Hipótesis:** la versión ingenua calcula `total / delDia.length`; con el arreglo vacío queda `0 / 0`, que en JavaScript es `NaN`.
- **Prueba realizada:** filtré `ventas` por la fecha `"2026-09-10"` y evalué `totalVendido(delDia) / delDia.length`: el resultado fue `NaN`. Luego llamé a `ticketPromedio(delDia)` y devolvió `0`.
- **Causa:** división entre cero cuando no hay ventas.
- **Corrección:** `ticketPromedio` cuenta solo las ventas válidas (`cantidad > 0`) y devuelve `0` si `validas === 0`. `ventasDelDia` usa esa función, así que un día sin ventas devuelve todo en 0.
- **Verificación:** `ventasDelDia(ventas, "2026-09-10")` devuelve `ventasValidas: 0`, `total: 0`, `unidades: 0` y `ticketPromedio: 0`, sin `NaN` ni error. Se puede reproducir con `node src/verificar.js`.

---

# Sesión 5 · Análisis de algoritmos y Big O (motor v0.2)

> Los tiempos de esta parte se midieron con Node v22 en un servidor Linux (Intel Xeon, 1 núcleo). En otro computador serán distintos; las **operaciones** y las **proporciones** deben coincidir.

## 9. MiniReto 5 · Generador de ventas

### Decisiones
- **`generarVentas(0)` devuelve `[]`.** Un arreglo vacío es un resultado válido ("cero ventas") y no rompe a quien lo recibe: los ciclos simplemente no dan ninguna vuelta. Lanzar un error o devolver `null` obligaría a cada función a tratar el caso aparte.
- **Los datos generados no traen los errores de la muestra** (ciudad en minúscula, espacios sobrantes, cantidad 0). El generador sirve para medir *cuánto trabajo hace cada función cuando n crece*; si cada ejecución trajera errores aleatorios, ensuciaría la medición. Los casos borde ya se prueban con la muestra real de 12 ventas.
- Listas fijas: 50 clientes (C01 a C50), 5 productos con su precio, 4 ciudades. Cantidad = `Math.floor(Math.random() * 5) + 1` (1 a 5). Fechas entre el 1 y el 30 de septiembre de 2026.

### Pruebas (`node src/verificar-generador.js`)
| Entrada | Registros | Cantidad 1 a 5 | 7 propiedades |
|---|---|---|---|
| `generarVentas(0)` | 0 | OK | OK |
| `generarVentas(12)` | 12 | OK | OK |
| `generarVentas(1000)` | 1000 | OK | OK |

## 10. MiniReto 6 · Medidor de operaciones

### Predicción (escrita ANTES de medir)
Si n se multiplica por 10, creo que las operaciones de cada función se multiplican así:

| Función | Predicción | Razón |
|---|---|---|
| `totalVendido` | × 10 | visita cada venta una vez: si hay 10 veces más ventas, hay 10 veces más vueltas |
| `unidadesVendidas` | × 10 | igual que `totalVendido` |
| `ventaMayor` | × 20 | hace dos cosas por cada venta (visita y compara), así que creo que el doble |
| `primeraVenta` | × 1 | solo mira la posición 0, sin importar cuántas ventas haya |

### Resultado real (operaciones, `node src/medir.js`)
| Función | n = 10 | n = 100 | n = 1.000 | n = 10.000 |
|---|---|---|---|---|
| `totalVendido` | 10 | 100 | 1.000 | 10.000 |
| `unidadesVendidas` | 10 | 100 | 1.000 | 10.000 |
| `ventaMayor` | 20 | 200 | 2.000 | 20.000 |
| `primeraVenta` | 1 | 1 | 1 | 1 |

### Predicción vs. realidad
- ✅ `totalVendido`, `unidadesVendidas`: × 10 exacto.
- ✅ `primeraVenta`: siempre 1.
- ❌ `ventaMayor`: predije × 20 y fue × 10. Confundí **cuántas operaciones hace por venta** (2) con **por cuánto se multiplica** el trabajo cuando n × 10. Hace 2n operaciones: con n = 10 son 20 y con n = 100 son 200; de 20 a 200 el factor es 10.

### Clasificación
| Función | Complejidad | Justificación |
|---|---|---|
| `totalVendido` | O(n) | n operaciones; × 10 al multiplicar n × 10 |
| `unidadesVendidas` | O(n) | igual |
| `ventaMayor` | O(n) | 2n operaciones (visita + comparación). Big O mide **cómo crece**, no el valor exacto: se quita la constante (O(2n) → O(n)) porque al multiplicar n × 10 sus operaciones también se multiplican × 10: sigue siendo una recta |
| `primeraVenta` | O(1) | un solo acceso por índice, pase lo que pase |

## 11. MiniReto 7 · El reporte lento

### 11.1 Correctitud
`clientesRecurrentes(ventas)` con la muestra del día 1 (las 12 ventas) devuelve `[ 'C01', 'C02', 'C03' ]` ✅. C01 compra 3 veces, C02 y C03 dos veces cada uno y los demás una. Con `[]` y con un solo elemento devuelve `[]`.

### 11.2 Análisis a mano
Con 5 ventas: la 1.ª se compara con 4, la 2.ª con 3, la 3.ª con 2 y la 4.ª con 1 → 4 + 3 + 2 + 1 = **10** comparaciones.
Con n ventas: (n − 1) + (n − 2) + … + 1 = **n(n − 1) / 2** = (n² − n) / 2. Al quitar la constante ½ y el término pequeño −n queda **O(n²)**: dos ciclos anidados sobre los mismos datos.
El contador lo confirma: con n = 1.000 hizo 499.500 comparaciones, exactamente 1.000 × 999 / 2.

### 11.3 Tiempo real duplicando n (`node src/tiempos.js`)
| n | Tiempo (ms) | Comparaciones | Factor vs. anterior |
|---|---|---|---|
| 1.000 | 20,59 | 499.500 | – |
| 2.000 | 13,57 | 1.999.000 | 0,66 |
| 4.000 | 56,34 | 7.998.000 | 4,15 |
| 8.000 | 200,05 | 31.996.000 | 3,55 |
| 16.000 | 789,88 | 127.992.000 | 3,95 |

El factor se acerca a **× 4** al duplicar n. Promedio de 2.000 a 16.000: 789,88 / 13,57 ≈ 58 en tres duplicaciones → ≈ 3,9 por duplicación. Los dos primeros tiempos no siguen la regla (el de n = 1.000 incluso es mayor que el de n = 2.000, factor 0,66) porque con tiempos de pocos milisegundos pesan el calentamiento de Node y el ruido de la máquina; por eso conviene mirar el promedio de varias duplicaciones y contar operaciones, que no tienen ruido. Huella cuadrática: 2² = 4.

### 11.4 Proyección (sin ejecutar) y comprobación
Base: n = 16.000 → 790 ms.
- **n = 100.000:** crece 6,25 veces → 6,25² ≈ **39** veces → 790 ms × 39 ≈ **31 s** (menos de 2 minutos, así que sí se puede ejecutar).
- **n = 1.000.000:** crece 62,5 veces → 62,5² ≈ **3.906** veces → ≈ **3.086 s ≈ 51 min**.

**Comprobación (`node src/tiempo-100k.js`):** con n = 100.000 el tiempo medido fue **35,1 s** (estimé 30,9 s; error ≈ 12 %). Con ese dato real, 1.000.000 sería 35,1 s × 100 ≈ **59 min**. Mi estimación para un millón queda entonces entre ~51 y ~59 minutos y **no se ejecutó** (es una estimación).

### 11.5 Costo escondido de `includes`
`recurrentes.includes(cliente)` recorre el arreglo `recurrentes`, así que también cuesta. Pero está después de `&&`, y el `&&` corta: solo se ejecuta cuando los dos clientes coinciden. Además `recurrentes` solo contiene clientes distintos (como máximo r), no n elementos. Por eso suma trabajo pero no cambia el O(n²).
Si `includes` se ejecutara en **cada vuelta** del ciclo interno (sin el `&&` que lo protege) y el arreglo creciera con n, cada vuelta costaría hasta O(n) → n² × n = **O(n³)**.

### 11.6 Cadena vs. una pasada (`totalPorCiudad`)
| | Cadena (`map → filter → map → reduce`) | Una pasada (un solo `reduce`, la que usa el motor) |
|---|---|---|
| Recorridos del arreglo | 4 | 1 |
| Arreglos nuevos | 3 | 0 |
| Tiempo | O(4n) → **O(n)** | O(n) |
| Espacio | **O(n)** | **O(c)** (solo el diccionario de salida) |

Ambas dan el mismo resultado: `{ medellín: 356000, bogotá: 276000, cali: 185000, pereira: 168000 }` ✅ (`node src/comparar-memoria.js`).
Con 1.000.000 de ventas: una pasada ≈ 73 ms; cadena ≈ 615 ms (misma complejidad en tiempo, pero la cadena es ~8,4 veces más lenta en la práctica porque crea y recorre arreglos de un millón de objetos).

### 11.7 Memoria de todo el motor
| Función | Espacio | Por qué |
|---|---|---|
| `valorVenta` | O(1) | opera sobre un registro |
| `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad` | O(1) | solo variables sueltas |
| `primeraVenta` | O(1) | un acceso |
| `totalVendidoM` | O(1) | un `reduce`, sin arreglos nuevos |
| `unidadesVendidasM` | O(n) | el `map` crea un arreglo de n cantidades |
| `ventasPorCiudadM` | O(n) | `filter` y `map` crean arreglos (hasta n en el peor caso) |
| `totalPorCiudad` | O(c) | un valor por ciudad distinta (4 ciudades: casi constante) |
| `unidadesPorProducto`, `topProductosPorValor` | O(p) | un valor por producto (+ `Object.entries`); crecen con las categorías, no con las ventas |
| `totalPorCiudadCadena` | O(n) | 3 arreglos del tamaño de las ventas |
| `ventasDelDia` | O(d) | `filter` crea arreglos con las ventas del día |
| `clientesRecurrentes` | O(r) | solo guarda los clientes recurrentes |

Nota: si cada venta tuviera una ciudad o un producto distinto, c y p crecerían como n y esas funciones serían O(n).

**Decisión:** dejo la versión **de una pasada** en el motor. El marketplace corre en un servidor con memoria limitada; con un millón de ventas la cadena crea tres arreglos de un millón de objetos (O(n) en memoria) y fue ~8,4 veces más lenta, mientras que la de una pasada solo guarda el diccionario de salida. Se pierde algo de legibilidad, pero un comentario encima de la función lo compensa. La cadena queda en el archivo como `totalPorCiudadCadena`, solo para comparar.

### 11.8 Explicación para la gerente
> "El reporte de clientes recurrentes compara cada venta con todas las demás. Si las ventas se duplican, el trabajo se multiplica por 4. Con los volúmenes del próximo año, el reporte pasaría de segundos a cerca de una hora."

## 12. MiniReto 8 · Cierre y reflexión

El informe está en [`RENDIMIENTO.md`](RENDIMIENTO.md) y cada afirmación apunta a una sección de esta bitácora.

### Reflexión: ¿qué acerté y qué no?
- **Acerté** que `totalVendido`, `unidadesVendidas` y `primeraVenta` crecen × 10, × 10 y × 1.
- **Fallé** con `ventaMayor`: predije × 20. Confundí las operaciones **por venta** (2) con el **factor de crecimiento** (10). Que una función haga 2 cosas por vuelta cambia el número exacto, no la forma de la curva.
- **Acerté** la huella de × 4 en `clientesRecurrentes` (promedio ≈ 3,9), aunque algunos factores sueltos salieron ruidosos (0,66 y 3,55): con tiempos tan pequeños pesan el calentamiento y el ruido de la máquina. Por eso se promedian varias duplicaciones y se cuentan operaciones, que no tienen ruido (499.500 comparaciones exactas con n = 1.000).
- **Aprendí** que mi proyección para 100.000 (≈ 31 s) se desvió ≈ 12 % de la medición real (35,1 s): sirve para decidir si conviene ejecutar o no, no para prometer el segundo exacto.
- **Aprendí** que una cadena de métodos y un solo recorrido tienen el mismo O en tiempo, pero no el mismo costo en memoria ni en tiempo real.
- **Aprendí** que `unidadesVendidasM` y `ventasPorCiudadM` también gastan memoria O(n) por los arreglos intermedios, aunque usen métodos "limpios".

---

# Sesión 6 · Estrategias de resolución (motor v1.0)

> Los tiempos de esta parte se midieron con Node v22 en un servidor Linux (Intel Xeon, 1 núcleo). En otro computador serán distintos; las **proporciones** (× 10 si es lineal, × 100 si es cuadrática) deben coincidir.

## 13. MiniReto 9 · Clientes recurrentes en tiempo lineal

Método de resolución en seis fases (`src/recurrentes.js`).

### 1. Entender
- **Problema, con mis palabras:** dada la lista de ventas, devolver los códigos de los clientes que compraron más de una vez, sin repetir ninguno.
- **Entrada:** arreglo de ventas (cada una con `cliente`). **Salida:** arreglo de códigos de cliente.
- **Restricciones:** el marketplace exige menos de 1 segundo con 100.000 ventas; la versión actual tarda ≈ 34 s.
- **Preguntas:** ¿qué tan grande es la entrada? Cientos de miles de ventas. ¿Están ordenadas? No. ¿Puede haber repetidos? Sí, de eso se trata. ¿Y vacío? Devuelve `[]`. ¿Qué devuelvo si no hay recurrentes? `[]`, no `null`. ¿Modifico la entrada? No.
- **Decisión sobre las ventas con cantidad 0:** igual que la versión original, no se filtran, para que las tres versiones sean comparables. En los datos del Día 1 la única venta con cantidad 0 es de C06, que aparece una sola vez, así que no cambia el resultado.

### 2. Ejemplos (a mano)
| Entrada | Salida esperada |
|---|---|
| Ventas del Día 1 (clientes C01, C02, C03, C01, C04, C05, C02, C06, C03, C07, C01, C08) | C01, C02, C03 |
| `[]` | `[]` |
| una sola venta | `[]` |
| tres ventas del mismo cliente C01 | `[C01]` (una sola vez, no tres) |

### 3. Fuerza bruta
`clientesRecurrentes` (original, en `analitica.js`): compara cada venta con todas las que le siguen. n(n − 1)/2 comparaciones → **O(n²)** en tiempo, O(r) en espacio. Medido: 335 ms con 10.000 ventas y 34,3 s con 100.000.

### 4. Optimizar
- **¿Qué información recalculo una y otra vez?** Para cada venta vuelvo a buscar a su cliente en todas las demás.
- **¿Qué puedo guardar para no buscarlo otra vez?** Los clientes que ya vi. Preguntar "¿ya lo vi?" a un Set cuesta O(1) en promedio.
- **Versión Set:** un Set `vistos` y un Set `recurrentes`. Si el cliente ya estaba en `vistos`, va a `recurrentes` (el Set evita repetirlo); si no, se anota en `vistos`.
- **Versión Map:** un Map cliente → número de compras; los recurrentes son los que tienen más de 1. Este mismo Map (`comprasPorCliente`) se reutiliza en el MiniReto 10.

### 5. Implementar (pseudocódigo)
```
clientesRecurrentesSet(ventas):
    vistos ← Set vacío; recurrentes ← Set vacío
    para cada venta en ventas:
        si vistos contiene venta.cliente: agregar a recurrentes
        si no: agregar a vistos
    devolver recurrentes como arreglo

comprasPorCliente(ventas):
    compras ← Map vacío
    para cada venta en ventas:
        compras[cliente] ← (compras[cliente] o 0) + 1
    devolver compras

clientesRecurrentesMap(ventas):
    devolver los clientes de comprasPorCliente(ventas) con compras > 1
```

### 6. Probar
**Las tres versiones devuelven los mismos clientes** (`node src/verificar-recurrentes.js`, comparando los resultados **ordenados**):

| Conjunto | Original | Set | Map | Original vs. Set / Map |
|---|---|---|---|---|
| Día 1 (12 ventas) | C01, C02, C03 | C01, C02, C03 | C01, C02, C03 | OK / OK |
| 5.000 ventas generadas | 50 clientes | 50 clientes | 50 clientes | OK / OK |
| un elemento | `[]` | `[]` | `[]` | OK / OK |
| vacío | `[]` | `[]` | `[]` | OK / OK |

**Por qué se comparan ordenados:** con 5.000 ventas el orden de los clientes no coincide. La original agrega al cliente cuando encuentra la primera pareja (al comparar la venta más antigua con una posterior); la versión Set lo agrega al ver la segunda compra. Los clientes son los mismos, solo cambia el orden.

**Tiempos** (`node src/tiempos-recurrentes.js`; Set y Map: mediana de 7 ejecuciones):

| n | Original (ms) | Set (ms) | Map (ms) | Set: factor vs. anterior |
|---|---|---|---|---|
| 1.000 | 6,07 | 0,09 | 0,11 | – |
| 10.000 | 335,34 | 0,29 | 0,27 | 3,1 |
| 100.000 | 34.344,52 | 2,95 | 2,52 | 10,3 |
| 1.000.000 | no se ejecuta (≈ 1 hora) | 30,03 | 25,97 | 10,2 |

Con 100.000 ventas Set y Map tardan ≈ 3 ms, muy por debajo del segundo que exige el marketplace. Al multiplicar n por 10: la original × 102 (cuadrática) y Set y Map × 10 (lineal).

**Tiempo vs. memoria:** pasé de O(n²) a **O(n) en tiempo**, pero el Set (o el Map) guarda hasta un elemento por cliente distinto: **O(k) en espacio, con k ≤ n**. Pago memoria extra a cambio de tiempo. Con 100.000 ventas y 50 clientes es insignificante; en el peor caso (cada venta de un cliente nuevo) el Set tendría n elementos. Una versión por ciclos anidados no gasta memoria extra, pero tardaría casi una hora con un millón de ventas, y el marketplace tiene memoria limitada pero exige tiempo.

## 14. MiniReto 10 · Combos de regalo y frecuencias

### 14.1 `comboRegalo` (complemento con Map)
1. **Entender:** dado el catálogo (nombre y precio) y un valor, devolver dos productos **distintos** cuyos precios sumen exactamente ese valor, o `null` si no existe. Catálogo pequeño (8 productos), pero el patrón es el mismo que con millones de datos.
2. **Ejemplos:** 87.000 → Huila 500 g (42.000) + Sierra 500 g (45.000); 61.000 → Nariño 250 g (26.000) + Taza (35.000); 84.000 → `null` (42.000 + 42.000 sería el mismo producto dos veces); catálogo vacío o de un producto → `null`.
3. **Fuerza bruta** (`comboRegaloBruta`): probar todos los pares (i < j). O(m²) en tiempo, O(1) en espacio.
4. **Optimizar:** para cada producto el compañero que necesito es `valor − precio`. En lugar de buscarlo hacia atrás, guardo los precios ya vistos en un Map y pregunto en O(1).
5. **Implementar:** un solo recorrido. **Primero pregunto y después guardo.**
6. **Probar:**

| Valor | Fuerza bruta | Map | ¿Igual? |
|---|---|---|---|
| 87.000 | Huila 500 g + Sierra 500 g | Huila 500 g + Sierra 500 g | OK |
| 61.000 | Nariño 250 g + Taza de cerámica | Nariño 250 g + Taza de cerámica | OK |
| 84.000 | `null` | `null` | OK |
| 1.000 | `null` | `null` | OK |

**Por qué primero preguntar y después guardar:** si guardara antes de preguntar, el producto se encontraría a sí mismo. Con 84.000, el Huila de 42.000 tiene como complemento 42.000, que ya estaría en el Map porque lo acabo de guardar, y devolvería el mismo producto dos veces. Preguntando primero, 84.000 devuelve `null`, porque no existen dos productos distintos que sumen ese valor.

**Traza de la versión optimizada para 87.000** (`node src/probar-combos.js`):

| Producto | Precio | Complemento (87.000 − precio) | ¿Ya visto? | Precios en el Map antes de guardar |
|---|---|---|---|---|
| Origen Nariño 250 g | 26.000 | 61.000 | No | (vacío) |
| Origen Huila 500 g | 42.000 | 45.000 | No | 26.000 |
| Origen Sierra 500 g | 45.000 | 42.000 | **Sí (Huila 500 g)** | 26.000, 42.000 |

Resultado: Huila 500 g + Sierra 500 g, y el recorrido se detiene en el tercer producto.

### 14.2 `productoEstrellaPorCiudad` (conteo de frecuencias)
- **Idea:** un Map por ciudad (ciudad → Map producto → veces). Recorro las ventas una vez y cuento; luego, por cada ciudad, me quedo con el producto de mayor conteo.
- **Decisiones y casos borde:**
  - La ciudad se normaliza con `trim()` y `toLowerCase()`, igual que `totalPorCiudad`, para que "medellín " y "Medellín" sean la misma.
  - Las ventas con `cantidad = 0` no cuentan (no son compras válidas).
  - **Regla de desempate: gana el producto que apareció primero.** El Map conserva el orden de inserción y solo reemplazo al mejor cuando otro lo supera **estrictamente** (`n > veces`).
  - Arreglo vacío → `{}`.
- **Resultado con los datos del Día 1:** Medellín → Origen Huila 500 g (2 apariciones); Bogotá → Origen Nariño 250 g (3); Pereira → Origen Huila 500 g (1); **Cali → Prensa francesa**: allí hay empate (Prensa francesa y Sierra 500 g con una aparición cada uno; el Huila de la venta 8 no cuenta por tener cantidad 0) y gana la Prensa francesa por haber aparecido primero.

### 14.3 `primerClienteUnico` (dos recorridos)
- **Idea:** primer recorrido: contar las compras de cada cliente en un Map. Segundo recorrido, en el orden de las ventas: devolver el primero cuyo conteo sea 1.
- **Decisión:** una venta con `cantidad = 0` no es una compra, así que no se cuenta. (La versión de clientes recurrentes del MiniReto 9 no filtra, para ser comparable con la original; en los datos del Día 1 no cambia ningún resultado.)
- **Casos borde:** arreglo vacío → `null`; si todos los clientes repiten → `null`.
- **Resultado con los datos del Día 1: C04** (C01, C02 y C03 compran varias veces; C04, en la venta 5, es el primero en el orden de las ventas que aparece una sola vez).

### 14.4 Complejidad
| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `comboRegaloBruta` | O(m²) | O(1) | dos ciclos anidados sobre el catálogo (m = 8) |
| `comboRegalo` | **O(m)** | O(m) | un solo recorrido; `has`, `get` y `set` son O(1) promedio; el Map guarda un precio por producto |
| `productoEstrellaPorCiudad` | **O(n)** | O(c·p) | un recorrido de las ventas; después se recorren los contadores (c·p, que no crece con las ventas) |
| `primerClienteUnico` | **O(n)** | O(k) | dos recorridos: O(2n) se simplifica a O(n); el Map guarda un contador por cliente |

Las tres funciones nuevas son lineales (O(n), con n el tamaño de lo que recorren).

## 15. MiniReto 11 · La mejor racha y el presupuesto

### 15.1 `mejorSemana` (ventana deslizante de tamaño fijo)
- **Entender:** dados los totales diarios de septiembre (en miles de pesos) y k = 7, encontrar los 7 días seguidos con mayor total y el día en que empieza esa semana. Si k es 0, negativo o mayor que la cantidad de días → `null`.
- **Fuerza bruta** (`mejorSemanaBruta`): sumar cada bloque de k días desde cero. O(n·k).
- **Optimizar:** dos ventanas vecinas comparten k − 1 días. En lugar de volver a sumarlos, calculo la primera ventana y luego **sumo el día que entra y resto el que sale**. O(n).
- **Las tres primeras posiciones de la ventana:**

```
día:      1   2   3   4   5   6   7   8   9  ...
valor:  320 410 280 390 510 620 700 300 290  ...

Ventana 1 [320 410 280 390 510 620 700]            = 3.230
Ventana 2     [410 280 390 510 620 700 300]         = 3.230 − 320 + 300 = 3.210
Ventana 3         [280 390 510 620 700 300 290]     = 3.210 − 410 + 290 = 3.090
```

- **Resultado:** la mejor semana de septiembre va **del día 24 al día 30, con 3.670 (miles), es decir, $ 3.670.000**. Las dos versiones coinciden. En el empate gana la primera ventana encontrada (comparación estricta `>`).
- **Comprobación con 100.000 días generados al azar** (`node src/probar-ventanas.js`):

| k | Fuerza bruta (ms) | Ventana deslizante (ms) | ¿Mismo resultado? |
|---|---|---|---|
| 7 | 5,74 | 1,90 | OK |
| 1.000 | 87,10 | 1,62 | OK |

Con k = 7 la diferencia es pequeña porque k es pequeño; con k = 1.000 la fuerza bruta (O(n·k)) tarda 54 veces más, mientras que la ventana casi no cambia (O(n) no depende de k).

### 15.2 `parMasCercano` (dos punteros)
- **Entender:** dados los productos y un presupuesto, devolver los dos productos cuya suma sea la mayor posible **sin superar** el presupuesto; `null` si ningún par cabe.
- **Idea:** ordeno los precios de menor a mayor (sobre una copia, para no tocar el catálogo) y pongo un puntero en cada extremo. Si la suma **se pasa**, el producto más caro no sirve con ninguno de los que quedan a la derecha del izquierdo → bajo el derecho. Si **cabe**, la guardo si es la mejor y subo el izquierdo para probar sumar más.
- **Pruebas:**

| Presupuesto | Resultado | Suma |
|---|---|---|
| 100.000 | Filtros de papel x100 + Origen Huila 1 kg | 97.000 |
| 140.000 | Origen Sierra 500 g + Prensa francesa | 140.000 (exacto) |
| 40.000 | `null` (el par más barato, 18.000 + 26.000, ya suma 44.000) | – |

- **Traza de los punteros para 100.000** (precios ordenados, en miles: 18, 26, 35, 42, 45, 79, 95, 120 en las posiciones 0 a 7):

| Paso | izq | der | Suma | Acción y motivo |
|---|---|---|---|---|
| 1 | 0 (18) | 7 (120) | 138.000 | Se pasa → el 120 no sirve con nadie → der-- |
| 2 | 0 (18) | 6 (95) | 113.000 | Se pasa → der-- |
| 3 | 0 (18) | 5 (79) | 97.000 | Cabe y mejora (mejor = 97.000) → izq++ |
| 4 | 1 (26) | 5 (79) | 105.000 | Se pasa → der-- |
| 5 | 1 (26) | 4 (45) | 71.000 | Cabe, pero no mejora 97.000 → izq++ |
| 6 | 2 (35) | 4 (45) | 80.000 | Cabe, no mejora → izq++ |
| 7 | 3 (42) | 4 (45) | 87.000 | Cabe, no mejora → izq++ y los punteros se cruzan |

Resultado final: 97.000 (Filtros + Huila 1 kg). `parMasCercano` nunca supera el presupuesto: solo guarda sumas ≤ presupuesto.

### 15.3 Complejidad
| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `mejorSemanaBruta` | O(n·k) | O(1) | para cada inicio suma k elementos |
| `mejorSemana` | **O(n)** | O(1) | primera ventana O(k) + n − k pasos O(1) = O(n); no depende de k |
| `parMasCercano` | **O(m log m)** | O(m) | ordenar cuesta O(m log m); los punteros recorren a lo más m posiciones, O(m). El ordenamiento domina. Con los precios ya ordenados bastaría O(m) |

## 16. MiniReto 12 · Analítica v1.0 (integración y cierre)

### Qué se hizo
- **`src/reporte.js` v1.0:** usa `clientesRecurrentesSet` (en lugar de la versión cuadrática) y agrega las secciones 5 a 9: clientes recurrentes, producto estrella por ciudad, combo de regalo (tarjeta de $ 87.000), cliente para el cupón y mejor semana. Se conservaron intactas las secciones 1 a 4 y el resumen por día de la v0.1.
- **`process.argv`:** `node src/reporte.js` usa los datos reales del Día 1; `node src/reporte.js 100000` genera 100.000 ventas. Un argumento inválido muestra cómo se usa y termina con error.
- **Casos borde del reporte:** con los 6 días del Día 1 la mejor semana dice "Datos insuficientes: se necesitan al menos 7 días y hay 6"; con 100.000 ventas generadas nadie compra una sola vez y el cupón dice "Ningún cliente compró una sola vez". `totalesDiarios` rellena los días sin ventas con 0 para que la ventana sea de días **consecutivos**.
- **Medición** (`node src/comparar-versiones.js`, detalle en `RENDIMIENTO.md` §6):

| Ventas | Reporte v0.1 | Reporte v1.0 | Mejora |
|---|---|---|---|
| 10.000 | 393 ms | 65 ms | 6 veces |
| 100.000 | 32.380 ms | 183 ms | 177 veces |

El reporte completo con 100.000 ventas tarda ≈ 0,2 s (el criterio era menos de 5 s), y con 1.000.000 ≈ 0,9 s.
- **Ninguna función del reporte final es O(n²):** se comprobó duplicando n (factores entre 1,8 y 2,2; `RENDIMIENTO.md` §6).
- **Documentación:** `README.md` convertido en documentación del producto; `RENDIMIENTO.md` con la tabla de complejidades ampliada, la comparación v0.1 vs. v1.0 y los riesgos de la v1.0.

### Verificación desde cero
Para comprobar que otra persona puede ejecutarlo sin ayuda, se hizo una copia limpia del proyecto (solo los archivos del repositorio, sin nada local) y se ejecutaron los comandos del README: `node src/reporte.js`, `node src/reporte.js 100000`, `node src/verificar.js`, `node src/verificar-recurrentes.js`, `node src/probar-combos.js`, `node src/probar-ventanas.js`, `node src/medir.js`. Todos terminan sin errores, sin `NaN` ni `undefined`. Tras el push se repite con `git clone` del repositorio (pasos en el README).

### Resumen de los 12 MiniRetos de la semana
| MiniReto | Qué construí | Parte del producto | Estrategia o método aplicado |
|---|---|---|---|
| 1 · Primer tueste | `datos.js`, `explorar.js`, diccionario de datos y casos borde | Base de datos del motor | Entender los datos antes de calcular |
| 2 · Los números del día | Indicadores con ciclos y manejo de vacíos | Indicadores básicos | Patrones contador, acumulador y máximo; trazas a mano |
| 3 · Del ciclo al método | Versiones con `map`, `filter`, `reduce`; agrupaciones y ranking; `verificar.js` | Reportes por ciudad y producto | Cinco preguntas sobre colecciones |
| 4 · Analítica v0.1 | `reporte.js`, README y registro de depuración | Primera versión entregable | Depuración sistemática (síntoma, hipótesis, prueba, causa, corrección) |
| 5 · ¿Cuánto cuesta cada reporte? | `generador.js` | Herramienta de medición | Datos aleatorios de cualquier tamaño |
| 6 · El reporte que se volvió lento | Contador de operaciones y `medir.js`; análisis de `clientesRecurrentes` | Identificación del cuello de botella | Contar operaciones, no segundos; predecir antes de medir |
| 7 · Tiempo, memoria y cadenas | Tiempos de `clientesRecurrentes`, proyección, cadena vs. una pasada | Decisión de diseño de `totalPorCiudad` | Huella cuadrática (× 4 al duplicar) y análisis de memoria |
| 8 · Analítica v0.2 | `RENDIMIENTO.md` | Informe técnico y plan | Decidir con evidencia |
| 9 · Clientes recurrentes en tiempo lineal | `recurrentes.js` | Reporte de recurrentes optimizado | Set y Map: cambiar memoria por tiempo |
| 10 · Combos de regalo y frecuencias | `catalogo.js`, `combos.js`, `frecuencias.js` | Análisis comerciales | Complemento con Map y conteo de frecuencias |
| 11 · La mejor racha y el presupuesto | `ventanas.js` | Análisis temporal y de presupuesto | Ventana deslizante y dos punteros |
| 12 · Analítica v1.0 | `reporte.js` v1.0, comparación, README de producto | Producto final | Integración con evidencia (v0.1 vs. v1.0) |

### Mapa de construcción del producto final

Así se integran los 12 MiniRetos de la semana en el motor de analítica Café Origen v1.0:

| MiniReto | Qué aporta | Parte del producto que construye | Cómo se conecta con los siguientes |
|---|---|---|---|
| 1. Primer tueste: el repositorio y los datos | Modelo de datos y casos borde detectados | Base de datos del motor (`datos.js`) | Todas las funciones trabajan sobre este arreglo |
| 2. Los números del día | Indicadores con ciclos y manejo de vacíos | Indicadores básicos | Se reescriben con métodos en el reto 3 |
| 3. Del ciclo al método | Agrupaciones, rankings y verificación | Reportes por ciudad y producto | Se integran en el reporte del reto 4 |
| 4. Analítica v0.1 | Reporte por consola y depuración | Primera versión entregable | Es la línea base que se mide en el Día 2 |
| 5. ¿Cuánto cuesta cada reporte? | Generador de datos y conteo de operaciones | Herramientas de medición | Se usan en todas las mediciones siguientes |
| 6. El reporte que se volvió lento | Diagnóstico O(n²) con tiempos reales | Identificación del cuello de botella | Se optimiza en el reto 9 |
| 7. Tiempo, memoria y cadenas | Análisis espacial y decisión de diseño | Versión final de `totalPorCiudad` | Alimenta el informe del reto 8 |
| 8. Analítica v0.2 | Informe de rendimiento y plan | `RENDIMIENTO.md` | Guía las optimizaciones del Día 3 |
| 9. Clientes recurrentes en tiempo lineal | Set y Map en lugar de ciclos anidados | Reporte de recurrentes optimizado | Se integra en el reporte final |
| 10. Combos de regalo y frecuencias | Complementos y conteo de frecuencias | Análisis comerciales nuevos | Se integran en el reporte final |
| 11. La mejor racha y el presupuesto | Ventana deslizante y dos punteros | Análisis temporal y de presupuesto | Se integran en el reporte final |
| 12. Analítica v1.0 | Integración, comparación y documentación | Producto final | Cierra la semana y prepara la entrega |

**Cómo se integran los 12 MiniRetos en una sola solución.** Los retos 1 a 4 construyen la base funcional del motor: datos, indicadores, agrupaciones y el primer reporte. Los retos 5 a 8 no agregan funcionalidades, sino evidencia: miden el motor, encuentran su punto débil y lo documentan. Los retos 9 a 11 usan esa evidencia para aplicar la estrategia adecuada a cada problema, y el reto 12 lo integra todo en un producto que se puede demostrar con datos reales y con números que prueban la mejora (`node src/reporte.js` y `node src/reporte.js 100000`).

### Estrategia de resolución aplicada en cada optimización
Siempre el mismo método: entender, ejemplos, fuerza bruta, optimizar, implementar y probar.

| Problema | Fuerza bruta | ¿Qué trabajo se repetía? | Estrategia | Resultado |
|---|---|---|---|---|
| Clientes recurrentes | Comparar cada venta con todas las siguientes: O(n²) | Volver a buscar el cliente en todas las ventas | Set o Map de lo ya visto | O(n) en tiempo, O(k) en memoria. 34,3 s → 2,95 ms con 100.000 ventas |
| Combo de regalo | Probar todos los pares: O(m²) | Buscar el compañero de cada producto en todo el catálogo | Complemento (`valor − precio`) con Map; primero preguntar y después guardar | O(m) |
| Producto estrella por ciudad y cliente único | Para cada ciudad o cliente, recorrer todas las ventas: O(n·c) y O(n²) | Volver a contar las apariciones en cada pregunta | Conteo de frecuencias con Map | O(n) |
| Mejor semana | Sumar cada bloque de 7 días desde cero: O(n·k) | Los k − 1 días que dos ventanas vecinas comparten | Ventana deslizante: suma el que entra y resta el que sale | O(n) |
| Par más cercano al presupuesto | Probar todos los pares: O(m²) | Descartar sumas que ya se sabe que no sirven | Ordenar y dos punteros desde los extremos | O(m log m), dominado por el ordenamiento |

### Cierre
- **Lo que aprendí:** que Map y Set convierten "¿ya lo vi?" en una pregunta de tiempo constante a cambio de memoria; que dos punteros y la ventana deslizante evitan recalcular lo que ya se sabe; y que cada optimización se comprueba con evidencia (mismos resultados y mediciones), no con intuición.
- **Errores que casi cometo:** guardar antes de preguntar en el combo de regalo (un producto se encuentra a sí mismo) y olvidar restar el día que sale de la ventana (la ventana crece hasta ser todo el mes).
- **No hay una solución mejor en abstracto:** `parMasCercano` ordena (O(m log m)) porque con un catálogo de 8 productos es irrelevante; con datos ya ordenados bastaría O(m). El Set gasta memoria que el ciclo anidado no gasta, pero sin él el reporte no cumple el tiempo del marketplace.
- **Siguiente semana:** listas enlazadas, pilas, colas y recursión para la clínica veterinaria Patitas.
