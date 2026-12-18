<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Chat domain code lives in `src/lib/chat/`: client-safe modules as plain `.ts`, server-only as `*.server.ts`; server functions stay thin in `src/lib/chat.functions.ts`. Why: keeps secrets and provider code out of the browser bundle.
- The AI provider is called only from `src/lib/chat/openrouter.server.ts`, which returns typed error codes and never throws; user-facing error text lives in `src/lib/chat/errors.ts`. Why: one place to swap provider or wording.
- Citations shown to users must pass through `parseAssistantReply`, which drops any source not in the database. Why: the assistant must never show invented sources.
- Assistant messages are inserted only by the server (admin client after auth); RLS lets users insert only their own `user` rows. Why: history integrity per user.
- Signed-in pages live under `src/routes/_authenticated/` (client-rendered gate, session in the browser).
