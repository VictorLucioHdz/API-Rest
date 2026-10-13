const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors    = require('cors');
const https = require('https');
const fs = require('fs')
const routerTareas = require('./Router/router');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const opciones = { 
  key : fs.readFileSync(path.join(__dirname, 'Certificados', 'key.pem')),
  cert : fs.readFileSync(path.join(__dirname, 'Certificados', 'cert.pem'))
}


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
https.createServer(opciones,app).listen(PUERTO,function(){
  console.log("Sevidor Express Seguro en el puerto " + PUERTO)
})
//
//app.listen(PUERTO, () => {
//  console.log(`Servidor en http://localhost:${PUERTO}`);
//  console.log('API Key cargada:', process.env.API_KEY ? '✔ OK' : '⚠ No definida en .env');
//});