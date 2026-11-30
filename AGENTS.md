# Virtu Biology

- Work from the Expo JavaScript app at the repository root. Use React Navigation and npm.
- Install SDK-compatible dependencies with `npx expo install`.
- Keep common UI in `src/shared/components`, feature code in `src/shared/features` and Biology-specific integrations in `src/modules/biologia`.
- Use `src/config/theme.js` for design tokens. Keep user-facing text in Spanish and source code in English.
- Check backend contracts against Swagger at https://backend-virtu.onrender.com/docs before changing integrations.
- Run `npm run verify` before delivery. It checks lint, formatting, Jest and Android bundle export.
- Keep `local/` and credentials outside version control. Only run the seed in apply mode after the team reviews the dry run.
