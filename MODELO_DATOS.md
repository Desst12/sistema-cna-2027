# Modelo de datos lógico (demostración)

Entidad principal: `Postulante`.

| Campo | Tipo lógico | Regla |
|---|---|---|
| code | string | Código local CNA27-##### |
| dni | string | 8 dígitos; único dentro del navegador |
| paternalSurname | string | Obligatorio |
| maternalSurname | string | Obligatorio |
| names | string | Obligatorio |
| modality | string | CNA / Ordinario / Primeros puestos / Exonerado |
| shift | string | Mañana / Tarde / Noche |
| firstProgram | string | Obligatorio |
| secondProgram | string | Opcional y distinto de primera opción |
| birthDate | date string | Opcional |
| age | integer | Calculado en interfaz |
| phone | string | 9 dígitos; obligatorio |
| email | string | Opcional; formato validado si se ingresa |
| address | string | Obligatorio |
| homeDepartment / homeProvince / homeDistrict | string | Ubicación seleccionada |
| school | string | Institución educativa de procedencia |
| graduationYear | integer | Año de egreso |
| photo | data URL | Imagen opcional, máximo 1 MB |
| createdAt | ISO datetime | Fecha de registro |
| status | string | Registrado (demo) |

En una futura base de datos relacional, `Postulante` debe relacionarse con `ProcesoAdmision`, `Modalidad`, `ProgramaEstudio`, `Turno`, `Ubigeo` y `UsuarioOperador`. La restricción de DNI y el código deben aplicarse en el servidor, no solo en JavaScript.
