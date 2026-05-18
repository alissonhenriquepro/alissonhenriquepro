// netlify/functions/chat.js
// Proxy seguro — a ANTHROPIC_API_KEY fica só no servidor Netlify

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: CORS, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return {
      statusCode: 500, headers: CORS,
      body: JSON.stringify({ error: "ANTHROPIC_API_KEY não configurada. Adicione nas variáveis de ambiente do Netlify." }),
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const payload = {
      model: body.model || "claude-sonnet-4-20250514",
      max_tokens: Math.min(body.max_tokens || 600, 2000),
      messages: body.messages || [],
    };
    if (body.system) payload.system = body.system;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      return { statusCode: res.status, headers: CORS, body: JSON.stringify({ error: data?.error?.message || "Erro Anthropic" }) };
    }
    return { statusCode: 200, headers: CORS, body: JSON.stringify(data) };

  } catch (err) {
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
  }
};
