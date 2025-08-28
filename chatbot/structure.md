# Estructura del Proyecto Chatbot

## Visión General

```
chatbot/
├── backend/                 # Código del servidor Node.js/Express
│   ├── src/
│   │   ├── config/         # Configuraciones
│   │   ├── controllers/    # Controladores de la API
│   │   ├── middlewares/    # Middlewares personalizados
│   │   │   ├── errorHandler.js  # Manejo centralizado de errores
│   │   │   └── security.js      # Middlewares de seguridad
│   │   ├── routes/         # Definición de rutas
│   │   │   ├── chatRoutes.js    # Rutas del chat
│   │   │   └── healthRoutes.js  # Rutas de salud
│   │   ├── services/       # Lógica de negocio
│   │   │   └── chatService.js   # Servicio principal del chat
│   │   └── index.js        # Punto de entrada del servidor
│   ├── scripts/
│   │   └── generate-cert.js     # Generación de certificados SSL
│   ├── data/               # Datos (preguntas/respuestas)
│   │   └── questions.json  # Base de conocimiento del chatbot
│   ├── healthcheck.js      # Script de verificación de salud
│   └── Dockerfile          # Configuración de Docker
│
├── frontend/               # Aplicación React
│   ├── public/            # Archivos estáticos
│   │   └── index.html     # Plantilla HTML principal
│   └── src/
│       ├── setupProxy.js   # Configuración del proxy para desarrollo
│       ├── index.js        # Punto de entrada de React
│       ├── App.js          # Componente principal de la aplicación
│       └── App.css         # Estilos principales
│
├── scripts/                # Scripts de utilidad
│   ├── generate-certs.ps1  # Generador de certificados (Windows)
│   └── generate-ssl.sh     # Generador de certificados (Linux/Mac)
│
├── certs/                  # Certificados SSL auto-generados
├── .env                    # Variables de entorno
└── docker-compose.yml      # Configuración de Docker Compose
```

## Explicación de la Estructura

### Backend (`/backend`)

#### 1. `src/config/`
- **Propósito**: Configuraciones centralizadas
- **Contenido**: Variables de entorno, rutas de archivos, configuraciones de base de datos

#### 2. `src/controllers/`
- **Propósito**: Maneja la lógica de las rutas HTTP
- **Contenido**: Funciones que procesan las peticiones y devuelven respuestas

#### 3. `src/middlewares/`
- **errorHandler.js**: Manejo centralizado de errores
- **security.js**: Middlewares de seguridad (CORS, rate limiting, sanitización)

#### 4. `src/routes/`
- **chatRoutes.js**: Endpoints principales del chat
- **healthRoutes.js**: Endpoints de monitoreo y salud

#### 5. `src/services/`
- **chatService.js**: Lógica principal del chatbot
  - Carga de preguntas/respuestas
  - Búsqueda de coincidencias
  - Gestión del estado del chat

### Frontend (`/frontend`)

#### 1. `public/`
- **index.html**: Punto de entrada HTML de la aplicación

#### 2. `src/`
- **App.js**: Componente principal de React
- **setupProxy.js**: Configuración del proxy para desarrollo
- **index.js**: Punto de entrada de React

### Scripts y Configuración

- **scripts/**: Scripts para generación de certificados SSL
- **certs/**: Almacena certificados SSL auto-generados
- **.env**: Variables de entorno
- **docker-compose.yml**: Configuración para despliegue con Docker

## Flujo de una Petición

1. **Frontend**: El usuario interactúa con la interfaz
2. **Proxy**: `setupProxy.js` redirige las peticiones al backend
3. **Rutas**: Las solicitudes llegan a los archivos en `backend/src/routes/`
4. **Middlewares**: Se aplican los middlewares de seguridad
5. **Controladores**: Se procesa la lógica de la petición
6. **Servicios**: Se accede a la lógica de negocio en `chatService.js`
7. **Respuesta**: Los datos viajan de vuelta al frontend
8. **Renderizado**: React actualiza la interfaz de usuario

## Configuración Importante

1. **Proxy de Desarrollo**:
   - `frontend/src/setupProxy.js` configura el proxy para evitar problemas de CORS
   - Redirige las peticiones de `/api` al servidor backend

2. **Certificados SSL**:
   - Los scripts en `scripts/` generan certificados autofirmados
   - Se almacenan en `certs/`
   - Configurados en `backend/src/index.js`

3. **Variables de Entorno**:
   - Puerto del servidor
   - Habilitar/deshabilitar HTTPS
   - Configuraciones de CORS

## Ventajas de esta Estructura

- **Separación Clara**: Frontend y backend completamente separados
- **Escalable**: Fácil de extender con nuevas funcionalidades
- **Segura**: Middlewares de seguridad implementados
- **Portátil**: Configuración lista para Docker
- **Mantenible**: Código organizado y documentado
