const express = require('express');
const router = express.Router();

let tareas = [
  { id: 1, titulo: 'Hacer la tarea de Puerto', descripcion: 'Revisar los apuntes del capítulo 3', completado: true },
  { id: 2, titulo: 'Estudiar para el examen', descripcion: 'Repasar temas de Express y REST', completado: false }
];

router.get('/', (req, res) => {
  res.status(200).json(tareas);
});


router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const tarea = tareas.find(t => t.id === id);

  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });
  res.status(200).json(tarea);
});

router.post('/', (req, res) => {
  const nuevaTarea = {
    id: tareas.length ? tareas[tareas.length - 1].id + 1 : 1,
    titulo: req.body.titulo,
    descripcion: req.body.descripcion || '',
    completado: false
  };
  tareas.push(nuevaTarea);
  res.status(201).json(nuevaTarea);
});

router.patch('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const tarea = tareas.find(t => t.id === id);

  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });

  if (req.body.titulo !== undefined)      tarea.titulo      = req.body.titulo;
  if (req.body.descripcion !== undefined) tarea.descripcion = req.body.descripcion;

  res.status(200).json(tarea);
});

router.patch('/:id/completar', (req, res) => {
  const id = parseInt(req.params.id);
  const tarea = tareas.find(t => t.id === id);

  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });

  tarea.completado = !tarea.completado;
  res.status(200).json({
    mensaje: tarea.completado ? 'Tarea marcada como completada.' : 'Tarea marcada como pendiente.',
    tarea
  });
});

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const indice = tareas.findIndex(t => t.id === id);

  if (indice === -1) return res.status(404).json({ error: 'Tarea no encontrada.' });

  const eliminada = tareas.splice(indice, 1)[0];
  res.status(200).json({ mensaje: 'Tarea eliminada correctamente.', tarea: eliminada });
});

module.exports = router;