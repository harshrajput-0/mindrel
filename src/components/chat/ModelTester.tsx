"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type Provider = "groq" | "openrouter" | "gemini";

// One row of the "Check model IDs" result
type CheckResult = { model: string; usedFor: string[]; ok: boolean; note: string };

const PROVIDERS: { value: Provider; label: string }[] = [
  { value: "groq", label: "Groq" },
  { value: "openrouter", label: "OpenRouter" },
  { value: "gemini", label: "Gemini" },
];

export function ModelTester() {
  const trpc = useTRPC();
  const [provider, setProvider] = useState<Provider>("groq");
  const [model, setModel] = useState("");
  const [prompt, setPrompt] = useState("Say hi in 5 words");

  const { mutate, data, error, isPending } = useMutation(trpc.testModel.mutationOptions());
  const check = useMutation(trpc.checkModels.mutationOptions());

  const handleSend = () => {
    if (!prompt.trim()) return;
    mutate({ provider, prompt, model: model.trim() || undefined });
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Model tester</CardTitle>
          <CardDescription>
            Sends a prompt straight to the provider (no Inngest) so you see the reply immediately.
            Use this to sanity-check a provider or model id.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex gap-2">
            {PROVIDERS.map((p) => (
              <Button
                key={p.value}
                type="button"
                variant={provider === p.value ? "default" : "outline"}
                onClick={() => setProvider(p.value)}
              >
                {p.label}
              </Button>
            ))}
          </div>

          <Input
            placeholder="model override (optional — leave blank for default)"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />

          <Textarea
            placeholder="your prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
          />

          <Button onClick={handleSend} disabled={isPending || !prompt.trim()}>
            {isPending ? "Sending..." : "Send"}
          </Button>

          {error && <p className="text-sm whitespace-pre-wrap text-red-500">{error.message}</p>}

          {data && (
            <div className="bg-muted rounded-md border p-3 text-sm">
              <p className="text-muted-foreground mb-1 font-medium">{data.model}</p>
              <p className="whitespace-pre-wrap">{data.text}</p>
            </div>
          )}
        </CardContent>
      </Card>
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Check model IDs</CardTitle>
          <CardDescription>
            Asks Google if each Gemini model name exists (no tokens used). Names marked with a red
            cross need to be fixed in src/lib/data/models.ts or voice-models.ts.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button onClick={() => check.mutate()} disabled={check.isPending}>
            {check.isPending ? "Checking..." : "Check all Gemini model IDs"}
          </Button>

          {check.error && (
            <p className="text-sm whitespace-pre-wrap text-red-500">{check.error.message}</p>
          )}

          {check.data && (
            <ul className="flex flex-col gap-2 text-sm">
              {check.data.map((r: CheckResult) => (
                <li key={r.model} className="bg-muted rounded-md border p-2">
                  <p className="font-medium">
                    {r.ok ? "✅" : "❌"} {r.model}
                  </p>
                  <p className="text-muted-foreground text-xs">Used for: {r.usedFor.join(", ")}</p>
                  <p className="text-muted-foreground text-xs wrap-break-word">{r.note}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
