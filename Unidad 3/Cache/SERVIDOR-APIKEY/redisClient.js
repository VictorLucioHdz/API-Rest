const { createClient } = require('redis');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const client = createClient({
  url: redisUrl,
  socket: {
    reconnectStrategy: (retries) => {
      // Reintentar hasta 3 veces para no saturar la consola si Redis no está levantado
      if (retries > 3) {
        console.warn("Servidor no jala");
        return false;
      }
      return 2000;
    }
  }
});

client.on('connect', () => {
  console.log('Se conecto al redis');
});


module.exports = {
  client,
  isReady: () => client.isReady
};
