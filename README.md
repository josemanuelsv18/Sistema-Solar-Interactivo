# Sistema Solar a escala

Prototipo web interactivo construido con Vanilla JS, HTML, CSS y TypeScript.

## Ejecutar

```powershell
npm install
npm run build
npm run start
```

Luego abre `http://localhost:4173`.

## Estructura

```text
index.html
server.mjs
src/
  main.ts
  styles.css
  types.ts
  components/
    ControlPanel.ts
  constants/
    astronomy.ts
  core/
    SolarSystemSimulator.ts
  utils/
    formatters.ts
    scales.ts
dist/
```

## Modelo

Las distancias orbitales usan la distancia media al Sol en UA y se dibujan con
una escala `log10`. Los periodos orbitales vienen en el dataset; si falta un
periodo, el simulador aplica la Tercera Ley de Kepler como respaldo:

```text
T = T_tierra * sqrt(a^3)
```

El cálculo de distancia dinámica mide la separación euclidiana entre las
posiciones actuales de dos cuerpos en UA y la convierte a kilómetros con:

```text
1 UA = 149 597 870.7 km
```
