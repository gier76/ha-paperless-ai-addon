// Paperless-AI HA add-on entry point.
//
// The Home Assistant Supervisor stores the add-on options in /data/options.json.
// This wrapper maps the relevant options onto the environment variables that
// Paperless-AI reads at startup (see src/server/config/legacy.ts upstream),
// then starts the server in-process.
//
// NOTE: this file lives outside /app, so it is treated as CommonJS; the
// Paperless-AI dist is ESM and is loaded via dynamic import().

const fs = require('fs');

let opts = {};
try {
  opts = JSON.parse(fs.readFileSync('/data/options.json', 'utf8'));
} catch {
  // No options file (e.g. plain docker run): fall back to image defaults.
}

// Add-on option -> Paperless-AI environment variable.
const MAP = {
  paperless_api_url: 'PAPERLESS_API_URL',
  paperless_api_token: 'PAPERLESS_API_TOKEN',
  ai_provider: 'AI_PROVIDER',
  ollama_api_url: 'OLLAMA_API_URL',
  ollama_model: 'OLLAMA_MODEL',
  ollama_keep_alive: 'OLLAMA_KEEP_ALIVE',
  ollama_num_ctx: 'OLLAMA_NUM_CTX',
  ollama_think: 'OLLAMA_THINK',
  ollama_unload_when_idle: 'OLLAMA_UNLOAD_WHEN_IDLE',
  rag_enabled: 'RAG_ENABLED',
  rag_embedding_model: 'RAG_EMBEDDING_MODEL',
};

for (const [option, envName] of Object.entries(MAP)) {
  const value = opts[option];
  if (value === undefined || value === null || value === '') continue;
  process.env[envName] = String(value);
}

// All app state goes to the add-on's persistent data directory.
process.env.PAPERLESS_AI_DATA_DIR = process.env.PAPERLESS_AI_DATA_DIR || '/data';

import('file:///app/dist/server/index.js').catch((err) => {
  console.error('Paperless-AI failed to start:', err);
  process.exit(1);
});
