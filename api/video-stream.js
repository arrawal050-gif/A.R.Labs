const UNIT_SOURCES = Object.freeze({
  "1": "https://archive.org/download/agge501-entomology-unit1-to-5/unit1_agge501_final.mp4",
  "2": "https://archive.org/download/agge501-entomology-unit1-to-5/unit2_agge501_final.mp4",
  "3": "https://archive.org/download/agge501-entomology-unit1-to-5/unit3_agge501_final.mp4",
  "4": "https://archive.org/download/agge501-entomology-unit1-to-5/unit4_agge501_final.mp4",
  "5": "https://archive.org/download/agge501-entomology-unit1-to-5/unit5_agge501_3d_final.mp4",
});

const DEFAULT_CHUNK_BYTES = 1024 * 1024; // 1 MB
const MAX_CHUNK_BYTES = 2 * 1024 * 1024; // 2 MB cap (below Vercel 4.5 MB limit)

function isAllowedHost(urlValue) {
  if (!urlValue || typeof urlValue !== "string") {
    return false;
  }
  try {
    const { hostname, protocol } = new URL(urlValue);
    if (protocol !== "http:" && protocol !== "https:") {
      return false;
    }
    const host = hostname.toLowerCase();
    return (
      host === "ar-labs-theta.vercel.app" ||
      (host.endsWith(".vercel.app") && host.length > ".vercel.app".length) ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

function hasValidOriginOrReferer(headers) {
  const origin = headers.origin;
  const referer = headers.referer;

  if (!origin && !referer) {
    return false;
  }
  if (origin && !isAllowedHost(origin)) {
    return false;
  }
  if (referer && !isAllowedHost(referer)) {
    return false;
  }
  return true;
}

function parseAndCapRange(rangeHeader) {
  if (!rangeHeader) {
    return { start: 0, end: DEFAULT_CHUNK_BYTES - 1 };
  }

  const match = /^bytes=(\d+)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) {
    return null;
  }

  const start = Number.parseInt(match[1], 10);
  if (!Number.isSafeInteger(start) || start < 0) {
    return null;
  }

  const maxEnd = start + MAX_CHUNK_BYTES - 1;
  if (!match[2]) {
    return { start, end: maxEnd };
  }

  const requestedEnd = Number.parseInt(match[2], 10);
  if (!Number.isSafeInteger(requestedEnd) || requestedEnd < start) {
    return null;
  }

  return { start, end: Math.min(requestedEnd, maxEnd) };
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!hasValidOriginOrReferer(req.headers || {})) {
    return res.status(403).json({ error: "Direct access disabled" });
  }

  const unit = req.query && req.query.unit != null ? String(req.query.unit) : "";
  const upstreamUrl = Object.prototype.hasOwnProperty.call(UNIT_SOURCES, unit)
    ? UNIT_SOURCES[unit]
    : null;

  if (!upstreamUrl) {
    return res.status(400).json({ error: "Invalid unit" });
  }

  const parsedRange = parseAndCapRange(req.headers ? req.headers.range : undefined);
  if (!parsedRange) {
    return res.status(416).json({ error: "Invalid Range header" });
  }

  const upstreamRange = `bytes=${parsedRange.start}-${parsedRange.end}`;

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method: req.method,
      headers: {
        Range: upstreamRange,
        "User-Agent": "AR-Labs-Video-Proxy/1.0",
      },
      redirect: "follow",
    });

    if (upstreamRes.status === 416) {
      const contentRange = upstreamRes.headers.get("content-range");
      if (contentRange) {
        res.setHeader("Content-Range", contentRange);
      }
      return res.status(416).json({ error: "Range not satisfiable" });
    }

    if (!upstreamRes.ok && upstreamRes.status !== 206) {
      return res.status(502).json({ error: "Upstream stream unavailable" });
    }

    const buffer =
      req.method === "HEAD"
        ? Buffer.alloc(0)
        : Buffer.from(await upstreamRes.arrayBuffer());

    const cappedBuffer =
      buffer.length > MAX_CHUNK_BYTES ? buffer.subarray(0, MAX_CHUNK_BYTES) : buffer;

    const upstreamContentRange = upstreamRes.headers.get("content-range");
    const contentRange =
      upstreamContentRange ||
      `bytes ${parsedRange.start}-${parsedRange.start + Math.max(cappedBuffer.length - 1, 0)}/*`;

    const contentLength =
      req.method === "HEAD"
        ? upstreamRes.headers.get("content-length") || String(parsedRange.end - parsedRange.start + 1)
        : String(cappedBuffer.length);

    res.status(206);
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Range", contentRange);
    res.setHeader("Content-Length", contentLength);
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (req.method === "HEAD") {
      return res.end();
    }
    return res.send(cappedBuffer);
  } catch {
    return res.status(502).json({ error: "Failed to fetch video stream" });
  }
};
