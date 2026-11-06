import Joi from 'joi';

// Esquema de validación para crear tarea:
// Título obligatorio (entre 1 y 20 caracteres) y descripción opcional (máx 500 caracteres)
export const esquemaCrear = Joi.object({
  titulo: Joi.string().trim().min(1).max(20).required().messages({
    'string.empty': 'El título no puede estar vacío.',
    'string.min':   'El título debe tener al menos {#limit} carácter.',
    'string.max':   'El título no puede exceder {#limit} caracteres.',
    'any.required': 'El título es obligatorio.'
  }),
  descripcion: Joi.string().trim().max(500).allow('').optional().messages({
    'string.max': 'La descripción no puede exceder {#limit} caracteres.'
  })
});

export const esquemaActualizar = Joi.object({
  titulo: Joi.string().trim().min(1).max(20).optional().messages({
    'string.empty': 'El título no puede estar vacío.',
    'string.min':   'El título debe tener al menos {#limit} carácter.',
    'string.max':   'El título no puede exceder {#limit} caracteres.'
  }),
  descripcion: Joi.string().trim().max(500).allow('').optional().messages({
    'string.max': 'La descripción no puede exceder {#limit} caracteres.'
  })
}).min(1).messages({
  'object.min': 'Debes enviar al menos un campo para actualizar (titulo o descripcion).'
});

/**
 * Valida los datos recibidos en el cuerpo de la petición para crear una tarea.
 * @param {Object} datos - Objeto con titulo y descripcion
 * @returns {Object} { esValido: boolean, datos?: Object, errores?: string[] }
 */
export function validarTarea(datos) {
  const { error, value } = esquemaCrear.validate(datos, { abortEarly: false });
  if (error) {
    return {
      esValido: false,
      errores: error.details.map(d => d.message)
    };
  }
  return {
    esValido: true,
    datos: value
  };
}

/**
 * Lógica de la ruta POST /api/tareas
 * Crea una nueva tarea asignándole ID correlativo y estado completado: false.
 * @param {Array} lista - Arreglo de tareas
 * @param {Object} datos - { titulo, descripcion }
 * @returns {Object} La nueva tarea creada
 */
export function crearTarea(lista, datos) {
  const nuevoId = lista.length ? lista[lista.length - 1].id + 1 : 1;
  const nuevaTarea = {
    id: nuevoId,
    titulo: datos.titulo.trim(),
    descripcion: datos.descripcion ? datos.descripcion.trim() : '',
    completado: false
  };
  lista.push(nuevaTarea);
  return nuevaTarea;
}

/**
 * Lógica de la ruta GET /api/tareas/:id
 * Busca una tarea por su ID numérico.
 * @param {Array} lista - Arreglo de tareas
 * @param {number|string} id - ID de la tarea
 * @returns {Object|null} La tarea encontrada o null si no existe
 */
export function buscarTareaPorId(lista, id) {
  const idNum = parseInt(id, 10);
  if (Number.isNaN(idNum)) return null;
  return lista.find(t => t.id === idNum) || null;
}

/**
 * Lógica de la ruta PATCH /api/tareas/:id/completar
 * Alterna el estado completado (true <-> false) de una tarea.
 * @param {Array} lista - Arreglo de tareas
 * @param {number|string} id - ID de la tarea
 * @returns {Object|null} La tarea actualizada o null si no existe
 */
export function alternarEstadoCompletado(lista, id) {
  const tarea = buscarTareaPorId(lista, id);
  if (!tarea) return null;
  tarea.completado = !tarea.completado;
  return tarea;
}

/**
 * Lógica de la ruta DELETE /api/tareas/:id
 * Elimina una tarea por su ID.
 * @param {Array} lista - Arreglo de tareas
 * @param {number|string} id - ID de la tarea
 * @returns {Object|null} La tarea eliminada o null si no existe
 */
export function eliminarTareaPorId(lista, id) {
  const idNum = parseInt(id, 10);
  const indice = lista.findIndex(t => t.id === idNum);
  if (indice === -1) return null;
  return lista.splice(indice, 1)[0];
}
