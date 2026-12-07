# Testing AI Providers (Groq, OpenRouter, Gemini) with curl

This guide walks through getting an API key for each provider, checking which
models you actually have access to, and testing a prompt against a specific
model — all from the command line, before wiring anything into the app.

> **Why check first instead of trusting docs or old code?** Provider model
> catalogs change often — models get renamed, moved to paid/enterprise tiers,
> or retired. The only reliable source of truth is asking the API directly
> what _your_ key can currently use.

> **Security note:** Never commit API keys to git or paste them into shared
> chats/docs. Store them in a local `.env` file (already gitignored in this
> project) and reference them as environment variables, as shown below.

---

## 1. Groq

### 1.1 Get an API key

1. Go to https://console.groq.com
2. Sign in / create an account.
3. Navigate to **API Keys** and create a new key.
4. Add it to your `.env.local`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```

### 1.2 Check which models you actually have access to

Docs can list models you don't have access to (e.g. enterprise-gated ones), so
query your key directly:

```bash
curl -s "https://api.groq.com/openai/v1/models" \
  -H "Authorization: Bearer $GROQ_API_KEY" \
  -H "Content-Type: application/json"
```

This returns a JSON list of every model your key can use right now. Look for
entries with `"active": true` and chat-capable modalities
(`"input_modalities": ["text"]`, `"output_modalities": ["text"]`).

### 1.3 Test a prompt against a specific model

```bash
curl -s -X POST "https://api.groq.com/openai/v1/chat/completions" \
  -H "Authorization: Bearer $GROQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-oss-120b",
    "messages": [{"role": "user", "content": "Say hi in 5 words"}]
  }'
```

Swap `"model"` for any ID from the list in step 1.2 to test a different one.

**If you get `model_not_found`:** the model doesn't exist, was renamed, or is
gated to a higher plan tier. Re-run the list command (1.2) and pick a model
from your actual list rather than guessing a name from memory or docs.

---

## 2. OpenRouter

### 2.1 Get an API key

1. Go to https://openrouter.ai/keys
2. Sign in / create an account.
3. Create a new key.
4. Add it to your `.env.local`:
   ```
   OPENROUTER_API_KEY=sk-or-your_key_here
   ```

### 2.2 Check available models

```bash
curl -s "https://openrouter.ai/api/v1/models" \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

This returns all models OpenRouter offers (most are available to any key, but
pricing/free-tier availability can change). Note the exact `"id"` field —
some models have free and paid variants with different slugs (e.g. a `:free`
suffix that can later be retired).

### 2.3 Test a prompt against a specific model

```bash
curl -s -X POST "https://openrouter.ai/api/v1/chat/completions" \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "meta-llama/llama-3.3-70b-instruct",
    "messages": [{"role": "user", "content": "Say hi in 5 words"}]
  }'
```

**If you get a 404 mentioning a model is "unavailable for free"**: the error
message usually tells you the replacement slug to use (e.g. drop the `:free`
suffix). Use the suggested slug directly.

---

## 3. Gemini (Google AI)

### 3.1 Get an API key

1. Go to https://aistudio.google.com/apikey
2. Sign in / create an account.
3. Click **Create API key**.
4. Add it to your `.env.local`:
   ```
   GEMINI_API_KEY=AIzaSy_your_key_here
   ```
   A valid key always starts with `AIzaSy...` — if yours looks different
   (e.g. starts with `AQ.`), you generated the wrong kind of credential and
   need to get one from the link above.

### 3.2 Check available models

```bash
curl -s "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY"
```

This returns every model your key can use, with a `supportedGenerationMethods`
field. For a normal text chat test, look for entries that include
`"generateContent"` in that list and have text input/output (skip ones meant
for embeddings, TTS, or image generation unless that's what you're testing).

### 3.3 Test a prompt against a specific model

```bash
curl -s -X POST \
  "https://generativelanguage.googleapis.com/v1beta/models/MODEL_ID:generateContent?key=$GEMINI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"contents":[{"role":"user","parts":[{"text":"Say hi in 5 words"}]}]}'
```

Replace `MODEL_ID` with one from the list in step 3.2, e.g.
`gemini-flash-lite-latest`.

**If you get a 404 saying a model is "no longer available to new users"**:
the error names the replacement model — switch to that one, or try one of
the `-latest` alias models (e.g. `gemini-flash-lite-latest`,
`gemini-flash-latest`), which always point at a currently-supported version
instead of a specific dated one.

**If you get a 503 "currently experiencing high demand"**: this is a
temporary server-side overload, not a problem with your key or code. Wait a
bit and retry, or pick a less popular / lite model to sidestep the spike.

---

## 4. Common errors across all three providers

| Error                                                              | Meaning                                                                                     | Fix                                                                                                                                          |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `model_not_found` / 404 "does not exist or you do not have access" | Model renamed, retired, or gated to a different plan                                        | Re-run the "check available models" step for that provider and pick a current ID                                                             |
| 404 "no longer available to new users" (Gemini)                    | Model deprecated but key still grandfathered in some cases                                  | Use the replacement model named in the error, or a `-latest` alias                                                                           |
| 404 "unavailable for free" (OpenRouter)                            | Free-tier slug retired                                                                      | Use the slug suggested in the error message (usually without `:free`)                                                                        |
| 503 "high demand" / `UNAVAILABLE`                                  | Provider-side overload, temporary                                                           | Retry later, or use a less-contested model                                                                                                   |
| Hangs for 1–2+ minutes with a vague error at the end               | Request is failing and silently retrying with backoff (common in Inngest's `step.ai.infer`) | Test the raw provider API with `curl` directly first — it fails/succeeds in seconds and shows the real error, instead of waiting out retries |

**General rule:** when something that used to work suddenly breaks, don't
guess a fix from memory or old docs — query the provider's own "list models"
endpoint for that key first, then test the specific model with a direct
`curl` call. This isolates whether the problem is the model, the key, the
network, or your application code, in seconds rather than minutes.

---

## 5. Known-working defaults (as of this guide)

These were confirmed working via the steps above. Provider catalogs change
over time, so re-verify with the commands in this guide if any of these stop
working:

```ts
const DEFAULT_MODEL: Record<Provider, string> = {
  groq: "openai/gpt-oss-120b",
  openrouter: "meta-llama/llama-3.3-70b-instruct",
  gemini: "gemini-flash-lite-latest",
};
```
