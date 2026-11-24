const express = require('express');
const router = express.Router();
const { client, isReady } = require('../redisClient');

const CACHE_KEY_TAREAS = 'tareas:todas';

// Función para limpiar la caché cuando hay cambios
async function invalidarCache() {
  if (isReady()) {
    try {
      await client.del(CACHE_KEY_TAREAS);
      console.log(' [CACHE LIMPIA] Se copiaron los datos.');
    } catch (err) {
      console.error('Error al invalidar caché:', err);
    }
  }
}

let tareas = [
  { id: 1, titulo: 'Hacer la tarea de Puerto', descripcion: 'Revisar los apuntes del capítulo 3', completado: true },
  { id: 2, titulo: 'Estudiar para el examen', descripcion: 'Repasar temas de Express y REST', completado: false }
];

// GET / - Obtener todas las tareas con redis
router.get('/', async (req, res) => {
  try {
    // 1. Verificar si Redis está listo y si la clave existe
    if (isReady()) {
      const cacheData = await client.get(CACHE_KEY_TAREAS);

      if (cacheData) {
        console.log('Tareas obtenidas directamente desde Redis.');
        res.setHeader('X-Cache', 'HIT');
        return res.status(200).json(JSON.parse(cacheData));
      }
    }

    // 2. Si no está en caché (o Redis no está disponible)
    console.log(' Tareas obtenidas del servidor. Guardando en Redis...');

    // 3. Guardar en Redis con expiración (TTL) de 60 segundos
    if (isReady()) {
      await client.set(CACHE_KEY_TAREAS, JSON.stringify(tareas), {
        EX: 60 // Expira en 60 segundos
      });
    }

    res.setHeader('X-Cache', 'MISS');
    res.status(200).json(tareas);
  } catch (error) {
    console.error('Error al procesar caché en GET /:', error);
    // En caso de cualquier error con Redis, devolvemos la respuesta normal sin romper la API
    res.status(200).json(tareas);
  }
});

// GET /:id - Obtener una tarea por ID
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const tarea = tareas.find(t => t.id === id);

  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });
  res.status(200).json(tarea);
});

// POST / - Crear nueva tarea (INVALIDA LA CACHÉ)
router.post('/', async (req, res) => {
  const nuevaTarea = {
    id: tareas.length ? tareas[tareas.length - 1].id + 1 : 1,
    titulo: req.body.titulo,
    descripcion: req.body.descripcion || '',
    completado: false
  };
  tareas.push(nuevaTarea);

  // Invalidamos la caché para que la lista no quede vieja
  await invalidarCache();

  res.status(201).json(nuevaTarea);
});

// PATCH /:id - Actualizar tarea limpiando la caché
router.patch('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const tarea = tareas.find(t => t.id === id);

  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });

  if (req.body.titulo !== undefined)      tarea.titulo      = req.body.titulo;
  if (req.body.descripcion !== undefined) tarea.descripcion = req.body.descripcion;

  
  await invalidarCache();

  res.status(200).json(tarea);
});

// PATCH /:id/completar - Marcar completada/pendiente y limpiar la caché
router.patch('/:id/completar', async (req, res) => {
  const id = parseInt(req.params.id);
  const tarea = tareas.find(t => t.id === id);

  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });

  tarea.completado = !tarea.completado;

  //Limpiamos la caché para que la lista no quede vieja
  await invalidarCache();

  res.status(200).json({
    mensaje: tarea.completado ? 'Tarea marcada como completada.' : 'Tarea marcada como pendiente.',
    tarea
  });
});

// DELETE /:id - Eliminar tarea (INVALIDA LA CACHÉ)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const indice = tareas.findIndex(t => t.id === id);

  if (indice === -1) return res.status(404).json({ error: 'Tarea no encontrada.' });

  const eliminada = tareas.splice(indice, 1)[0];

  await invalidarCache();

  res.status(200).json({ mensaje: 'Tarea eliminada correctamente.', tarea: eliminada });
});

module.exports = router;
