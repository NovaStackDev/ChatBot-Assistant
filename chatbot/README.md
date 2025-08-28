# 🤖 ChatBot Inteligente y Seguro

Un chatbot escalable y seguro construido con Node.js, Express y React, diseñado con las mejores prácticas de seguridad y arquitectura para entornos de producción.

## 🚀 Características

- **Arquitectura Segura**: HTTPS, Helmet, CORS estricto, rate limiting
- **Búsqueda Inteligente**: Coincidencia difusa con sugerencias
- **API RESTful**: Documentada y con manejo de errores
- **Escalable**: Listo para producción con opción de migrar a base de datos
- **Frontend React**: Interfaz moderna y accesible
- **Desarrollo**: Hot-reloading, ESLint, Prettier

## 📋 Requisitos Previos

- Node.js v16 o superior
- npm v7 o superior
- (Opcional) OpenSSL para generación de certificados

## 🛠️ Instalación

### 1. Clonar el repositorio

git clone <repository-url>
cd chatbot

### 2. Configuración del Backend

```bash
cd backend
npm install
cp .env.example .env  # Configure las variables de entorno según sea necesario
```

### 3. Configuración del Frontend

```bash
cd ../frontend
npm install
cp .env.example .env  # Configure las variables de entorno según sea necesario
```

### 4. Generar Certificados SSL (Opcional, para desarrollo local seguro)

En Windows (ejecutar como administrador):
```powershell
.\scripts\generate-certs.ps1
```

En macOS/Linux:
```bash
chmod +x scripts/generate-ssl.sh
./scripts/generate-ssl.sh
```

### 5. Iniciar la Aplicación

En una terminal (backend):
```bash
cd backend
npm run dev
```

En otra terminal (frontend):
```bash
cd frontend
npm start
```

### 6. Acceder a la Aplicación

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

O simplemente ejecute `setup-dev.ps1` para una configuración automática en Windows.
```

## 🚀 Ejecución

### Desarrollo (HTTP)

```bash
# En una terminal (backend)
cd backend
npm run dev

# En otra terminal (frontend)
cd frontend
npm start
```

### Desarrollo con HTTPS (recomendado)

```bash
# En una terminal (backend)
cd backend
npm run dev:https  # Genera certificados auto-firmados y ejecuta con HTTPS

# En otra terminal (frontend)
cd frontend
HTTPS=true npm start
```

### Producción

```bash
# Construir frontend
cd frontend
npm run build

# Iniciar backend
cd ../backend
npm install --production
npm start
```

## 🔐 Configuración de Seguridad

### Variables de Entorno

Crea un archivo `.env` en la carpeta `backend` basado en `.env.example`:

```env
# Server
PORT=3000
NODE_ENV=development

# Security
CORS_ORIGIN=https://tudominio.com
API_KEY=tu_api_key_secreta

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutos
RATE_LIMIT_MAX=100           # 100 peticiones por ventana

# HTTPS (opcional)
HTTPS_ENABLED=true
SSL_CERT_PATH=./certs/cert.pem
SSL_KEY_PATH=./certs/key.pem
```

### Generación de Certificados

Para desarrollo local, el comando `dev:https` genera automáticamente certificados auto-firmados. Para producción, reemplázalos con certificados de una autoridad certificadora (Let's Encrypt, etc.).

## 📚 Documentación de la API

### `GET /api/chat`

Obtiene la mejor respuesta para una pregunta.

**Parámetros:**
- `question` (requerido): La pregunta del usuario

**Ejemplo:**
```
GET /api/chat?question=¿Cómo estás?
```

**Respuesta exitosa (200 OK):**
```json
{
  "status": "ok",
  "type": "answer",
  "data": {
    "answer": "¡Estoy funcionando perfectamente, gracias por preguntar! ¿Y tú cómo estás?",
    "question": "¿Cómo estás?"
  }
}
```

### `POST /api/questions`

Añade una nueva pregunta-respuesta (requiere API key).

**Headers:**
- `X-API-Key`: Tu API key
- `Content-Type: application/json`

**Body:**
```json
{
  "question": "Nueva pregunta",
  "answer": "Nueva respuesta"
}
```

### `POST /api/reload`

Recarga las preguntas desde el archivo JSON (requiere API key).

## 🚀 Despliegue

### Opción 1: Docker (Recomendado)

```bash
docker-compose up --build
```

### Opción 2: Servidor Dedicado

1. Configura un servidor con Node.js
2. Configura un proxy inverso (Nginx/Apache) con SSL
3. Usa PM2 para mantener el proceso activo:
   ```bash
   npm install -g pm2
   pm2 start npm --name "chatbot-backend" -- start
   pm2 save
   pm2 startup
   ```

## 🔧 Migración a Base de Datos

1. Instala el driver de tu base de datos preferida (ej: `pg` para PostgreSQL)
2. Crea un nuevo servicio en `backend/src/services/database.js`
3. Actualiza `chatService.js` para usar la base de datos
4. Configura las variables de conexión en `.env`

## 📄 Licencia

MIT

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   El servidor estará disponible en `http://localhost:3000`

### Frontend

1. En una nueva terminal, navega al directorio del frontend:
   ```bash
   cd frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia la aplicación React:
   ```bash
   npm start
   ```
   La aplicación estará disponible en `http://localhost:3001`

## Cómo Agregar Preguntas

1. Abre el archivo `backend/data/questions.json`
2. Añade un nuevo objeto al array con el formato:
   ```json
   {
     "question": "Tu pregunta aquí",
     "answer": "La respuesta aquí"
   }
   ```
3. Guarda el archivo. No es necesario reiniciar el servidor.

## Personalización

### Umbral de Similitud
Puedes ajustar el umbral de similitud en `backend/src/index.js` modificando la constante `threshold` (actualmente en 0.3). Un valor más bajo hará que el bot sea más flexible, mientras que un valor más alto lo hará más estricto.

### Estilos
Los estilos se pueden modificar en `frontend/src/App.css`.

## Escalabilidad

Para manejar miles de usuarios, considera:

1. **Base de Datos**: Migrar de JSON a una base de datos como MongoDB o PostgreSQL.
2. **Caché**: Implementar Redis para almacenar en caché respuestas frecuentes.
3. **Balanceo de Carga**: Usar Nginx como balanceador de carga.
4. **Microservicios**: Dividir la aplicación en microservicios más pequeños.
5. **CDN**: Usar una CDN para servir archivos estáticos.

## Tecnologías Utilizadas

- **Backend**: Node.js, Express
- **Frontend**: React
- **Procesamiento de Lenguaje**: string-similarity
- **Estilos**: CSS puro con Flexbox

## Licencia

Este proyecto está bajo la Licencia MIT.
