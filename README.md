# Chat en Tiempo Real con Socket.IO

Aplicación de chat en tiempo real construida con Socket.IO, Express y SQLite. Tutorial de la página oficial de socket.io.



## Tecnologías

- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **Socket.IO** - Comunicación en tiempo real (WebSockets)
- **SQLite** - Base de datos para persistencia de mensajes

## Características

- Chat en tiempo real entre múltiples usuarios
- Persistencia de mensajes en base de datos
- Recuperación automática de conexión
- Escalabilidad con Node.js Cluster

## Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/tutorialSocketIO.git

# Entrar al directorio
cd tutorialSocketIO

# Instalar dependencias
npm install

# Iniciar el servidor
node index.js
```

## Uso

Abrir en el navegador: `http://localhost:3000`

Para probar el chat, abre múltiples pestañas o ventanas del navegador.

## Estructura del proyecto

```
├── index.js        # Servidor principal
├── client.js       # Lógica del cliente
├── index.html      # Interfaz del chat
├── package.json    # Dependencias
└── .gitignore      # Archivos ignorados
```

## Autor

Emiliano Becerra
