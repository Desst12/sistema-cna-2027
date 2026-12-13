# Arquitectura del sistema

## Tipo de aplicación

Aplicación web estática de una sola página lógica, sin framework y sin backend propio. La navegación entre Resumen, Registro, Postulantes y Configuración se controla desde JavaScript.

## Capas

- Presentación: `index.html` y `assets/css/styles.css`.
- Lógica de interfaz y reglas: `assets/js/app.js`.
- Persistencia demostrativa: `localStorage` del navegador.
- Servicio externo opcional: API REST de endpoint.pe para consulta DNI.
- Catálogo territorial: subconjunto local de UBIGEO de demostración.

## Flujo de inscripción

1. El operador abre Registrar postulante.
2. Selecciona proceso, modalidad, turno y programa.
3. Introduce DNI y consulta el servicio externo si configuró un token.
4. Completa los datos no entregados por la API.
5. JavaScript valida los campos requeridos y evita duplicados por DNI dentro del navegador.
6. Genera un código CNA27 correlativo local.
7. Guarda el registro en `localStorage`.
8. El panel administrativo actualiza sus indicadores y listado.

## Consideraciones

El correlativo solo es único dentro del almacenamiento de ese navegador. Para operación multiusuario se requiere backend y generación transaccional del código. No existe control de acceso real en esta versión.
