# Café Origen · Motor de analítica v1.0

Motor de analítica para las ventas de Café Origen. Calcula indicadores de negocio, los presenta en un reporte por consola, sin necesidad de abrir el código, y mide cuánto cuesta cada función cuando los datos crecen.

## Instalación y primera ejecución

Requisitos: **Node.js (versión LTS)** y **Git**. No hay dependencias que instalar (no se usa `npm install`).

```
git clone https://github.com/ArleyTk/AlgoritmiaT2.git
cd AlgoritmiaT2/cafe-origen-analitica
node src/reporte.js            # reporte completo con los datos reales del Día 1 (12 ventas)
node src/reporte.js 100000     # reporte completo con 100.000 ventas generadas (tarda ≈ 0,2 s)
```

El reporte tiene nueve secciones: resumen general, ventas por ciudad, unidades por producto, top 3 por valor, resumen por día, clientes recurrentes, producto estrella por ciudad, combo de regalo, cliente para el cupón y mejor semana.

## Versiones del reporte

El proyecto tiene dos versiones del mismo reporte:

| Versión | Archivo | Cómo ejecutarla |
|---|---|---|
| PSeInt | [`ReporteCafeOrigen.psc`](ReporteCafeOrigen.psc) | Abrir en PSeInt y ejecutar |
| JavaScript (Node.js) | [`src/reporte.js`](src/reporte.js) | `node src/reporte.js` |

## Cómo ejecutarlo

### Versión PSeInt

1. Abre [`ReporteCafeOrigen.psc`](ReporteCafeOrigen.psc) en PSeInt.
2. Ejecútalo. Muestra los indicadores, el total por ciudad, el top 3 de productos y los casos borde (n = 0 y n = 1).

### Versión JavaScript

Requisito: tener Node.js instalado.

```
node src/reporte.js     # reporte completo para la gerencia (datos reales del Día 1)
node src/reporte.js 100000   # el mismo reporte con 100.000 ventas generadas (cualquier n sirve)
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

### Estrategias de resolución (v1.0)

```
node src/verificar-recurrentes.js   # original vs. Set vs. Map: mismos clientes (comparación ordenada)
node src/tiempos-recurrentes.js     # tabla de tiempos de las tres versiones (tarda ~40 s por la versión original)
node src/probar-combos.js           # combo de regalo (bruta vs. Map), traza, producto estrella y cupón
node src/probar-ventanas.js         # mejor semana (ventana deslizante) y par más cercano (dos punteros)
node src/comparar-versiones.js      # tiempo total del reporte v0.1 vs. v1.0 (tarda ~40 s por la v0.1)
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
- ¿Aguanta el motor cientos de miles de ventas? Sí: el reporte completo con 100.000 ventas tarda ≈ 0,2 s. Ver [`RENDIMIENTO.md`](RENDIMIENTO.md).
- ¿Qué clientes compran más de una vez? (versión rápida con `Set`, O(n))
- ¿Cuál es el producto estrella de cada ciudad?
- ¿Qué dos productos distintos suman exactamente el valor de una tarjeta de regalo (por ejemplo $ 87.000)?
- ¿A qué cliente le enviamos el cupón de regreso (el primero que compró una sola vez)?
- ¿Cuál fue la mejor semana de ventas del mes?
- ¿Qué dos productos suman lo más posible sin pasarse de un presupuesto? (`parMasCercano`)

## Estructura

```
ReporteCafeOrigen.psc      reporte en PSeInt (indicadores, ciudades, ranking, casos borde)
src/datos.js               datos de ventas
src/analitica.js           funciones de cálculo (puras); las de la sesión 5 aceptan un contador de operaciones
src/explorar.js            exploración de los datos
src/verificar.js           verificación ciclo vs. métodos y errores reportados
src/reporte.js             reporte final por consola (v1.0); acepta n: node src/reporte.js 100000
src/recurrentes.js         clientes recurrentes en O(n) con Set y Map (v1.0)
src/catalogo.js            catálogo de productos con su precio (v1.0)
src/combos.js              combo de regalo: fuerza bruta y versión con Map (v1.0)
src/frecuencias.js         producto estrella por ciudad y primer cliente único (v1.0)
src/ventas-diarias.js      totales diarios de septiembre, en miles de pesos (v1.0)
src/ventanas.js            ventana deslizante, dos punteros y totales diarios (v1.0)
src/verificar-recurrentes.js / tiempos-recurrentes.js   verificación y tiempos de la optimización (v1.0)
src/probar-combos.js / probar-ventanas.js               pruebas y trazas de los análisis nuevos (v1.0)
src/reporte-v01.js / comparar-versiones.js              línea base y comparación v0.1 vs. v1.0 (v1.0)
src/generador.js           generador de ventas aleatorias (v0.2)
src/verificar-generador.js prueba del generador (v0.2)
src/medir.js               medidor de operaciones (v0.2)
src/tiempos.js             tiempos y proyección de clientesRecurrentes (v0.2)
src/tiempo-100k.js         clientesRecurrentes con 100.000 ventas (v0.2)
src/tiempo-1m.js           funciones lineales con 1.000.000 de ventas (v0.2)
src/comparar-memoria.js    cadena vs. una pasada (v0.2)
RENDIMIENTO.md             informe técnico de rendimiento: complejidades, proyección y comparación v0.1 vs. v1.0
bitacora.md                diccionario de datos, casos borde, pseudocódigo, trazas, depuración y mediciones
```

## Decisiones de casos borde

- Arreglo vacío: totales en 0; `ventaMayor` y `primeraVenta` devuelven `null` (en PSeInt, `indiceVentaMayor` devuelve 0); ticket promedio 0; `clientesRecurrentes` devuelve `[]`.
- Las ciudades se normalizan con `trim()` y `toLowerCase()` (en PSeInt, con `recortar()` y `Minusculas()`).
- Una venta con cantidad 0 no cuenta como válida para el ticket promedio.
- Un día sin ventas devuelve todo en 0, nunca `NaN` ni error.
- `generarVentas(0)` devuelve `[]`.
- Producto estrella por ciudad: las ventas con cantidad 0 no cuentan y, en caso de **empate, gana el producto que apareció primero**.
- Cliente para el cupón: una venta con cantidad 0 no cuenta como compra; sin cliente único devuelve `null`.
- Combo de regalo: dos productos **distintos**; sin combinación devuelve `null` (con 84.000 no hay combo porque 42.000 + 42.000 sería el mismo producto).
- Mejor semana: con menos de 7 días (o k inválido) devuelve `null` y el reporte muestra "Datos insuficientes". Los días sin ventas cuentan como 0.

## Rendimiento (resumen)

`clientesRecurrentes` (la versión original, en `analitica.js`) es correcta pero O(n²): con 100.000 ventas tardó ≈ 35 s y con un millón tardaría cerca de una hora. **En la v1.0 el reporte usa `clientesRecurrentesSet`, que es O(n) y tarda ≈ 3 ms con 100.000 ventas** (≈ 11.600 veces más rápido, a cambio de memoria para guardar los clientes ya vistos). La versión original se conserva solo como línea base de comparación y no debe usarse con volúmenes grandes.

| Ventas | Reporte v0.1 | Reporte v1.0 |
|---|---|---|
| 10.000 | 393 ms | 65 ms |
| 100.000 | 32.380 ms | 183 ms |

Detalle, complejidades de todas las funciones y proyección en [`RENDIMIENTO.md`](RENDIMIENTO.md).

El detalle completo está en [`bitacora.md`](bitacora.md).
