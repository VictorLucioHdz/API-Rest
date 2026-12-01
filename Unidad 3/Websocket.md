¿Qué es WebSocket?

WebSocket es un protocolo de comunicación que permite establecer una conexión persistente y bidireccional entre un cliente y un servidor a través de una misma conexión TCP.

A diferencia de las comunicaciones tradicionales mediante HTTP, donde normalmente el cliente realiza una petición y el servidor responde, WebSocket permite que ambas partes puedan enviar información en cualquier momento.

Esto significa que el servidor no tiene que esperar a que el cliente solicite información, sino que puede enviar datos automáticamente cuando ocurre algún cambio.

¿Cómo funciona WebSocket?

El funcionamiento de WebSocket comienza cuando un cliente, como un navegador web, solicita establecer una conexión con un servidor.

El proceso se realiza de la siguiente manera:

1. Solicitud de conexión

El cliente envía una petición HTTP al servidor solicitando cambiar el protocolo de comunicación a WebSocket.

2. Establecimiento de la conexión

Si el servidor acepta la solicitud, responde indicando que la conexión puede cambiar al protocolo WebSocket. Este proceso se conoce como Handshake o negociación inicial.

3. Comunicación bidireccional

Una vez establecida la conexión, tanto el cliente como el servidor pueden enviar y recibir información sin necesidad de iniciar nuevas solicitudes HTTP.

4. Intercambio de información

Los mensajes se transmiten mediante pequeñas unidades de información llamadas tramas o Frames. Estas pueden contener texto o datos binarios.

5. Cierre de conexión

Cuando alguno de los dos participantes ya no necesita mantener la comunicación, puede enviar una solicitud de cierre para finalizar la conexión correctamente.

Características principales de WebSocket

Comunicación bidireccional: permite que el cliente y el servidor envíen información entre sí.

Conexión persistente: mantiene una conexión abierta mientras sea necesaria.

Comunicación en tiempo real: permite recibir información inmediatamente cuando ocurre un evento.

Menor cantidad de solicitudes: evita tener que realizar constantemente nuevas peticiones HTTP.

Soporte para diferentes tipos de datos: permite transmitir texto y datos binarios.

Uso de TCP: utiliza este protocolo como base para transportar la información.
