# Plan de pruebas manuales

1. Abrir `index.html` y comprobar que se visualiza el panel Resumen.
2. Ir a Registrar postulante y comprobar que se genera un código CNA27.
3. Intentar guardar con campos obligatorios vacíos: debe mostrar validación.
4. Ingresar DNI con menos de 8 dígitos: no debe permitir guardar.
5. Ingresar teléfono con menos de 9 dígitos: no debe permitir guardar.
6. Seleccionar Puno → San Román → Juliaca en domicilio: los combos deben encadenarse.
7. Registrar un postulante ficticio con datos completos: debe aparecer en Postulantes inscritos.
8. Actualizar el navegador: el registro debe permanecer en ese navegador.
9. Buscar por DNI, código o nombre y filtrar por modalidad.
10. Abrir la ficha y usar Imprimir ficha.
11. Exportar CSV y verificar que se descarga el archivo.
12. Eliminar un registro y comprobar que desaparece.
13. Cargar imagen JPG/PNG menor de 1 MB y comprobar la vista previa.
14. Probar consulta DNI solo con una clave de prueba y un entorno autorizado. Si falla por CORS, no publicar la clave en el repositorio.
