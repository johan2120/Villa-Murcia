const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
const http = require('http');
const server = http.createServer(app);
const setupSockets = require('./socket');
const pedidoRoutes = require('./routes/pedido.routes');
const mensajeRoutes = require('./routes/mensaje.routes');
const usuarioController = require('./controllers/usuario.controller');

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send('Villa Murcia API');
});

// Rutas
app.use('/api/auth', require('./routes/auth.routes'));

const productoRoutes = require('./routes/producto.routes');

app.use('/api/productos', productoRoutes);

app.use('/api/reservas', require('./routes/reserva.routes'));

app.use('/api/pedidos', pedidoRoutes);

app.use('/api/mensajes', require('./routes/mensaje.routes'));

app.use('/api/usuarios', require('./routes/usuario.routes'));




setupSockets(server);


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
