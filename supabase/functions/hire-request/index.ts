import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return replacements[character];
  });

const hashIp = async (ip: string) => {
  const bytes = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendApiKey =
    Deno.env.get("RESEND_API_KEY") ?? Deno.env.get("SMTP_API_KEY");

  if (!supabaseUrl || !serviceRoleKey || !resendApiKey) {
    console.error("Hire request function is missing required environment settings.");
    return jsonResponse({ error: "The hire request service is not configured." }, 500);
  }

  let body: Record<string, unknown>;
  try {
    const parsedBody: unknown = await request.json();
    if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
      return jsonResponse({ error: "Invalid request body." }, 400);
    }
    body = parsedBody as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const equipment = Array.isArray(body.equipment)
    ? [...new Set(body.equipment.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean))]
    : [];

  if (!name || name.length > 120 || !email || email.length > 254 || !isEmail(email)) {
    return jsonResponse({ error: "A valid name and email address are required." }, 400);
  }
  if (!phone || phone.length > 40) {
    return jsonResponse({ error: "A valid phone number is required." }, 400);
  }
  if (message.length > 2000) {
    return jsonResponse({ error: "The additional message is too long." }, 400);
  }
  if (!equipment.length || equipment.length > 30 || equipment.some((item) => item.length > 160)) {
    return jsonResponse({ error: "Select between 1 and 30 valid equipment items." }, 400);
  }

  const clientIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!clientIp) {
    return jsonResponse({ error: "Unable to process the request source." }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: allowed, error: rateLimitError } = await adminClient.rpc(
    "consume_hire_request_rate_limit",
    { p_ip_hash: await hashIp(clientIp) },
  );
  if (rateLimitError) {
    console.error("Hire request rate limit check failed:", rateLimitError.message);
    return jsonResponse({ error: "Unable to process your request right now." }, 500);
  }
  if (!allowed) {
    return jsonResponse(
      { error: "Too many hire requests. Please try again later." },
      429,
    );
  }

  const escapedName = escapeHtml(name);
  const escapedEmail = escapeHtml(email);
  const escapedPhone = escapeHtml(phone);
  const escapedMessage = escapeHtml(message || "No additional message provided.");
  const equipmentText = equipment.map((item) => `- ${item}`).join("\n");
  const equipmentHtml = equipment
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: "Geomatics <non-reply@auth.geomatics.co.ke>",
        to: ["faith.talam01@gmail.com", "marvin@geomatics.co.ke"],
        reply_to: email,
        subject: "GeoShop equipment hire request",
        text: [
          "A new GeoShop equipment hire request was submitted.",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          "",
          "Equipment:",
          equipmentText,
          "",
          "Additional message:",
          message || "No additional message provided.",
        ].join("\n"),
        html: `<h2>GeoShop equipment hire request</h2><p><strong>Name:</strong> ${escapedName}</p><p><strong>Email:</strong> ${escapedEmail}</p><p><strong>Phone:</strong> ${escapedPhone}</p><p><strong>Equipment:</strong></p><ul>${equipmentHtml}</ul><p><strong>Additional message:</strong></p><p>${escapedMessage.replace(/\r?\n/g, "<br>")}</p>`,
      }),
    });
  } catch (error) {
    console.error("Hire request email delivery failed:", error);
    return jsonResponse({ error: "Unable to send your hire request right now." }, 502);
  }

  if (!response.ok) {
    console.error("Hire request email provider returned a failure:", response.status);
    return jsonResponse({ error: "Unable to send your hire request right now." }, 502);
  }

  return jsonResponse({ message: "Hire request sent." });
});
