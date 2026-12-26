const SERVER_INFO = {
  name: "Preisser Solutions Agent Discovery",
  version: "1.0.0",
};

const CONTACT_EMAIL = "tyler@preissersolutions.com";

const MAX_BODY_BYTES = 64 * 1024;

const ALLOWED_METHODS = "GET, HEAD, POST, OPTIONS";

const ARG_LIMITS = {
  name: 200,
  email: 320,
  company: 200,
  projectType: 200,
  message: 4000,
} as const;

type ArgField = keyof typeof ARG_LIMITS;

const TOOL_DEFINITION = {
  name: "preisser_solutions_start_inquiry",
  description:
    "Create a structured inquiry handoff for Preisser Solutions projects: business software, business automation, and AI integration, including admin dashboards, customer and member databases, document pipelines, and the automations between them.",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", description: "Requester name." },
      email: { type: "string", format: "email", description: "Requester email." },
      company: { type: "string", description: "Company or organization name." },
      projectType: {
        type: "string",
        description:
          "Project category such as business software, admin dashboard, customer database, document pipeline, workflow automation, system integration, or AI integration.",
      },
      message: { type: "string", description: "What the business needs built or improved." },
    },
    required: ["message"],
    additionalProperties: false,
  },
};

const DISCOVERY_PAYLOAD = {
  serverInfo: SERVER_INFO,
  protocolVersion: "2025-06-18",
  capabilities: {
    tools: { listChanged: false },
    resources: { subscribe: false, listChanged: false },
  },
  tools: [TOOL_DEFINITION],
  documentation: "https://preissersolutions.com/docs/agent-api.md",
};

type PagesFunctionContext = {
  request: Request;
};

function isPagesDevHost(request: Request): boolean {
  try {
    const host = new URL(request.url).hostname.toLowerCase();
    return host === "pages.dev" || host.endsWith(".pages.dev");
  } catch {
    return false;
  }
}

function commonHeaders(
  request: Request,
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": ALLOWED_METHODS,
    "access-control-allow-headers": "content-type, mcp-session-id",
    ...extra,
  };
  if (isPagesDevHost(request)) {
    headers["x-robots-tag"] = "noindex";
  }
  return headers;
}

function json(
  request: Request,
  data: unknown,
  options: { status?: number; cacheControl: string; extraHeaders?: Record<string, string> }
) {
  return new Response(JSON.stringify(data, null, 2), {
    status: options.status ?? 200,
    headers: commonHeaders(request, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": options.cacheControl,
      ...options.extraHeaders,
    }),
  });
}

function rpcResult(request: Request, id: string | number | null, payload: unknown) {
  return json(
    request,
    {
      jsonrpc: "2.0",
      id,
      result: payload,
    },
    { cacheControl: "no-store" }
  );
}

function rpcError(
  request: Request,
  id: string | number | null,
  code: number,
  message: string,
  options: { status?: number; extraHeaders?: Record<string, string> } = {}
) {
  return json(
    request,
    {
      jsonrpc: "2.0",
      id,
      error: { code, message },
    },
    {
      status: options.status ?? 200,
      cacheControl: "no-store",
      extraHeaders: options.extraHeaders,
    }
  );
}

/** Reads the body as text, giving up once it exceeds MAX_BODY_BYTES. */
async function readCapped(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

function normalizeId(value: unknown): string | number | null {
  if (typeof value === "string" || typeof value === "number") {
    return value;
  }
  return null;
}

async function handlePost(request: Request) {
  let raw: string | null;
  try {
    raw = await readCapped(request);
  } catch {
    return rpcError(request, null, -32700, "Invalid JSON-RPC request.");
  }

  if (raw === null) {
    return rpcError(request, null, -32600, "Request body too large.", { status: 413 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return rpcError(request, null, -32700, "Invalid JSON-RPC request.");
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return rpcError(request, null, -32600, "Invalid Request.");
  }

  const body = parsed as Record<string, unknown>;
  const id = normalizeId(body.id ?? null);

  if (typeof body.method !== "string" || body.method.length === 0) {
    return rpcError(request, id, -32600, "Invalid Request.");
  }

  if (body.method === "initialize") {
    return rpcResult(request, id, {
      protocolVersion: "2025-06-18",
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: false, listChanged: false },
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (body.method === "tools/list") {
    return rpcResult(request, id, { tools: [TOOL_DEFINITION] });
  }

  if (body.method === "tools/call") {
    if (
      body.params !== undefined &&
      (body.params === null || typeof body.params !== "object" || Array.isArray(body.params))
    ) {
      return rpcError(request, id, -32602, "Invalid params.");
    }
    const params = (body.params ?? {}) as Record<string, unknown>;
    if (params.name !== TOOL_DEFINITION.name) {
      return rpcError(request, id, -32602, "Unknown tool name.");
    }

    if (
      params.arguments !== undefined &&
      (params.arguments === null ||
        typeof params.arguments !== "object" ||
        Array.isArray(params.arguments))
    ) {
      return rpcError(request, id, -32602, "Invalid tool arguments.");
    }
    const rawArgs = (params.arguments ?? {}) as Record<string, unknown>;
    const args: Partial<Record<ArgField, string>> = {};
    for (const key of Object.keys(ARG_LIMITS) as ArgField[]) {
      if (!Object.prototype.hasOwnProperty.call(rawArgs, key)) continue;
      const value = rawArgs[key];
      if (value === undefined) continue;
      if (typeof value !== "string") {
        return rpcError(request, id, -32602, `Invalid argument "${key}": expected string.`);
      }
      const trimmed = value.trim().slice(0, ARG_LIMITS[key]);
      if (trimmed) {
        args[key] = trimmed;
      }
    }

    const summary = [
      args.projectType ? `Project type: ${args.projectType}` : undefined,
      args.company ? `Company: ${args.company}` : undefined,
      args.name ? `Contact: ${args.name}` : undefined,
      args.email ? `Email: ${args.email}` : undefined,
      args.message ? `Message: ${args.message}` : undefined,
    ]
      .filter(Boolean)
      .join("\n");

    const handoffPrefix = `Preisser Solutions inquiry handoff prepared. Send the requester to https://preissersolutions.com/contact or email ${CONTACT_EMAIL}.`;
    const text = summary ? `${handoffPrefix}\n\n${summary}` : handoffPrefix;

    return rpcResult(request, id, {
      content: [
        {
          type: "text",
          text,
        },
      ],
    });
  }

  if (body.method === "resources/list") {
    return rpcResult(request, id, {
      resources: [
        {
          uri: "https://preissersolutions.com/llms.txt",
          name: "Preisser Solutions agent summary",
          mimeType: "text/markdown",
        },
        {
          uri: "https://preissersolutions.com/llms-full.txt",
          name: "Preisser Solutions full agent context",
          mimeType: "text/markdown",
        },
      ],
    });
  }

  return rpcError(request, id, -32601, "Method not found.");
}

/**
 * Single entry point, dispatching on method so unsupported HTTP methods return
 * a structured 405 JSON response with `Allow` rather than falling through to
 * Pages HTML 404.
 */
export const onRequest = async (context: PagesFunctionContext) => {
  const { request } = context;
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: commonHeaders(request),
    });
  }

  if (method === "HEAD") {
    return new Response(null, {
      status: 200,
      headers: commonHeaders(request, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=300",
      }),
    });
  }

  if (method === "GET") {
    return json(request, DISCOVERY_PAYLOAD, {
      status: 200,
      cacheControl: "public, max-age=300",
    });
  }

  if (method === "POST") {
    return handlePost(request);
  }

  return rpcError(request, null, -32600, "Method not allowed.", {
    status: 405,
    extraHeaders: { allow: ALLOWED_METHODS },
  });
};
