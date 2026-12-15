# Café Origen · Motor de analítica v0.2

Motor de analítica para las ventas de Café Origen. Calcula indicadores de negocio, los presenta en un reporte por consola, sin necesidad de abrir el código, y mide cuánto cuesta cada función cuando los datos crecen.

El proyecto tiene dos versiones del mismo reporte:

| Versión | Archivo | Cómo ejecutarla |
|---|---|---|
| PSeInt | [`ReporteCafeOrigen.psc`](../ReporteCafeOrigen.psc) | Abrir en PSeInt y ejecutar |
| JavaScript (Node.js) | [`src/reporte.js`](src/reporte.js) | `node src/reporte.js` |

## Cómo ejecutarlo

### Versión PSeInt

1. Abre [`ReporteCafeOrigen.psc`](../ReporteCafeOrigen.psc) en PSeInt.
2. Ejecútalo. Muestra los indicadores, el total por ciudad, el top 3 de productos y los casos borde (n = 0 y n = 1).

### Versión JavaScript

Requisito: tener Node.js instalado.

```
node src/reporte.js     # reporte completo para la gerencia
node src/verificar.js   # compara ciclos vs. métodos (todo debe decir OK) y reproduce los errores reportados
node src/analitica.js   # pruebas de las funciones (completo, un elemento, vacío)
node src/explorar.js    # exploración de los datos
```

### Análisis de rendimiento (v0.2)

```
node src/verificar-generador.js   # comprueba el generador con n = 0, 12 y 1.000
node src/medir.js                 # operaciones por función con n = 10 a 10.000
node src/tiempos.js               # tiempo de clientesRecurrentes duplicando n y proyección
node src/tiempo-100k.js           # ~30 s: clientesRecurrentes con 100.000 ventas (no ejecutar si tu estimación pasa de 2 min)
node src/tiempo-1m.js             # tiempo de las funciones lineales con 1.000.000 de ventas
node src/comparar-memoria.js      # cadena vs. una pasada
```

## Qué preguntas responde

- ¿Cuánto hemos vendido en total y cuántas unidades?
- ¿Cuál es el ticket promedio?
- ¿Cuál fue la venta de mayor valor?
- ¿Cuánto vendimos en cada ciudad?
- ¿Cuántas unidades se vendieron de cada producto?
- ¿Cuáles son los 3 productos que más dinero generan?
- ¿Cómo le fue a un día específico (incluso si no hubo ventas)?
- ¿Qué clientes compran más de una vez? (`clientesRecurrentes`, ver advertencia de rendimiento)
- ¿Aguanta el motor cientos de miles de ventas? Ver [`RENDIMIENTO.md`](RENDIMIENTO.md).

## Estructura

```
../ReporteCafeOrigen.psc   reporte en PSeInt (indicadores, ciudades, ranking, casos borde)
src/datos.js               datos de ventas
src/analitica.js           funciones de cálculo (puras); las de la sesión 5 aceptan un contador de operaciones
src/explorar.js            exploración de los datos
src/verificar.js           verificación ciclo vs. métodos y errores reportados
src/reporte.js             reporte por consola
src/generador.js           generador de ventas aleatorias (v0.2)
src/verificar-generador.js prueba del generador (v0.2)
src/medir.js               medidor de operaciones (v0.2)
src/tiempos.js             tiempos y proyección de clientesRecurrentes (v0.2)
src/tiempo-100k.js         clientesRecurrentes con 100.000 ventas (v0.2)
src/tiempo-1m.js           funciones lineales con 1.000.000 de ventas (v0.2)
src/comparar-memoria.js    cadena vs. una pasada (v0.2)
RENDIMIENTO.md             informe técnico de rendimiento (v0.2)
bitacora.md                diccionario de datos, casos borde, pseudocódigo, trazas, depuración y mediciones
```

## Decisiones de casos borde

- Arreglo vacío: totales en 0; `ventaMayor` y `primeraVenta` devuelven `null` (en PSeInt, `indiceVentaMayor` devuelve 0); ticket promedio 0; `clientesRecurrentes` devuelve `[]`.
- Las ciudades se normalizan con `trim()` y `toLowerCase()` (en PSeInt, con `recortar()` y `Minusculas()`).
- Una venta con cantidad 0 no cuenta como válida para el ticket promedio.
- Un día sin ventas devuelve todo en 0, nunca `NaN` ni error.
- `generarVentas(0)` devuelve `[]`.

## Advertencia de rendimiento

`clientesRecurrentes` es correcta pero O(n²): con 100.000 ventas tardó ≈ 34 s y con un millón tardaría cerca de una hora. Está documentado en [`RENDIMIENTO.md`](RENDIMIENTO.md) y se optimiza en la siguiente sesión.

El detalle completo está en [`bitacora.md`](bitacora.md).