// ------------------------------
// 🌍 Configuración base
// ------------------------------
import express from 'express';
import handlebars from 'express-handlebars';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import passport from 'passport';
import dotenv from 'dotenv';

// Rutas
import productRouter from './routes/productRouter.js';
import cartRouter from './routes/cartRouter.js';
import viewsRouter from './routes/viewsRouter.js';
import sessionsRouter from './routes/sessionsRouter.js'; // ✅ nuevo

// Config utilidades y Passport
import __dirname from './utils/constantsUtil.js';
import websocket from './websocket.js';
import initializePassport from './config/passport.js';

// ------------------------------
// 🌱 Configuración inicial
// ------------------------------
dotenv.config();
const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Handlebars (si ya lo tenías configurado)
app.engine('handlebars', handlebars.engine());
app.set('views', __dirname + '/views');
app.set('view engine', 'handlebars');
app.use(express.static(__dirname + '/public'));

// ------------------------------
// 🔐 Inicializar Passport
// ------------------------------
initializePassport();
app.use(passport.initialize());

// ------------------------------
// 🚏 Rutas
// ------------------------------
app.use('/api/products', productRouter);
app.use('/api/carts', cartRouter);
app.use('/', viewsRouter);
app.use('/api/sessions', sessionsRouter); // 🔥 rutas de login/register/current

// ------------------------------
// 🧩 Conexión a MongoDB
// ------------------------------
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';

mongoose.connect(MONGO_URI)
  .then(() => {
    const PORT = process.env.PORT || 4000;
    const httpServer = app.listen(PORT, () => console.log(`✅ Servidor escuchando en puerto ${PORT}`));

    // Websockets (si tu proyecto ya los usa)
    const io = new Server(httpServer);
    websocket(io);
  })
  .catch(err => console.error('❌ Error conectando a MongoDB:', err));
