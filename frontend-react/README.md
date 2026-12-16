# ProSpin · Desarrollo Fullstack II
Evaluación Final Transversal, diciembre de 2026. Frontend React 18, Bootstrap 5 y Vite. Incluye el catálogo, las fotos locales disponibles y una guía breve en video.

## Inicio local
1. Inicia Spring Boot en el puerto 8080. Usa una base de prueba.
2. Abre una terminal en esta carpeta con Node.js 22 o 24 y npm.
3. Ejecuta `npm ci`, después `npm test` y por último `npm run dev`.
4. Abre http://localhost:5173 y registra un cliente. Para tareas administrativas usa la cuenta local indicada en el README de Java.
5. En Administración puedes crear, consultar, editar y eliminar un producto temporal. Usa un código único. La creación de categorías es independiente del menú comercial, que clasifica por descripción.
6. Para verificar la compilación ejecuta `npm run build`. El sitio compilado queda en dist.

La aplicación usa rutas relativas. La variable de proceso API_URL cambia el destino del proxy de Vite. Si cambias el origen de la tienda, ajusta CORS_ALLOWED_ORIGINS y PUBLIC_URL en Spring Boot. Para publicar, sirve el contenido de dist en la raíz de la tienda y reenvía /api/ al backend conservando la ruta. Vite no proporciona ese proxy en los archivos estáticos.

## Pruebas
Karma y Jasmine ejecutan 48 casos en jsdom. Al terminar, abre coverage/html/index.html para revisar líneas, ramas, sentencias y funciones. En evidencias se conserva el resumen de la entrega. Las pruebas de interfaz simulan la red. El video de Ayuda documenta una sesión con la API local y un pago simulado.

## Información de la sesión
La cuenta, el carrito y los favoritos se guardan en sessionStorage. Salir elimina la sesión. La tienda usa la foto disponible del mismo identificador y una imagen neutra cuando no hay archivo. Las fotos provienen del repositorio DSY1104-004D del proyecto.
