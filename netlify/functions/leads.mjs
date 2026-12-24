// POST  /api/login  → token do admin
// POST  /api/leads  → grava um lead (público, vem do formulário)
// GET   /api/leads  → lista os leads (admin)
// PATCH /api/leads  → muda o status de um lead (admin)
//
// Login e leads dividem um arquivo porque os planos básicos do Netlify
// permitem só 2 regras de rate limit por projeto (a outra protege o chat).
import { randomBytes } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { authConfigured, isAdmin, login } from "../lib/auth.mjs";

const STATUS = ["novo", "contato", "proposta", "fechado", "arquivado"];
const MAX_BODY = 30_000;
const P1 = ["segmento", "desafio", "experiencia", "investimento", "urgencia"];
const P2 = [
  "nome", "negocio", "nicho", "cidade", "tel", "email", "instagram", "facebook", "site", "outras",
  "wa_business", "google_negocio", "fb_configurado", "conta_anuncios", "pixel", "campanhas",
  "orcamento_dia", "objetivo_ads", "wa_num", "msgs_dia", "catalogo", "automacao", "atende_24h",
  "ferr_auto", "gmn_link", "avaliacoes", "qtd_aval", "nota", "aparece_nome", "aparece_seg", "logo",
  "miv", "precisa_app", "crm", "crm_tool", "clientes", "faturamento", "equipe", "meta", "tentou", "extra",
];

const fail = (status, error) => Response.json({ error }, { status });
const pick = (src, keys) =>
  Object.fromEntries(keys.map((k) => [k, typeof src?.[k] === "string" ? src[k].trim().slice(0, 1000) : ""]));

export default async (req) => {
  const isLogin = new URL(req.url).pathname === "/api/login";
  let body = {};
  if (req.method !== "GET") {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail(413, "Dados grandes demais.");
    try { body = JSON.parse(raw) ?? {}; } catch { return fail(400, "JSON inválido."); }
  }

  if (isLogin) {
    if (req.method !== "POST") return fail(405, "Método não permitido.");
    if (!authConfigured()) return fail(500, "Defina ADMIN_PASSWORD (12+ caracteres) no Netlify.");
    const token = login(body.user ?? "", body.password ?? "");
    return token ? Response.json({ token }) : fail(401, "Credenciais incorretas");
  }

  const store = getStore({ name: "leads", consistency: "strong" });

  if (req.method === "POST") {
    const p1 = pick(body.p1, P1), p2 = pick(body.p2, P2);
    // O formulário não obriga nenhum campo, então só descartamos envios totalmente vazios.
    if (!Object.values(p2).some(Boolean)) return fail(400, "Formulário vazio.");
    const id = `lead_${Date.now()}_${randomBytes(4).toString("hex")}`;
    await store.setJSON(id, { id, date: new Date().toISOString(), status: "novo", p1, p2 });
    return Response.json({ ok: true }, { status: 201 });
  }

  if (!isAdmin(req)) return fail(401, "Sessão expirada. Entre de novo.");

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const leads = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
    return Response.json({ leads: leads.sort((a, b) => b.date.localeCompare(a.date)) });
  }

  if (req.method === "PATCH") {
    if (!STATUS.includes(body.status) || !/^lead_\w+$/.test(body.id)) return fail(400, "Pedido inválido.");
    const lead = await store.get(body.id, { type: "json" });
    if (!lead) return fail(404, "Lead não encontrado.");
    await store.setJSON(body.id, { ...lead, status: body.status });
    return Response.json({ ok: true });
  }

  return fail(405, "Método não permitido.");
};

export const config = {
  path: ["/api/login", "/api/leads"],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
