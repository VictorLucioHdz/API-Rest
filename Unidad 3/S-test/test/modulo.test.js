import assert from 'node:assert';
import test, { describe } from 'node:test';
import {
  validarTarea,
  crearTarea,
  buscarTareaPorId,
  alternarEstadoCompletado,
  eliminarTareaPorId
} from '../src/tareas.js';

describe('Set de pruebas para las funciones de rutas de Tareas (src/tareas.js)', () => {

  // 1. Pruebas de Validación de datos (usada en la ruta POST /api/tareas)
  describe('Pruebas para validarTarea (Validación Joi)', () => {
    test('Debe aceptar una tarea con título válido y descripción opcional', () => {
      const entrada = { titulo: 'Comprar leche', descripcion: 'Deslactosada' };
      const resultado = validarTarea(entrada);

      assert.strictEqual(resultado.esValido, true);
      assert.strictEqual(resultado.datos.titulo, 'Comprar leche');
    });

    test('Debe rechazar una tarea con título vacío', () => {
      const entrada = { titulo: '   ' };
      const resultado = validarTarea(entrada);

      assert.strictEqual(resultado.esValido, false);
      assert.ok(resultado.errores.some(err => err.includes('título no puede estar vacío')));
    });

    test('Debe rechazar una tarea con título mayor a 20 caracteres', () => {
      const entrada = { titulo: 'Este título tiene más de veinte letras' };
      const resultado = validarTarea(entrada);

      assert.strictEqual(resultado.esValido, false);
      assert.ok(resultado.errores.some(err => err.includes('20 caracteres')));
    });

    test('Debe rechazar la petición si no se envía la propiedad titulo', () => {
      const entrada = { descripcion: 'Solo descripción sin título' };
      const resultado = validarTarea(entrada);

      assert.strictEqual(resultado.esValido, false);
      assert.ok(resultado.errores.some(err => err.includes('El título es obligatorio')));
    });
  });

  // 2. Pruebas para crearTarea (lógica de la ruta POST)
  describe('Pruebas para crearTarea', () => {
    test('Debe crear una nueva tarea con ID correlativo y completado en false', () => {
      const tareasPrueba = [
        { id: 1, titulo: 'Tarea 1', descripcion: 'Desc 1', completado: true }
      ];

      const nueva = crearTarea(tareasPrueba, { titulo: 'Tarea 2', descripcion: 'Desc 2' });

      assert.strictEqual(nueva.id, 2);
      assert.strictEqual(nueva.titulo, 'Tarea 2');
      assert.strictEqual(nueva.descripcion, 'Desc 2');
      assert.strictEqual(nueva.completado, false);
      assert.strictEqual(tareasPrueba.length, 2);
    });

    test('Debe asignar id 1 si la lista de tareas está vacía', () => {
      const listaVacia = [];
      const nueva = crearTarea(listaVacia, { titulo: 'Primera tarea' });

      assert.strictEqual(nueva.id, 1);
      assert.strictEqual(listaVacia.length, 1);
    });
  });

  // 3. Pruebas para buscarTareaPorId (lógica de la ruta GET /:id)
  describe('Pruebas para buscarTareaPorId', () => {
    const tareasPrueba = [
      { id: 1, titulo: 'Tarea 1', descripcion: 'D1', completado: false },
      { id: 2, titulo: 'Tarea 2', descripcion: 'D2', completado: true }
    ];

    test('Debe retornar la tarea correspondiente al ID solicitado', () => {
      const encontrada = buscarTareaPorId(tareasPrueba, 2);

      assert.ok(encontrada !== null);
      assert.strictEqual(encontrada.id, 2);
      assert.strictEqual(encontrada.titulo, 'Tarea 2');
    });

    test('Debe retornar null si el ID no existe', () => {
      const encontrada = buscarTareaPorId(tareasPrueba, 999);
      assert.strictEqual(encontrada, null);
    });
  });

  // 4. Pruebas para alternarEstadoCompletado (lógica de la ruta PATCH /:id/completar)
  describe('Pruebas para alternarEstadoCompletado', () => {
    test('Debe cambiar el estado completado de false a true y viceversa', () => {
      const tareasPrueba = [
        { id: 5, titulo: 'Probar toggle', descripcion: '', completado: false }
      ];

      const primero = alternarEstadoCompletado(tareasPrueba, 5);
      assert.strictEqual(primero.completado, true);

      const segundo = alternarEstadoCompletado(tareasPrueba, 5);
      assert.strictEqual(segundo.completado, false);
    });

    test('Debe retornar null al intentar alternar un ID inexistente', () => {
      const tareasPrueba = [];
      const resultado = alternarEstadoCompletado(tareasPrueba, 88);
      assert.strictEqual(resultado, null);
    });
  });

  // 5. Pruebas para eliminarTareaPorId (lógica de la ruta DELETE /:id)
  describe('Pruebas para eliminarTareaPorId', () => {
    test('Debe eliminar la tarea de la lista y retornar el objeto eliminado', () => {
      const tareasPrueba = [
        { id: 10, titulo: 'Borrarme', descripcion: '', completado: false },
        { id: 11, titulo: 'Quedarme', descripcion: '', completado: false }
      ];

      const eliminada = eliminarTareaPorId(tareasPrueba, 10);

      assert.strictEqual(eliminada.id, 10);
      assert.strictEqual(tareasPrueba.length, 1);
      assert.strictEqual(tareasPrueba[0].id, 11);
    });

    test('Debe retornar null si la tarea a eliminar no existe', () => {
      const tareasPrueba = [{ id: 1, titulo: 'No tocar' }];
      const resultado = eliminarTareaPorId(tareasPrueba, 99);

      assert.strictEqual(resultado, null);
      assert.strictEqual(tareasPrueba.length, 1);
    });
  });

});
