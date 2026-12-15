# RENDIMIENTO.md · Motor de analítica Café Origen v0.2

**Objetivo:** documentar con evidencia si el motor soporta el volumen esperado por el marketplace (cientos de miles de ventas al año).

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

## 4. Plan de optimización (no implementado)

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