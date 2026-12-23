# Paperless-AI Home Assistant Add-on

[Paperless-AI](https://github.com/clusterzx/paperless-ai) analysiert deine
Paperless-ngx-Dokumente mit einer lokalen KI und pflegt automatisch
Titel, Tags, Entsprucht, Dokumenttyp und Datum. Zusätzlich kann man das
gesamte Archiv auf natürlicher Sprache fragen ("Ask your archive").

Das Add-on ist ein Wrapper um das veröffentlichte Upstream-Image
(`clusterzx/paperless-ai`) — es findet kein Quellcode-Build im Add-on statt.

## Voraussetzungen

1. **Paperless-ngx** (läuft als Add-on auf demselben Host)
   - API-Token holen: Paperless-UI → Profil (oben rechts) → **API Auth Token**
     erstellen bzw. vorhandenen Token kopieren.
2. **Ollama-HA Add-on** (läuft auf demselben Host)
   - Ein **LLM** für die Analyse, z. B.:
     `docker exec -it app_ad7c61ed_ollama-ha ollama pull qwen3:8b`
     (bzw. über das Ollama-Add-on/SSH; ~5,3 GB Download)
   - Für "Ask your archive" (RAG): ein Embedding-Modell, z. B. `bge-m3`
     (Standard in diesem Add-on voreingestellt).

## Installation

1. Hinzugefügte Add-on-Repos: `https://github.com/gier76/ha-paperless-ai-addon`
   (Einstellungen → Add-ons → Add-on-Store → Repositories).
2. **Paperless-AI** installieren und starten.
3. Optionen konfigurieren (siehe unten), dann speichern — das Add-on startet neu.
4. Oberfläche öffnen: `http://<HA-Host>:3000` → Setup-Assistent.

## Optionen

| Option | Standard | Bedeutung |
|---|---|---|
| `paperless_api_url` | `http://192.168.1.21:8011` | Paperless-ngx-API (Add-on-Port 8011) |
| `paperless_api_token` | *(leer)* | Paperless API-Token (im Paperless unter Profil → API Auth Token) |
| `ai_provider` | `ollama` | KI-Provider (`ollama` = komplett lokal) |
| `ollama_api_url` | `http://192.168.1.21:11434` | Ollama-Add-on (Host-Netzwerk, Port 11434) |
| `ollama_model` | `qwen3:8b` | LLM für die Dokumentanalyse — muss bei Ollama installiert sein |
| `ollama_keep_alive` | `30m` | Wie lange Ollama das Modell im Speicher hält |
| `ollama_num_ctx` | `0` | Kontextgröße (`0` = pro Dokument automatisch) |
| `ollama_think` | `auto` | Thinking-Modus des LLM (bei Qwen3 sinnvoll) |
| `ollama_unload_when_idle` | `true` | Modell entladen, wenn die Warteschlange leer ist (spart RAM) |
| `rag_enabled` | `true` | "Ask your archive" (ArchivAbfrage) aktivieren |
| `rag_embedding_model` | `bge-m3` | Embedding-Modell für die Archivsuche (bei Ollama installiert) |

Alle weiteren Einstellungen (Prompts, Trigger-Tags, Scan-Intervall, Regeln)
nimmt man in der Paperless-AI-Oberfläche unter `http://<HA-Host>:3000` vor.

## Wie Paperless-AI an Dokumente kommt

- Standard: Paperless-AI holt sich alle 30 Minuten neue Dokumente und schreibt
  die Metadaten über die Paperless-API zurück.
- Verarbeitet marked werden Dokumente mit einem Trigger-Tag (Standard
  `ai-processed`) — das Tag kann in der UI konfiguriert werden.
- Alternativ: Sofort-Verarbeitung per Paperless-ngx-Workflow (in der UI
  dokumentiert: Docs → Paperless-Workflow).

## Daten / Backups

Alle Daten (Konfiguration, SQLite, Vektor-Index) liegen im Add-on-Verzeichnis
`/data` und sind in HA-Backups enthalten.

## Update

Neue Upstream-Version: im Repo den Image-Tag in `Dockerfile`/`build.yaml`
(`clusterzx/paperless-ai:<version>-cpu`) + Add-on-`version` in `config.yaml`
erhöhen und pushen; das Add-on bekommt dann im Store ein Update.
