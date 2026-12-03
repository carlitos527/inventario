# Project memory

## Product intent & audience

- Panel administrativo de una tienda (comercio) con clientes, pedidos y chat por pedido.
- El dueño del negocio recibe pedidos en tiempo real; el flujo clave es la atención rápida de pedidos entrantes.
- Stack: Vite + React (JSX), Tailwind, lucide-react, base de datos en tiempo real (tabla `orders`/pedidos con escucha realtime habilitada).

## Brand personality & voice

- Español; tono cercano y práctico orientado a un usuario no técnico ("tu panel", explicaciones simples).

## Visual design & UX direction

- Header global del panel con iconografía lucide-react; campana de notificaciones arriba a la derecha en desktop y en la barra superior en móvil.
- Campana con badge/contador rojo de pedidos pendientes; dropdown con lista de pedidos pendientes (cliente, hora, total) que navega al chat/detalle del pedido.
- Reproduce sonido de campana al llegar un pedido nuevo vía suscripción realtime (sin recargar).
- Reutiliza helpers existentes (p. ej. formato de moneda) para consistencia.

## Decisions, constraints & rationale

- El sonido se activa tras la primera interacción del usuario (restricción de autoplay de Chrome) — comportamiento conocido y aceptado.
- Escucha en tiempo real habilitada a nivel de base de datos para la tabla de pedidos; las notificaciones se derivan de ese flujo.
- Se reutiliza el helper de moneda existente en lugar de duplicar formato.

## Open questions & assumptions

- Se asume que "pedidos pendientes" es el estado relevante para el contador de la campana; confirmar si deben notificarse otros cambios de estado (p. ej. pedidos cancelados).
- Pendiente definir si el sonido debe poder silenciarse desde la UI y si se desea notificación de navegador (Notification API) además del sonido.