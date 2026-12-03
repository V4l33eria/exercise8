# StarGram

## MockAPI: esquema del recurso `cards`
title (String), link (String), description (String), likes (Number), liked (Boolean), comments (Array).
La URL está en `utils/config.js`.

## Ejecutar
Abrir la carpeta con Live Server en VS Code (no con doble clic en index.html).

## CRUD
| Operación | Método | Ruta |
|---|---|---|
| Consulta | GET | /cards |
| Alta | POST | /cards |
| Cambio | PUT | /cards/:id |
| Baja | DELETE | /cards/:id |

## Validación
`scripts/components/FormValidator.js` revisa los formularios antes de llamar a la API.
El perfil se guarda en el navegador mientras `USER_PATH` sea `null`.
