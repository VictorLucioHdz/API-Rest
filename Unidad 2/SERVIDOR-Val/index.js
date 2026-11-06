const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors    = require('cors');
const routerTareas = require('./Router/router');
const swaggerUi = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const swaggerOptions = {
  definition: { openapi: '3.0.0', 
     info: 
      { title: 'API de Tareas', 
        version: '1.0.0', 
        description: 'API para gestionar tareas' 
      }, 
      servers: 
      [ { url: 'http://localhost:3000' } ]
     }, apis: [path.join(__dirname, 'Router', 'router.js') ]};
    


const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerJsDoc(swaggerOptions)));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});


const validarApiKey = (req, res, next) => {
  const keyRecibida = req.headers['x-api-key'];

  if (!keyRecibida) {
    return res.status(401).json({ error: 'No autorizado. Falta el header x-api-key.' });
  }
  if (keyRecibida.trim() !== process.env.API_KEY.trim()) {
    return res.status(403).json({ error: 'API Key inválida.' });
  }
  next();
};


app.use('/api/tareas', validarApiKey, routerTareas);


app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

const PUERTO = process.env.PORT || 3000;
app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
  console.log('API Key cargada:', process.env.API_KEY ? '✔ OK' : '⚠ No definida en .env');
});