# Lecturas para Todos

Consulta el catálogo de la biblioteca por género y revisa los préstamos por usuario. El catálogo abre con «Todos», agrupa los resultados por género y muestra hasta diez títulos en cada grupo, con sus copias disponibles y prestadas y los lectores con préstamos activos. El historial incluye las fechas de préstamo y de devolución prevista o efectiva.

## Ejecutar

Requiere Node.js 22.12 o posterior y npm. Desde la raíz del proyecto:

```sh
npm ci
npm run dev
```

Abre http://localhost:5173.

Para compilar y previsualizar:

```sh
npm run build
npm run preview
```

Para generar un HTML autónomo, ejecuta npm run build:html y abre dist-entrega/index.html desde el explorador de archivos.

## Estructura

- `src/App.jsx` contiene el catálogo y la vista de préstamos. React Router gestiona la navegación y Tailwind CSS la presentación responsiva.
- `src/store.js` gestiona el género seleccionado, el estado de las consultas y los datos cargados con Redux Toolkit.
- `src/api.js` consume REST con `GET /api/generos` y `GET /api/usuarios`, y GraphQL con `POST /api/graphql` y la consulta `Catalogo`.
- `src/mocks/` contiene el catálogo, el historial simulado, el esquema GraphQL y los manejadores de MSW. Las respuestas de ambas interfaces se derivan de los mismos datos.

## Pruebas

```sh
npm test
npm run test:e2e
```

Jest y React Testing Library generan el informe en `coverage/unit/lcov-report/index.html`. Cypress inicia una instancia de Vite en el puerto 5175 y registra la cobertura de código con Istanbul. El informe queda en `coverage/e2e/index.html`.
