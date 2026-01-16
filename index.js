const express = require("express");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const { join } = require("node:path");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const { availableParallelism } = require("node:os");
const cluster = require("node:cluster");
const { createAdapter, setupPrimary } = require("@socket.io/cluster-adapter");


if (cluster.isPrimary) {
    const numCPUs = availableParallelism();
    /* crear un proceso worker por cada núcleo disponible */
    /* recorrer nucleos y por cada nucleo un puerto nuevo a partir del 3000 */
    for (let i = 0; i < numCPUs; i++) {
        cluster.fork({
            PORT: 3000 + i
        });
    }
    /* Configurar el proceso primario como coordinador de mensajes entre workers (IPC) */
    return setupPrimary();
}


async function main() {
    /* Inicializar base de datos */
    const db = await open({
        filename: "chat.db",
        driver: sqlite3.Database
    });

    /* Crear tabla si no existe */
    await db.exec(`
            CREATE TABLE IF NOT EXISTS mensajes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_offset TEXT UNIQUE,
            content TEXT
        );
    `);

    /* Inicializo express para manejar las solicitudes */
    const app = express();
    /* Inicializo el server http*/
    const server = createServer(app);
    /* Inicializo socket.io */

    const io = new Server(server, {
        /* Habilitar recuperación automática de conexión y mensajes perdidos */
        connectionStateRecovery: {},
        adapter: createAdapter()
    })

    /* Servir archivos estaticos del directorio actual */
    app.use(express.static(__dirname));

    /* Solicitud get url "/"  devuelve plantilla html */
    app.get("/", (req, res) => {
        res.sendFile(join(__dirname, "index.html"));
    })

    /* 
        Conectar socket.io, 
        escuchar evento "chat" del cliente,
        emitir evento "chat" a todos los socket
    */
    io.on("connection", async (socket) => {
        socket.on("chat", async (msg, clientOffset, cb) => {
            let result;
            try {
                /* Almaceno el mensaje en la base de datos */
                /* Ingresar el contenido de msg dentro de la tabla "mensajes" */
                result = await db.run(`INSERT INTO mensajes (content, client_offset) VALUES (?, ?)`, msg, clientOffset)
            } catch (error) {
                if (error.errno === 19) {
                    cb();
                } else {

                }
                return;
            }
            /* Enviar el mensaje y el id del ultimo mensaje al cliente */
            io.emit("chat", msg, result.lastID);
            cb();
        });
        if (!socket.recovered) {
            /* Si la conexión no se recuperó automáticamente, recuperar mensajes perdidos desde la base de datos */
            try {
                await db.each(`SELECT id, content FROM mensajes WHERE id > ?`, [socket.handshake.auth.serverOffset || 0], (_err, row) => {
                    socket.emit("chat", row.content, row.id);
                })
            } catch (error) {
                console.error(error)
            }
        }
    });

    /* El servidor escucha el puerto process.env.PORT localhost:3000 */
    const port = process.env.PORT;
    server.listen(port, () => {
        console.log(`Servidor en el puerto ${process.env.PORT}`);
    });
}

main();

