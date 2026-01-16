let counter = 0;

const socket = io({
    auth: {
        serverOffset: 0
    },
    ackTimeout: 10000,
    retries: 3,
});

const form = document.getElementById("form");
const input = document.getElementById("input");
const message = document.getElementById("messages");



form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value) {
        const clientOffset = `${socket.id}-${counter++}`;
        /* Envio al servidor lo escrito en el input con el evento "chat" */
        socket.emit("chat", input.value, clientOffset);
        input.value = "";
    }
});

/* Escucho lo que me responde el servidor en el evento "chat" */
socket.on("chat", (msg, serverOffset) => {
    const item = document.createElement("li");
    item.textContent = msg;
    message.appendChild(item);
    window.scrollTo(0, document.body.scrollHeight);
    /* Actualizar el offset del servidor para sincronizar mensajes futuros */
    socket.auth.serverOffset = serverOffset;
})