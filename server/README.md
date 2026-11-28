# Optional AI draft server

The UI can run in heuristic demo mode without any API credentials. This server provides an **optional** remote model draft endpoint using a server-side key.

1. Copy `.env.example` to `.env` and add your API key (do not commit the file).
2. Start the API with `node --env-file=.env server/index.mjs`.
3. Separately run `npm run dev` for the UI. Open Reply Studio, select a relationship, enter a message, tick the explicit AI-processing consent checkbox, and click **Generate AI draft**. Use **Local template** without any API connection.
4. POST to `http://127.0.0.1:8787/api/draft` with JSON such as:
   `{"message":"Are we meeting tonight?","relationship":"friends","examples":["haan bro kya scene"],"consent":true}`

The server deliberately does not expose `OPENAI_API_KEY` to the browser. If you have not explicitly allowed sending your sample text to the model provider, leave the key unset. The UI now offers an AI draft button wired to this API. The existing local template button works without the API. The server itself never sends messages to any messaging app.

Security limitations: local development only, no user authentication, in-memory IP limiter, no encrypted persistence, basic sensitive-topic filter; **do not deploy publicly** without identity/session controls, CSRF protection as appropriate, more robust content classification, egress/data processing review and auditing. Treat all generated output as requiring human review.
