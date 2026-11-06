import express from 'express';
import {
  esquemaCrear,
  esquemaActualizar,
  crearTarea,
  buscarTareaPorId,
  alternarEstadoCompletado,
  eliminarTareaPorId
} from '../src/tareas.js';

const router = express.Router();

let tareas = [
  { id: 1, titulo: 'Hacer la tarea de Puerto', descripcion: 'Revisar los apuntes del capítulo 3', completado: true },
  { id: 2, titulo: 'Estudiar para el examen', descripcion: 'Repasar temas de Express y REST', completado: false }
];


//Middleware de validación genérico
const validar = (esquema) => (req, res, next) => {
  const { error, value } = esquema.validate(req.body, { abortEarly: false });
  if (error) {
    const errores = error.details.map(d => d.message);
    return res.status(400).json({ errores });
  }
  req.bodyValidado = value;
  next();
};

router.get('/', (req, res) => {
  res.status(200).json(tareas);
});

/**
 * @swagger
 * /{id}:
 *   get:
 *     summary: Obtener una tarea por ID
 *     description: Busca y devuelve una tarea específica según su ID único.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID numérico de la tarea a buscar.
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Tarea encontrada exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 titulo:
 *                   type: string
 *                   example: "Terminar Servidor de Tareas"
 *                 descripcion:
 *                   type: string
 *                   example: "Acabar la doumentación y pruebas del servidor de tareas."
 *                 completado:
 *                   type: boolean
 *                   example: false
 *       404:
 *         description: Tarea no encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Tarea no encontrada."
 */
router.get('/:id', (req, res) => {
  const tarea = buscarTareaPorId(tareas, req.params.id);
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });
  res.status(200).json(tarea);
});

router.post('/', validar(esquemaCrear), (req, res) => {
  const nuevaTarea = crearTarea(tareas, req.bodyValidado);
  res.status(201).json(nuevaTarea);
});

router.patch('/:id', validar(esquemaActualizar), (req, res) => {
  const tarea = buscarTareaPorId(tareas, req.params.id);
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });

  if (req.bodyValidado.titulo !== undefined)      tarea.titulo      = req.bodyValidado.titulo;
  if (req.bodyValidado.descripcion !== undefined) tarea.descripcion = req.bodyValidado.descripcion;

  res.status(200).json(tarea);
});

router.patch('/:id/completar', (req, res) => {
  const tarea = alternarEstadoCompletado(tareas, req.params.id);
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada.' });

  res.status(200).json({
    mensaje: tarea.completado ? 'Tarea marcada como completada.' : 'Tarea marcada como pendiente.',
    tarea
  });
});

router.delete('/:id', (req, res) => {
  const eliminada = eliminarTareaPorId(tareas, req.params.id);
  if (!eliminada) return res.status(404).json({ error: 'Tarea no encontrada.' });

  res.status(200).json({ mensaje: 'Tarea eliminada correctamente.', tarea: eliminada });
});

export default router;