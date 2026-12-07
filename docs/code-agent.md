# Mindrel Coding Agent: What We Built and Learned

## The idea

A coding agent that takes a prompt, builds a Next.js app inside an E2B sandbox, and returns a live preview URL. Inngest AgentKit runs the agent loop.

```
invoke event -> create sandbox -> scaffold Next.js -> agent loop (tools)
             -> start server -> preview URL
```

## File structure

```
src/
├── app/api/inngest/route.ts     register the function here
├── inngest/agent/
│   ├── tools.ts                 terminal, readFiles, createOrUpdateFiles
│   ├── code-agent.ts            createCodeNetwork(modelId) factory
│   ├── models.ts                getModel(): provider -> API key + base URL
│   ├── prompt.ts                system prompt
│   ├── type.ts                  AgentState
│   └── function.ts              the Inngest function (the whole flow)
└── lib/
    ├── sandbox.ts               create / scaffold / startServer / getPreviewUrl
    └── data/models.ts           model registry (safe for the frontend)
```

## Core concepts

- **Tool** = `createTool({ name, description, parameters, handler })`. The description tells the LLM when to use it.
- **Agent** = model + system prompt + tools.
- **Network** = loop of agents. The `router` returns the next agent, or `undefined` to stop. Ours stops when the agent writes `<task_summary>`.
- **State** (`network.state.data`) is how tools share data, e.g. `sandboxId` and written files.
- **`step.run`** makes side effects durable and retryable.
- Return tool errors as **strings** so the model can read them and fix itself.

## Multi-model design

- Registry in `lib/data/models.ts`: `{ label, provider, model }` per key. The dropdown shows `label`.
- `getModel()` maps `provider` to the right API key and base URL (Groq and OpenRouter both use the `openai()` adapter).
- The agent is built **per run** (factory), because the model is chosen at runtime.
- Add a model = one registry entry. Add a provider = one `case` in `getModel()`.
- Validate `modelId` on the server (`isModelId`) and throw `NonRetriableError` if invalid.

## Bugs we hit and why

| Symptom                            | Cause                                                                   | Fix                                                            |
| ---------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| `onStdout` type error              | Arrow function returned a string (`=> (x += d)`)                        | Use braces, return nothing                                     |
| `Cannot read 'length'` in AgentKit | Invoked with empty data, so no `prompt`                                 | Send `{ data: { prompt } }`, validate it                       |
| `ModelId` used as a value          | It's a type only                                                        | Pass `modelId` as a function parameter                         |
| Gemini 400 `thought_signature`     | Gemini 3.x needs signatures replayed; adapter drops them                | Use another model or pin Gemini 2.5                            |
| `context_length_exceeded`          | Raw tool output (npm logs, lockfiles)                                   | Truncate tool output, tell agent what not to read              |
| Groq 429 (8k TPM)                  | History re-sent every iteration                                         | Trim outputs, lower `maxIter`, retries, other provider         |
| Connection refused on :3000        | Nothing started a server; preview step returned the object, not the URL | Add `startServer`, call `getPreviewUrl(sandboxId)`             |
| Add button stuck disabled          | Likely React not hydrating from the e2b.app origin                      | `allowedDevOrigins: ["*.e2b.app"]` or serve a production build |
| Washed-out heading                 | Template dark-mode text color on a white card                           | Set explicit text/background colors                            |

## Lessons

1. **Agent loops re-send the whole history every call.** Token cost grows per iteration, so cap tool output, cap `maxIter`, keep the system prompt short.
2. **Model quality differs a lot for tool use.** gpt-oss gave a bare-bones app; ERNIE 5.5 Flash gave a much better one. Test models on the same prompt.
3. **Free routes trade reliability for cost.** Check availability on the model's OpenRouter page (Particle-1 free showed very low availability while the paid route was ~100%).
4. **Never trust the prompt alone for paths.** Resolve paths in the tools (`ROOT = /home/user/app`) instead of lecturing the model.
5. **Tailwind beats separate CSS for context:** denser, one file per component, less syncing between files.
6. **Local GLM-5.2 is data-center scale** (~744B params, 400 GB+ even at 4-bit). Use an API instead.

## Next steps [TODOs]

- Frontend model dropdown using `MODEL_OPTIONS`.
- Return only the `<task_summary>` block from the function.
- Consider shadcn setup, and longer sandbox timeouts for bigger tasks.
