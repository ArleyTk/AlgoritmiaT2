# RENDIMIENTO.md · Motor de analítica Café Origen v1.0

**Objetivo:** documentar con evidencia si el motor soporta el volumen esperado por el marketplace (cientos de miles de ventas al año).

> **Estado:** las secciones 1 a 4 son el informe de la v0.2 y se conservan. La v1.0 agregó filas a la tabla de complejidad (sección 1) y las secciones **5** (optimización de clientes recurrentes), **6** (comparación v0.1 vs. v1.0) y **7** (riesgos en la v1.0). El plan de la sección 4 se implementó en el MiniReto 9.

**Cómo se midió:** las operaciones, con un contador (`src/medir.js`); los tiempos, con `console.time` y `performance.now` (`src/tiempos.js`, `src/tiempo-100k.js`, `src/tiempo-1m.js`). Los tiempos se midieron en una sola máquina (Node v22, servidor Linux con Intel Xeon de 1 núcleo) y cambian de un computador a otro; las operaciones y las proporciones, no. Las referencias entre paréntesis apuntan a las secciones de [`bitacora.md`](bitacora.md).

## Operaciones medidas por tamaño de entrada

Medido con `node src/medir.js` (cuenta operaciones, no segundos). Detalle y comparación con mi predicción en Bitácora §10.

| Función | n = 10 | n = 100 | n = 1.000 | n = 10.000 | Complejidad |
|---|---|---|---|---|---|
| `totalVendido` | 10 | 100 | 1.000 | 10.000 | O(n) |
| `unidadesVendidas` | 10 | 100 | 1.000 | 10.000 | O(n) |
| `ventaMayor` | 20 | 200 | 2.000 | 20.000 | O(n) |
| `primeraVenta` | 1 | 1 | 1 | 1 | O(1) |

## 1. Tabla de complejidad

*n = número de ventas, c = ciudades distintas, p = productos distintos, r = clientes recurrentes, d = ventas del día.*

| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `valorVenta` | O(1) | O(1) | una multiplicación |
| `primeraVenta` | O(1) | O(1) | un acceso por índice; 1 operación con n = 10 a 10.000 (Bitácora §10) |
| `totalVendido` | O(n) | O(1) | 1 operación por venta; × 10 al multiplicar n × 10 (§10) |
| `unidadesVendidas` | O(n) | O(1) | igual (§10) |
| `ventaMayor` | O(n) | O(1) | 2n operaciones (visita + comparación); se quita la constante (§10) |
| `ticketPromedio` | O(n) | O(1) | un recorrido con dos acumuladores |
| `ventasPorCiudad` | O(n) | O(1) | un recorrido con comparación de texto |
| `totalVendidoM` | O(n) | O(1) | un `reduce` |
| `unidadesVendidasM` | O(2n) → O(n) | O(n) | `map` crea un arreglo de n cantidades y luego `reduce` (§11.7) |
| `ventasPorCiudadM` | O(n) | O(n) | `filter` y `map` crean arreglos intermedios (§11.7) |
| `totalPorCiudad` (una pasada) | O(n) | O(c) | un `reduce`; un valor por ciudad (§11.6) |
| `totalPorCiudadCadena` | O(4n) → O(n) | O(n) | 4 recorridos y 3 arreglos nuevos (§11.6) |
| `unidadesPorProducto` | O(n) | O(p) | un recorrido; un valor por producto |
| `topProductosPorValor` | O(n + p log p) | O(p) | un recorrido para agrupar y `sort` sobre p productos |
| `ventasDelDia` | O(n) | O(d) | `filter` y recorridos sobre las ventas del día |
| **`clientesRecurrentes`** | **O(n²)** | O(r) | n(n − 1)/2 comparaciones: 499.500 con n = 1.000 y 127.992.000 con n = 16.000 (§11.2, §11.3) |
| `clientesRecurrentesSet` *(v1.0)* | O(n) | O(k) | un recorrido; `has` y `add` cuestan O(1) en promedio; k = clientes distintos (Bitácora §13) |
| `comprasPorCliente` *(v1.0)* | O(n) | O(k) | un recorrido con un `Map` cliente → compras (§13) |
| `clientesRecurrentesMap` *(v1.0)* | O(n) | O(k) | contar con el Map (O(n)) y recorrer sus k entradas (§13) |
| `comboRegaloBruta` *(v1.0)* | O(m²) | O(1) | prueba todos los pares del catálogo (m productos) (§14) |
| `comboRegalo` *(v1.0)* | O(m) | O(m) | un solo recorrido del catálogo con un `Map` precio → producto (§14) |
| `productoEstrellaPorCiudad` *(v1.0)* | O(n) | O(c·p) | un `Map` por ciudad con un contador por producto (§14) |
| `primerClienteUnico` *(v1.0)* | O(n) | O(k) | dos recorridos (O(2n) → O(n)) y un `Map` (§14) |
| `mejorSemanaBruta` *(v1.0)* | O(n·k) | O(1) | suma cada bloque de k días desde cero (§15) |
| `mejorSemana` *(v1.0)* | O(n) | O(1) | ventana deslizante: suma el que entra y resta el que sale (§15) |
| `parMasCercano` *(v1.0)* | O(m log m) | O(m) | `sort` O(m log m) y dos punteros O(m); trabaja sobre una copia ordenada (§15) |
| `totalesDiarios` *(v1.0)* | O(n + d) | O(d) | agrupa las ventas por fecha en un `Map` y recorre los d días (§16) |

*Letras nuevas de la v1.0: m = productos del catálogo, k = clientes distintos. `clientesRecurrentes` (O(n²)) se conserva como línea base de comparación; el reporte final usa `clientesRecurrentesSet`.*

`includes` dentro de `clientesRecurrentes` solo se ejecuta cuando los clientes coinciden, así que no cambia el O(n²) (§11.5).

## 2. Proyección con 1.000.000 de ventas

| Función | Tiempo | Origen del dato |
|---|---|---|
| `totalVendido` | ≈ 36 ms | **medido** (`tiempo-1m.js`) |
| `unidadesVendidas` | ≈ 12 ms | **medido** |
| `ventaMayor` | ≈ 14 ms | **medido** |
| `primeraVenta` | < 1 ms | **medido** |
| `ticketPromedio` | ≈ 16 ms | **medido** |
| `ventasPorCiudad` | ≈ 35 ms | **medido** |
| `totalVendidoM` / `unidadesVendidasM` / `ventasPorCiudadM` | ≈ 11 / 17 / 44 ms | **medido** |
| `unidadesPorProducto` | ≈ 40 ms | **medido** |
| `topProductosPorValor` | ≈ 44 ms | **medido** |
| `totalPorCiudad` (una pasada) | ≈ 73 ms | **medido** |
| `totalPorCiudadCadena` | ≈ 615 ms | **medido** |
| **`clientesRecurrentes`** | **≈ 51 a 59 min** | **estimado** (no se ejecutó) |

**Cómo se estimó `clientesRecurrentes`** (§11.4): con n = 16.000 tardó 790 ms (medido). Con n = 100.000 el tiempo crece (100.000 / 16.000)² ≈ 39 veces → ≈ 31 s estimados; la ejecución real tardó **35,1 s (medido)**. Para n = 1.000.000, el tiempo crece 100 veces respecto a 100.000 → 35,1 s × 100 ≈ **59 min** (51 min si se parte de los 16.000).

**Conclusión:** las funciones lineales responden en menos de un segundo con un millón de ventas. El reporte de clientes recurrentes tardaría cerca de una hora.

## 3. Riesgos (de mayor a menor)

| # | Función | Riesgo | Motivo |
|---|---|---|---|
| 1 | `clientesRecurrentes` | **Alto** | O(n²): al duplicar las ventas el tiempo se multiplica por ≈ 4 (promedio medido: 3,9; §11.3). Con un millón de ventas, cerca de una hora. Es la que se rompe primero. |
| 2 | `totalPorCiudadCadena` | Medio (memoria) | O(n) en espacio: 3 arreglos del tamaño de las ventas y ≈ 8,4 veces más lenta que la de una pasada con n = 1.000.000 (§11.6). No se usa en el motor. |
| 3 | `unidadesVendidasM`, `ventasPorCiudadM` | Bajo (memoria) | O(n) en espacio por los arreglos intermedios (§11.7); tiempo similar al de los ciclos. |
| 4 | `topProductosPorValor` | Bajo | `sort` sobre p productos; crece con los productos, no con las ventas. |
| 5 | `totalPorCiudad`, `unidadesPorProducto` | Bajo | O(n) con espacio O(c) y O(p). Pasarían a O(n) en espacio solo si cada venta trajera una ciudad o un producto distinto. |
| 6 | `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `ventasDelDia` | Muy bajo | O(n), con espacio constante (`ventasDelDia`: O(d)). Entre 12 y 36 ms con un millón de ventas. |
| 7 | `primeraVenta`, `valorVenta` | Ninguno | O(1). |

## 4. Plan de optimización (propuesto en la v0.2; implementado en la v1.0, ver sección 5)

**¿Qué trabajo se repite?** Cada venta vuelve a buscar su cliente en todas las ventas que le siguen. Un mismo cliente se compara muchas veces con los mismos datos.

**¿Qué se puede guardar para no buscarlo otra vez?** Un registro de los clientes que ya se vieron.

**Idea:** recorrer el arreglo **una sola vez**. Para cada venta, mirar en el registro si ese cliente ya apareció:
- si no estaba, se anota como "visto";
- si ya estaba, se anota como "recurrente" (una sola vez).

Consultar un registro (una estructura de tipo `Set` o `Map`) cuesta O(1) en promedio, en lugar de recorrer todas las ventas restantes.

| | Actual | Esperado |
|---|---|---|
| Tiempo | O(n²) | **O(n)** |
| Espacio | O(r) | O(k), k = clientes distintos (se paga memoria extra a cambio de tiempo) |
| Con n = 1.000.000 | ≈ 51 a 59 min | menos de 1 segundo (por analogía con las demás funciones lineales: 12 a 73 ms) |

La implementación queda para la próxima sesión (`Map` y `Set`). Hasta entonces, `clientesRecurrentes` debe correrse solo con volúmenes pequeños.

*Actualización v1.0: el plan se implementó en el MiniReto 9 (`src/recurrentes.js`). Resultados en las secciones 5 y 6.*

## 5. Optimización de clientes recurrentes (v1.0)

Medido con `node src/tiempos-recurrentes.js` (Set y Map: mediana de 7 ejecuciones; original: 1 ejecución). Procedimiento y verificación en Bitácora §13.

| n | Original O(n²) (ms) | Set (ms) | Map (ms) | Set: factor vs. n anterior |
|---|---|---|---|---|
| 1.000 | 6,07 | 0,09 | 0,11 | – |
| 10.000 | 335,34 | 0,29 | 0,27 | 3,1 |
| 100.000 | 34.344,52 | 2,95 | 2,52 | 10,3 |
| 1.000.000 | no se ejecuta (≈ 1 hora, §2) | 30,03 | 25,97 | 10,2 |

- **Crecimiento:** al multiplicar n por 10 la original se multiplica por ≈ 100 (de 335 ms a 34.345 ms: × 102); Set y Map, por ≈ 10 (× 10,3 y × 10,2). Eso es lo que distingue O(n²) de O(n). El factor de 3,1 entre 1.000 y 10.000 sale bajo porque con tiempos de décimas de milisegundo pesa el ruido de la máquina.
- **Mejora con 100.000 ventas:** de 34,3 s a 2,95 ms con Set (≈ 11.600 veces más rápido) y a 2,52 ms con Map. Cumple con holgura la exigencia del marketplace (menos de 1 segundo con 100.000 ventas).
- **Mismos resultados:** las tres versiones devuelven los mismos clientes con los datos del Día 1 y con 5.000 ventas generadas (comparación ordenada, Bitácora §13). El orden cambia porque la original agrega al cliente al encontrar la primera pareja y la del Set al ver la segunda compra.
- **Costo:** memoria. El Set (o el Map) guarda hasta un elemento por cliente distinto: **O(k) en espacio, y k puede llegar a ser n** si todos los clientes fueran distintos. Se cambia memoria por tiempo.
- **Matiz:** `has`, `add`, `get` y `set` cuestan O(1) **en promedio**, no en el peor caso (colisiones de la tabla hash).

## 6. Comparación v0.1 vs. v1.0 (reporte completo)

Medido con `node src/comparar-versiones.js`: cada reporte se ejecuta como un proceso aparte, como lo haría la gerente, y se mide el tiempo total (arrancar Node, generar las ventas, calcular todas las secciones e imprimir).

- **v0.1 (línea base):** `src/reporte-v01.js` = el reporte original de la v0.1 más la sección de clientes recurrentes con la versión cuadrática, que es la que existía antes de optimizar (la v0.1 original no incluía esa sección; se agrega para que la comparación sea justa).
- **v1.0:** `src/reporte.js` con las versiones optimizadas y las secciones nuevas (recurrentes, producto estrella, combo, cupón y mejor semana).

| Ventas | v0.1 (ms) | v1.0 (ms) | Mejora |
|---|---|---|---|
| 10.000 | 393 | 65 | 6 veces más rápido |
| 100.000 | 32.380 (≈ 32 s) | 183 | 177 veces más rápido |
| 1.000.000 | ≈ 1 hora (estimado, sección 2) | ≈ 895 (medido con `node src/reporte.js 1000000`) | ≈ 4.000 veces (estimado) |

La mejora crece con n porque la v0.1 es cuadrática y la v1.0 es lineal: con 10.000 ventas se nota poco y con 100.000 es de dos órdenes de magnitud. La v1.0 genera 100.000 ventas e imprime las nueve secciones en menos de 0,2 s; el criterio de entrega era menos de 5 s.

**Ninguna función del reporte final es O(n²).** Se comprobó duplicando n de 500.000 a 1.000.000 y midiendo el factor de crecimiento (una función lineal ≈ 2; una cuadrática ≈ 4). Los factores salieron entre 1,8 y 2,2 (en `totalesDiarios`, una primera medición dio 3,2 por ruido del recolector de basura; con la mediana de 7 ejecuciones dio 2,1):

| Función del reporte | n = 500.000 (ms) | n = 1.000.000 (ms) | Factor al duplicar |
|---|---|---|---|
| `totalVendido` | 6,9 | 12,2 | 1,76 |
| `unidadesVendidas` | 5,9 | 10,7 | 1,82 |
| `ventaMayor` | 5,5 | 11,6 | 2,10 |
| `ticketPromedio` | 6,1 | 13,0 | 2,15 |
| `totalPorCiudad` | 36,3 | 69,7 | 1,92 |
| `unidadesPorProducto` | 19,2 | 39,1 | 2,03 |
| `topProductosPorValor` | 20,6 | 40,0 | 1,94 |
| `ventasDelDia` | 8,4 | 17,0 | 2,02 |
| `clientesRecurrentesSet` | 15,8 | 32,1 | 2,03 |
| `productoEstrellaPorCiudad` | 50,7 | 90,9 | 1,79 |
| `primerClienteUnico` | 26,9 | 53,3 | 1,98 |
| `totalesDiarios` | 19,9 (mediana) | 41,7 (mediana) | 2,09 |

`comboRegalo`, `mejorSemana` y `parMasCercano` no recorren las ventas: trabajan sobre el catálogo (8 productos) y sobre 7 a 30 totales diarios.

## 7. Riesgos en la v1.0 (de mayor a menor)

El riesgo alto de la v0.2 (`clientesRecurrentes`, O(n²)) **desapareció del reporte**. Los riesgos que quedan son pequeños:

| # | Función | Riesgo | Motivo |
|---|---|---|---|
| 1 | `clientesRecurrentesSet`, `comprasPorCliente`, `primerClienteUnico` | Bajo (memoria) | O(k) en espacio, con k = clientes distintos. En el peor caso (cada venta de un cliente distinto) k = n y el Set o el Map guardan un elemento por venta. Con los 50 clientes de las pruebas es insignificante. |
| 2 | `productoEstrellaPorCiudad` | Bajo | O(c·p) en espacio; crece con las ciudades y los productos, no con las ventas. Fue la función más lenta de las nuevas con un millón de ventas (≈ 91 ms). |
| 3 | `totalesDiarios` | Bajo | O(d) en espacio; crece con los días del historial. |
| 4 | `parMasCercano`, `comboRegalo` | Muy bajo | Dependen del tamaño del catálogo (m = 8), no de las ventas. `parMasCercano` ordena: O(m log m). |
| 5 | `Map` y `Set` en general | Nota | Su O(1) es **promedio**; con muchas colisiones puede degradarse. No se observó en las mediciones. |
| 6 | `clientesRecurrentes` (original), `totalPorCiudadCadena`, `mejorSemanaBruta`, `comboRegaloBruta` | Solo comparación | Se conservan como línea base. **No deben usarse con volúmenes grandes.** |
