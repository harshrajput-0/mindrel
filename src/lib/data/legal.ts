import { CONTACT_EMAIL } from "@/lib/constants";

// Legal pages. These describe what the code does and what each provider's terms said on the date
// below. When a provider, cookie or stored field changes, change this file too.
export const LEGAL_UPDATED = "22 December 2026";
export const LEGAL_EMAIL = CONTACT_EMAIL;

export interface LegalSection {
  title: string;
  text?: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
  links?: { label: string; href: string }[];
}
export interface LegalDoc {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export const terms: LegalDoc = {
  title: "Terms and Conditions",
  intro:
    "Mindrel is a free AI assistant run by an individual developer, Harsh. By using it you agree to these terms. If you do not agree, please do not use it.",
  sections: [
    {
      title: "Who can use Mindrel",
      list: [
        "You must be 18 or older. Google's Gemini API terms do not allow it in services likely to be used by people under 18.",
        "Mindrel is not offered to people in the European Economic Area, Switzerland or the United Kingdom. Google allows only its paid service there, and Mindrel uses the free one.",
      ],
    },
    {
      title: "Free models may learn from what you send",
      text: [
        "Some AI and search providers may keep your input and use it to improve or train their models, and people may review it. Do not enter passwords, keys, health, financial or other private information, or anyone else's personal data. The Privacy Policy lists each provider.",
      ],
    },
    {
      title: "AI output can be wrong",
      list: [
        "Answers, research results and code may be incorrect, incomplete or insecure. Check them before relying on them.",
        "Do not use Mindrel for medical, legal, financial or safety-critical decisions.",
        "Review and test any app it builds before putting it into real use.",
      ],
    },
    {
      title: "Acceptable use",
      text: [
        "Do not use Mindrel to break the law, harm or harass others, create sexual content involving minors, spread malware or phishing pages, infringe others' rights, get around safety filters, overload or probe the service, or resell it. The providers' own usage policies also apply to you.",
      ],
    },
    {
      title: "Your content",
      text: [
        "You keep whatever rights you have in what you send, and Mindrel claims no ownership of the output. You allow us and our providers to process your content to run the service, and providers to use it as described in the Privacy Policy. Output may be similar to what others receive.",
        "Anyone who has a shared chat link can read that chat. Apps run with Go live get a public web address.",
      ],
    },
    {
      title: "Availability and accounts",
      text: [
        "The service runs on free tiers, so it may be slow, rate-limited, changed or shut down without notice, and data may be lost. Keep your own copies. We may restrict or remove accounts that break these terms. You can delete your account in Settings.",
      ],
    },
    {
      title: "Liability and law",
      text: [
        "Mindrel is provided as is, without warranties. As far as the law allows, we are not liable for loss or damage from using it. Nothing here removes rights the law gives you. These terms are governed by the laws of India.",
        "We may update these terms; the date above shows the latest version.",
      ],
    },
  ],
};

export const privacy: LegalDoc = {
  title: "Privacy Policy",
  intro:
    "What Mindrel collects, who receives it and what they may do with it. In short: it is built on free AI services, and some of them use what you send to improve or train models.",
  sections: [
    {
      title: "What we store",
      list: [
        "Account: name, email, a hashed password if you set one, profile picture, and Google account details if you sign in with Google.",
        "Sign-in sessions: including IP address and browser user agent.",
        "Contact form: your name, email and message are emailed to us through Gmail.",
        "Content: chats, attached files, builds and their code, and settings. Chats made as a guest, before sign-in was required, are linked to a random ID in a cookie.",
      ],
    },
    {
      title: "AI and search providers",
      text: [
        "Which providers get your text depends on the model and feature you use. Messages can include earlier parts of the chat and your files.",
      ],
      table: {
        head: ["Provider", "Used for", "What they may do with it"],
        rows: [
          [
            "Google Gemini API (free tier)",
            "Chat, building, files, dictation, live voice",
            "Uses input and output to improve and develop Google products and machine learning. Human reviewers may read it, after Google disconnects it from our account and key.",
          ],
          [
            "Groq",
            "Some models",
            "Its services agreement does not allow training on inputs or outputs without permission. Not retained by default, but may be logged for up to 30 days to fix faults or investigate abuse.",
          ],
          [
            "OpenRouter and the model hosts behind it (free models)",
            "Some models",
            "OpenRouter says it does not log prompts unless the account opts in. The company hosting a free model may keep them and, depending on its policy and our account settings, train on them.",
          ],
          [
            "Tavily",
            "Web search and reading links in chat and builds",
            "May use query data to improve its service, may train on input to some AI features, and may pass queries to other search providers.",
          ],
          [
            "Exa",
            "/research",
            "Its privacy policy allows query data to be used to improve products, including training and fine-tuning models.",
          ],
        ],
      },
      links: [
        { label: "Gemini API terms", href: "https://ai.google.dev/gemini-api/terms" },
        { label: "Groq data", href: "https://console.groq.com/docs/your-data" },
        {
          label: "OpenRouter logging",
          href: "https://openrouter.ai/docs/guides/privacy/provider-logging",
        },
        { label: "Tavily privacy", href: "https://www.tavily.com/privacy" },
        { label: "Exa privacy", href: "https://exa.ai/privacy-policy" },
      ],
    },
    {
      title: "Other services",
      list: [
        "Cloudinary stores attached files and profile pictures. Anyone who has a file's direct address can open it.",
        "E2B runs live app sandboxes, and Inngest runs background jobs such as builds.",
        "Google provides sign-in, and source icons are loaded from Google, which tells it which sites are listed.",
        "Gmail sends verification and password emails.",
        "Our hosting and database providers process data to run the site. These services may be outside your country.",
      ],
    },
    {
      title: "Why, and what we do not do",
      text: [
        "We use your data to run the features you ask for, keep your history, secure accounts and fix problems. We do not sell it or show ads, and we do not train our own models on it.",
      ],
    },
    {
      title: "Keeping and deleting",
      list: [
        "Data stays until you delete it. Sign-in sessions expire after 7 days without renewal.",
        "Deleting a chat removes its messages and builds from our database. Uploaded files can remain in Cloudinary.",
        "Deleting your account removes your chats, builds and settings, and then asks Cloudinary to delete your files and E2B to stop sandboxes.",
        "The copy of a file sent to Gemini is deleted by Google after 48 hours.",
        "We cannot pull back data a provider has already received; its own retention rules apply.",
      ],
    },
    {
      title: "Your choices and rights",
      text: [
        "You can ask for access to, correction of or deletion of your data, or raise a complaint, by email. You can also use Mindrel without attaching files or private details.",
      ],
    },
  ],
};

export const cookiePolicy: LegalDoc = {
  title: "Cookie Policy",
  intro:
    "Mindrel uses cookies and browser storage to sign you in and remember your choices. It sets no advertising or analytics cookies.",
  sections: [
    {
      title: "Cookies",
      table: {
        head: ["Name", "Purpose", "Lasts"],
        rows: [
          ["mindrel_owner", "Links older guest chats to you until you sign in", "Up to 1 year"],
          ["better-auth.session_token", "Keeps you signed in", "7 days, renewed with use"],
          ["better-auth.session_data", "Short cache of your session", "1 day"],
          ["better-auth sign-in cookies", "Protect Google sign-in", "A few minutes"],
          ["sidebar_state", "Remembers if the sidebar is open", "7 days"],
        ],
      },
      text: ["On the secure site, sign-in cookie names may start with __Secure-."],
    },
    {
      title: "Browser storage",
      text: [
        "Your browser also keeps your light or dark mode, colour theme, font, accent, sidebar width, and voice and dictation preferences until you clear it.",
      ],
    },
    {
      title: "Your control",
      text: [
        "You can clear or block these in your browser. Without them, sign-in will not work. Google and other sites you visit from Mindrel set their own cookies under their own policies.",
      ],
    },
  ],
};
