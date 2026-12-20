// Shared branded layout for every email. Table-based with inline styles on purpose:
// email clients ignore most modern CSS (no variables, no oklch, no flex/grid).

const C = {
  signal: "#3f4fbb", // --signal (light)
  signalDark: "#a1b1ff", // --signal (dark)
  bg: "#f5f5f5",
  card: "#ffffff",
  text: "#0a0a0a",
  muted: "#737373",
  border: "#e5e5e5",
  bgDark: "#0a0a0a",
  cardDark: "#171717",
  textDark: "#fafafa",
  mutedDark: "#a3a3a3",
  borderDark: "#2a2a2a",
};

const MARK_URL = process.env.EMAIL_MARK_URL ?? "";

const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;

export interface EmailContent {
  preheader: string; // the grey preview text next to the subject in the inbox
  heading: string;
  paragraphs: string[]; // plain text, escaped for you
  button: { label: string; url: string };
  footnote?: string;
}

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderEmail({ preheader, heading, paragraphs, button, footnote }: EmailContent) {
  const url = esc(button.url);

  const body = paragraphs
    .map(
      (p) =>
        `<p class="text" style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${C.text};">${esc(p)}</p>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${esc(heading)}</title>
  <style>
    @media (prefers-color-scheme: dark) {
      .bg { background-color: ${C.bgDark} !important; }
      .card { background-color: ${C.cardDark} !important; border-color: ${C.borderDark} !important; }
      .text { color: ${C.textDark} !important; }
      .muted { color: ${C.mutedDark} !important; }
      .rule { border-color: ${C.borderDark} !important; }
      .dot { background-color: ${C.signalDark} !important; }
      .link { color: ${C.signalDark} !important; }
      .btn { background-color: ${C.signalDark} !important; }
      .btn a { color: ${C.bgDark} !important; }
    }
    @media (max-width: 600px) {
      .card { border-radius: 0 !important; }
      .pad { padding: 28px 22px !important; }
    }
  </style>
  
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@700&display=swap" rel="stylesheet">
</head>
<body class="bg" style="margin:0;padding:0;background-color:${C.bg};">
  <!-- hidden preview text -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" style="background-color:${C.bg};">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" class="card" style="width:100%;max-width:560px;background-color:${C.card};border:1px solid ${C.border};border-radius:12px;">
          <tr>
            <td class="pad" style="padding:36px 40px;font-family:${FONT};">

              <!-- wordmark: name + the signal dot from the traced line -->
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
                  <tr>
                    ${
                      MARK_URL
                        ? `<td style="vertical-align:middle;padding-right:10px;">
                             <img src="${MARK_URL}" width="30" height="21" alt="" style="display:block;border:0;">
                           </td>`
                        : ""
                    }
                    <td class="text" style="vertical-align:middle;font-family:'Inter', ${FONT};font-size:22px;font-weight:700;letter-spacing:-0.02em;color:${C.text};">Mindrel</td>
                    <td style="vertical-align:bottom;padding:0 0 6px 3px;">
                      <div class="dot" style="width:7px;height:7px;border-radius:50%;background-color:${C.signal};font-size:0;line-height:0;">&nbsp;</div>
                    </td>
                  </tr>
                </table>

              <h1 class="text" style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:700;color:${C.text};">${esc(heading)}</h1>

              ${body}

              <!-- button -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
                <tr>
                  <td class="btn" align="center" bgcolor="${C.signal}" style="border-radius:8px;background-color:${C.signal};">
                    <a href="${url}" target="_blank" style="display:inline-block;padding:12px 24px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">${esc(button.label)}</a>
                  </td>
                </tr>
              </table>

              <p class="muted" style="margin:0 0 4px;font-size:13px;line-height:1.5;color:${C.muted};">Or paste this link into your browser:</p>
              <p style="margin:0 0 24px;font-size:13px;line-height:1.5;word-break:break-all;"><a class="link" href="${url}" target="_blank" style="color:${C.signal};text-decoration:underline;">${url}</a></p>

              <hr class="rule" style="border:0;border-top:1px solid ${C.border};margin:0 0 20px;">

              ${
                footnote
                  ? `<p class="muted" style="margin:0 0 8px;font-size:13px;line-height:1.5;color:${C.muted};">${esc(footnote)}</p>`
                  : ""
              }
              <p class="muted" style="margin:0;font-size:12px;line-height:1.5;color:${C.muted};">Mindrel &middot; Sent because of activity on your account.</p>

            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Plain-text version for clients that don't show HTML (also helps spam filters)
export function renderEmailText({ heading, paragraphs, button, footnote }: EmailContent) {
  return [
    heading,
    "",
    ...paragraphs,
    "",
    `${button.label}: ${button.url}`,
    "",
    footnote ?? "",
    "",
    "Mindrel",
  ]
    .join("\n")
    .trim();
}
