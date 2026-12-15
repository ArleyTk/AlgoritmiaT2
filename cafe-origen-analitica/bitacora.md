# Bitácora · Café Origen analítica v0.2

## 1. Archivos del proyecto

| Archivo | Función |
|---|---|
| `../ReporteCafeOrigen.psc` | Reporte en PSeInt: indicadores, totales por ciudad, ranking de productos y casos borde |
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
| `RENDIMIENTO.md` | **(v0.2)** Informe técnico de rendimiento |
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