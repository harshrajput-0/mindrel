import { Wrap } from "@/components/public/Wrap";
import { LEGAL_EMAIL, LEGAL_UPDATED, type LegalDoc } from "@/lib/data/legal";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <Wrap className="py-16 lg:py-24">
      <article className="mx-auto max-w-3xl">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">{doc.title}</h1>
        <p className="text-muted-foreground mt-2 text-sm">Last updated {LEGAL_UPDATED}</p>
        <p className="mt-6 text-lg leading-relaxed">{doc.intro}</p>

        {doc.sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="font-heading mb-3 text-xl font-semibold">{s.title}</h2>
            {s.text?.map((t) => (
              <p key={t} className="text-muted-foreground mb-3 leading-relaxed">
                {t}
              </p>
            ))}
            {s.list && (
              <ul className="text-muted-foreground list-disc space-y-2 pl-5 leading-relaxed">
                {s.list.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
            {s.table && (
              <div className="border-border mb-3 overflow-x-auto rounded-xl border">
                <table className="w-full min-w-140 text-left text-sm">
                  <thead className="bg-muted">
                    <tr>
                      {s.table.head.map((h) => (
                        <th key={h} className="p-3 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row) => (
                      <tr key={row[0]} className="border-border border-t align-top">
                        {row.map((cell) => (
                          <td key={cell} className="p-3">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.links && (
              <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {s.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {l.label}
                  </a>
                ))}
              </p>
            )}
          </section>
        ))}

        <p className="border-border mt-12 border-t pt-6 text-sm">
          Questions or requests:{" "}
          <a className="underline" href={`mailto:${LEGAL_EMAIL}`}>
            {LEGAL_EMAIL}
          </a>
        </p>
      </article>
    </Wrap>
  );
}
