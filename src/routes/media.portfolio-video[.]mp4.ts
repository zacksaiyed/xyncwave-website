import { createFileRoute } from "@tanstack/react-router";
import { parseRange, sliceStream } from "../lib/byte-range";

// The portfolio video with Range support (206). The file itself lives in public/videos and is read through the
// Cloudflare assets binding (nitro exposes it on globalThis.__env__); local dev falls back to a normal fetch.
const SOURCE = "/videos/xwc-portfolio-video.mp4";
type Assets = { fetch: (request: Request) => Promise<Response> };

async function serve(request: Request, head: boolean): Promise<Response> {
  const url = new URL(SOURCE, request.url);
  const assets = (globalThis as { __env__?: { ASSETS?: Assets } }).__env__?.ASSETS;
  const file = assets ? await assets.fetch(new Request(url)) : await fetch(url);
  if (!file.ok || !file.body) return new Response("Video unavailable", { status: 404 });

  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=3600",
  });
  let size = Number(file.headers.get("content-length"));
  let body: ReadableStream<Uint8Array> = file.body;
  if (!size) {
    const buffer = await file.arrayBuffer();
    size = buffer.byteLength;
    body = new Blob([buffer]).stream();
  }

  const range = parseRange(request.headers.get("range"), size);
  if (range === "unsatisfiable") {
    await body.cancel();
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}`, "Accept-Ranges": "bytes" } });
  }
  const length = range ? range.end - range.start + 1 : size;
  if (range) headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
  headers.set("Content-Length", String(length));
  const status = range ? 206 : 200;

  if (head) {
    await body.cancel();
    return new Response(null, { status, headers });
  }
  let stream = range ? sliceStream(body, range) : body;
  // On Workers a streamed body only keeps its Content-Length when piped through FixedLengthStream.
  const Fixed = (globalThis as { FixedLengthStream?: new (length: number) => TransformStream<Uint8Array, Uint8Array> }).FixedLengthStream;
  if (Fixed) stream = stream.pipeThrough(new Fixed(length));
  return new Response(stream, { status, headers });
}

export const Route = createFileRoute("/media/portfolio-video.mp4")({
  server: {
    handlers: {
      GET: ({ request }) => serve(request, false),
      HEAD: ({ request }) => serve(request, true),
    },
  },
});
