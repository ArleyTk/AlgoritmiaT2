# Café Origen · Motor de analítica v0.1

Motor de analítica para las ventas de Café Origen. Calcula indicadores de negocio y los presenta en un reporte por consola, sin necesidad de abrir el código.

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

## Qué preguntas responde

- ¿Cuánto hemos vendido en total y cuántas unidades?
- ¿Cuál es el ticket promedio?
- ¿Cuál fue la venta de mayor valor?
- ¿Cuánto vendimos en cada ciudad?
- ¿Cuántas unidades se vendieron de cada producto?
- ¿Cuáles son los 3 productos que más dinero generan?
- ¿Cómo le fue a un día específico (incluso si no hubo ventas)?

## Estructura

```
../ReporteCafeOrigen.psc   reporte en PSeInt (indicadores, ciudades, ranking, casos borde)
src/datos.js               datos de ventas
src/analitica.js           funciones de cálculo (puras)
src/explorar.js            exploración de los datos
src/verificar.js           verificación ciclo vs. métodos y errores reportados
src/reporte.js             reporte por consola
bitacora.md                diccionario de datos, casos borde, pseudocódigo, trazas y depuración
```

## Decisiones de casos borde

- Arreglo vacío: totales en 0; `ventaMayor` devuelve `null` (en PSeInt, `indiceVentaMayor` devuelve 0); ticket promedio 0.
- Las ciudades se normalizan con `trim()` y `toLowerCase()` (en PSeInt, con `recortar()` y `Minusculas()`).
- Una venta con cantidad 0 no cuenta como válida para el ticket promedio.
- Un día sin ventas devuelve todo en 0, nunca `NaN` ni error.

El detalle completo está en [`bitacora.md`](bitacora.md).
