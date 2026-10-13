const path = require('path');
const http = require('http');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const routerTareas = require('./Router/router');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));


//  MIDDLEWARE: Validación de API Key por header
const validarApiKey = (req, res, next) => {
  const keyRecibida = req.headers['x-api-key'];

  if (!keyRecibida) {
    return res.status(401).json({
      error: 'No autorizado. Debes enviar el header x-api-key.'
    });
  }
  if (keyRecibida.trim() !== process.env.API_KEY.trim()) {
    return res.status(403).json({
      error: 'API Key inválida.'
    });
  }
  next(); 
};

// Middleware de logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rutas de la API protegidas con API Key
app.use('/api/tareas', validarApiKey, routerTareas);


app.get('/vista/nota/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const PUERTO = process.env.PORT || 3000;

  const opciones = {
    hostname: 'localhost',
    port: PUERTO,
    path: `/api/tareas/${id}`,
    method: 'GET',
    headers: {
      'x-api-key': process.env.API_KEY  // ← la llamada interna también envía la key
    }
  };

  const peticion = http.request(opciones, (apiRes) => {
    let data = '';
    apiRes.on('data', chunk => data += chunk);
    apiRes.on('end', () => {
      try {
        const tarea = JSON.parse(data);
        if (tarea.error) {
          return res.status(404).send('<p>Tarea no encontrada</p>');
        }
        res.render('nota', { tarea });
      } catch (e) {
        res.status(500).send('<p>Error al renderizar la nota</p>');
      }
    });
  });

  peticion.on('error', () => {
    res.status(500).send('<p>Error interno</p>');
  });

  peticion.end();
});

// 404 para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'No se encontró la ruta solicitada' });
});

const PUERTO = process.env.PORT || 3000;
app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
  console.log('API Key cargada:', process.env.API_KEY ? '✔ OK' : '⚠ No definida en .env');
});