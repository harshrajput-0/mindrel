"use client";

import {
  DEFAULT_CHAT_MODEL_ID,
  DEFAULT_CODING_MODEL_ID,
  LIVE_MODELS,
  MODELS,
  MODEL_OPTIONS,
  TRANSCRIBE_FILE_MODELS,
  TRANSCRIBE_STREAM_MODELS,
  type ModelId,
} from "@/lib/models";
import { chatModelVia, modelsCopy, providerLabel, routersCopy } from "@/lib/data/docs";
import { Rich } from "./Rich";
import { DataTable, Flow, H2, PageHead, Panel, Pill } from "./DocsParts";

function Chain({ items }: { items: { label: string; model: string; note: string }[] }) {
  return (
    <ol className="mt-4 flex flex-col gap-2.5">
      {items.map((x, i) => (
        <li
          key={x.model}
          className="border-border flex items-center gap-3 rounded-xl border px-4 py-3"
        >
          <span className="bg-signal-soft text-signal flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[14.5px] font-medium">{x.label}</div>
            <div className="text-muted-foreground truncate font-mono text-[12px]">{x.model}</div>
          </div>
          <span className="text-muted-foreground text-[12.5px]">{x.note}</span>
        </li>
      ))}
    </ol>
  );
}

export function ModelsPage() {
  const chat = MODEL_OPTIONS;
  const accepts = (id: ModelId) => {
    const k = MODELS[id].inputs as readonly string[];
    if (k.length === 0) return "Text and code files only";
    return "Images, audio, video, PDF" + (k.includes("office") ? ", Office" : "");
  };
  return (
    <div>
      <PageHead eyebrow={modelsCopy.eyebrow} title={modelsCopy.title} lead={modelsCopy.lead} />
      <H2 id="conversation">{modelsCopy.convTitle}</H2>
      <p className="text-muted-foreground mb-5 max-w-[68ch] text-[16px] leading-relaxed">
        People choose these from the model menu. The default for chat is{" "}
        <b className="text-foreground">{MODELS[DEFAULT_CHAT_MODEL_ID].label}</b>, and the default
        for coding is <b className="text-foreground">{MODELS[DEFAULT_CODING_MODEL_ID].label}</b>.
      </p>
      <DataTable head={["Model", "Served via", "Can read files", "Menu"]}>
        {chat.map((m) => (
          <tr key={m.id}>
            <td className="font-medium">{m.label}</td>
            <td>{chatModelVia[m.id] ?? providerLabel[m.provider]}</td>
            <td>{accepts(m.id)}</td>
            <td>
              <div className="flex gap-1.5">
                {m.tasks.includes("chat") && <Pill>Chat</Pill>}
                {m.tasks.includes("coding") && <Pill>Coding</Pill>}
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      <H2 id="voice-models">{modelsCopy.voiceTitle}</H2>
      <p className="text-muted-foreground mb-5 max-w-[68ch] text-[16px] leading-relaxed">
        {modelsCopy.voiceLead}
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel>
          <h3 className="font-heading text-lg font-semibold">Live conversation</h3>
          <p className="text-muted-foreground text-[14.5px]">
            You talk, the AI talks back (audio and text).
          </p>
          <Chain
            items={LIVE_MODELS.map((m, i) => ({
              label: m.label,
              model: m.model,
              note: i === 0 ? "First choice" : `If #${i} fails`,
            }))}
          />
        </Panel>
        <Panel>
          <h3 className="font-heading text-lg font-semibold">Dictation (mic button)</h3>
          <p className="text-muted-foreground text-[14.5px]">
            Words appear in the box while you speak.
          </p>
          <Chain
            items={TRANSCRIBE_STREAM_MODELS.map((m) => ({
              label: m.label,
              model: m.model,
              note: m.dedicated ? "Made for dictation" : "Listens only",
            }))}
          />
        </Panel>
        <Panel>
          <h3 className="font-heading text-lg font-semibold">Audio files and backup</h3>
          <p className="text-muted-foreground text-[14.5px]">
            The whole recording is sent at once.
          </p>
          <Chain
            items={TRANSCRIBE_FILE_MODELS.map((m, i) => ({
              label: m.label,
              model: m.model,
              note: i === 0 ? "Made for files" : "Asked to write what it hears",
            }))}
          />
        </Panel>
        <Panel>
          <h3 className="font-heading text-lg font-semibold">Read aloud</h3>
          <p className="text-muted-foreground mt-1 text-[14.5px] leading-relaxed">
            {modelsCopy.readAloud}
          </p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[14.5px]">
            <dt className="text-muted-foreground">Cost</dt>
            <dd>None</dd>
            <dt className="text-muted-foreground">Hindi text</dt>
            <dd>Read in its own pieces with a Hindi voice</dd>
          </dl>
        </Panel>
      </div>

      <H2 id="live-call">{modelsCopy.callTitle}</H2>
      <p className="text-muted-foreground mb-5 max-w-[68ch] text-[16px] leading-relaxed">
        {modelsCopy.callLead}
      </p>
      <Flow steps={modelsCopy.callSteps} />
    </div>
  );
}

export function RoutersPage() {
  const r = routersCopy;
  return (
    <div>
      <PageHead eyebrow={r.eyebrow} title={r.title} lead={r.lead} />
      <H2 id="chat-router">{r.chatTitle}</H2>
      <p className="text-muted-foreground mb-5 max-w-[68ch] text-[16px] leading-relaxed">
        <Rich text={r.chatLead} />
      </p>
      <Flow steps={r.chatSteps} />

      <H2 id="model-fallback">{r.fallbackTitle}</H2>
      <Panel>
        <h3 className="font-heading mb-2 text-lg font-semibold">{r.fallbackHead}</h3>
        <p className="text-muted-foreground max-w-[90ch] text-[15px] leading-relaxed">
          <Rich text={r.fallbackBody} />
        </p>
      </Panel>

      <H2 id="trpc">{r.trpcTitle}</H2>
      <Panel>
        <div className="font-mono text-[14px]">appRouter</div>
        <ul className="border-border mt-2 ml-2 flex flex-col gap-1.5 border-l pl-5 font-mono text-[14px]">
          {r.trpc.map(([name, note]) => (
            <li key={name}>
              {name}{" "}
              {note && (
                <em className="text-muted-foreground font-sans text-[13px] not-italic">{note}</em>
              )}
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground mt-4 text-[14px]">{r.trpcNote}</p>
      </Panel>

      <H2 id="api-routes">{r.routesTitle}</H2>
      <DataTable head={["Route", "What it does"]}>
        {r.routes.map(([route, what]) => (
          <tr key={route}>
            <td>
              <code className="font-mono text-[13.5px]">{route}</code>
            </td>
            <td className="text-muted-foreground">{what}</td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
