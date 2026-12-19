# Asistente Álamo — chatbot funcional

Centro de ayuda para consultas sobre pedidos y entregas. Proyecto académico del Trayecto 2 de Inteligencia Artificial (Riwi).

- **Aplicación publicada:** [Abrir Asistente Álamo](https://alamo-answers-human-handoff.lovable.app/)
- **Maqueta HTML y evidencias:** [IA-Trayecto-2](https://github.com/Crossoby/IA-Trayecto-2)
- **Código fuente de Lovable:** [Crossoby/alamo-answers-human-handoff](https://github.com/Crossoby/alamo-answers-human-handoff)

## Funcionalidades

- Registro e inicio de sesión para acceder a una conversación individual.
- Historial por usuario, guardado en Supabase; las políticas de seguridad de filas (RLS) restringen la lectura y modificación al titular.
- Consultas, indicador de carga, aviso permanente de los límites de la IA y manejo de errores del proveedor.
- Respuestas basadas en las fuentes de la base de conocimiento. Las claves de cita se validan contra las fuentes existentes.
- Derivación a atención humana ante consultas privadas, no verificadas o de alto impacto, y enlace para contactar al equipo de atención.
- Posibilidad de borrar el historial propio.

## Conexión con OpenRouter

| Configuración | Valor |
|---|---|
| Proveedor | OpenRouter |
| Modelo por defecto | `nvidia/nemotron-3.5-lightning:free` |
| Endpoint | `https://openrouter.ai/api/v1/chat/completions` |
| Secreto del servidor | `OPENROUTER_API_KEY` |
| Modelo alternativo (opcional) | `OPENROUTER_MODEL` |

La función de servidor `src/lib/chat/openrouter.server.ts` realiza la solicitud. `chat.server.ts` recupera el historial del usuario autenticado y las fuentes, prepara el contexto, valida la respuesta y guarda la conversación. La clave de OpenRouter se configura exclusivamente en los secretos del entorno de Lovable Cloud; no se incluye en el repositorio ni en el ZIP.

Los modelos gratuitos pueden sufrir saturación y límites de consultas. Las dos fuentes de Álamo son datos de demostración, no documentos empresariales certificados. La validación de citas evita identificadores ficticios en la sección de fuentes, pero no garantiza que un modelo nunca invente datos; el aviso de verificación y la derivación humana siguen siendo necesarios. No compartas datos sensibles en el chat: el contenido y el historial reciente se envían al proveedor para generar la respuesta.

## Tecnología y estructura

- React, TypeScript, Tailwind CSS y TanStack Start.
- Supabase/Lovable Cloud: autenticación, almacenamiento y políticas RLS.
- OpenRouter: generación de respuestas.

```text
src/
├── components/chat/          # Interfaz de conversación
├── integrations/supabase/    # Autenticación y acceso a datos
├── lib/chat/                # Modelo, fuentes, errores y validación
├── lib/chat.functions.ts    # Funciones autenticadas de servidor
├── routes/                  # Inicio, autenticación y chat
└── test/                    # Pruebas automatizadas
drizzle/migrations/           # Esquema de datos y políticas
```

## Cómo probar

1. Abre el [chatbot publicado](https://alamo-answers-human-handoff.lovable.app/).
2. Selecciona Abrir el asistente e inicia sesión o regístrate.
3. Pregunta dónde consultar un pedido; debería citar la Guía de entregas.
4. Solicita datos privados de otro usuario o información que no esté en las fuentes; debería reconocer la limitación y derivar a atención humana.

## Desarrollo local

```bash
git clone https://github.com/Crossoby/alamo-answers-human-handoff.git
cd alamo-answers-human-handoff
bun install
bun run dev
```

Se necesita un entorno de Supabase compatible con el esquema de datos, autenticación y las variables públicas de la instancia, además de los secretos del servidor `SUPABASE_SERVICE_ROLE_KEY` y `OPENROUTER_API_KEY`. Configúralos en el entorno local o en Lovable Cloud, nunca como variables `VITE_` ni en Git. La aplicación publicada ya tiene su entorno configurado; no se requiere configurar claves para evaluarla.

Scripts disponibles: `bun run build`, `bun run lint` y `bun run test`.
