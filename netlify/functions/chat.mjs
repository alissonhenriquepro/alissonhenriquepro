// POST /api/chat: proxy da IA. A ANTHROPIC_API_KEY fica só no servidor.
// Visitantes falam apenas com a ALA; só o admin logado escolhe as instruções.
import { ALA_SYS } from "../lib/ala-prompt.mjs";
import { isAdmin } from "../lib/auth.mjs";

const MODEL = "claude-sonnet-5-6";
const THINKING_ROOM = 2000; // o raciocínio do modelo também conta em max_tokens

const fail = (status, error) => Response.json({ error }, { status });

function cleanMessages(messages, maxChars) {
  const list = (Array.isArray(messages) ? messages : [])
    .filter((m) => ["user", "assistant"].includes(m?.role) && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, maxChars) }));
  // A API exige que a conversa comece pelo usuário (a ALA abre com uma saudação).
  const first = list.findIndex((m) => m.role === "user");
  return first < 0 ? [] : list.slice(first);
}

export default async (req) => {
  if (req.method !== "POST") return fail(405, "Método não permitido.");
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fail(500, "ANTHROPIC_API_KEY não configurada no Netlify.");

  let body;
  try { body = (await req.json()) ?? {}; } catch { return fail(400, "JSON inválido."); }

  const hasToken = req.headers.has("authorization");
  const admin = hasToken && isAdmin(req);
  if (hasToken && !admin) return fail(401, "Sessão expirada. Entre de novo.");

  const messages = cleanMessages(body.messages, admin ? 20_000 : 2000);
  if (!messages.length) return fail(400, "Mensagem vazia.");
  const textTokens = admin ? Math.min(Number(body.max_tokens) || 1000, 2000) : 350;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: textTokens + THINKING_ROOM,
        output_config: { effort: "low" },
        system: admin ? String(body.system || "Responda em português brasileiro.") : ALA_SYS,
        messages,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      console.error("Anthropic", res.status, data?.error?.message);
      return fail(502, admin ? data?.error?.message || "Erro na IA." : "Erro na IA.");
    }
    const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    return text ? Response.json({ text }) : fail(502, "A IA não respondeu. Tente de novo.");
  } catch (err) {
    console.error(err);
    return fail(502, "Falha ao falar com a IA.");
  }
};

export const config = {
  path: "/api/chat",
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
