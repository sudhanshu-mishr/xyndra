# Xyndra — PersonaOS

A privacy-first personalized messaging copilot. Learn your writing style from **user-imported samples** and draft responses for your approval.

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## First release

- Import or paste your own message samples to generate a local style profile
- Draft conversation-specific responses (with no messages sent automatically)
- Preview a relationship-specific response simulator
- Keep conversation samples on-device using browser local storage
- Clear saved data at any time

**Privacy:** This MVP has no WhatsApp or Instagram connection. Do not paste anyone else's private chats without their consent. Avoid sensitive personal information in sample data. No messages are uploaded by this starter app; the draft generator is a local heuristic demo, not a language model.

## Roadmap

1. Opt-in authentication and encrypted per-user data storage
2. Configurable, consent-based AI provider and response-generation backend
3. Style adaptation from explicit corrections and contact-specific tone profiles
4. Platform integrations only where the official APIs permit the desired workflow
5. Message approval, deletion/export and detailed agent activity logs
