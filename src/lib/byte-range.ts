// HTTP byte ranges for media. Cloudflare static assets answer every Range request with the whole file (200), which
// breaks video playback on iPhone/iPad Safari and makes seeking unreliable, so the video is served through a route.

export type ByteRange = { start: number; end: number };

/** Parses a single "bytes=" range. null = no usable range (send everything); "unsatisfiable" = answer 416. */
export function parseRange(header: string | null, size: number): ByteRange | null | "unsatisfiable" {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const length = Number(match[2]);
    return length > 0 ? { start: Math.max(0, size - length), end: size - 1 } : "unsatisfiable";
  }
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start >= size || end < start ? "unsatisfiable" : { start, end };
}

/** Streams only the requested bytes of a source stream, without holding the whole file in memory. */
export function sliceStream(source: ReadableStream<Uint8Array>, { start, end }: ByteRange): ReadableStream<Uint8Array> {
  const reader = source.getReader();
  let offset = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) { controller.close(); return; }
        const from = Math.max(0, start - offset);
        const to = Math.min(value.byteLength, end + 1 - offset);
        offset += value.byteLength;
        const wanted = to > from;
        if (wanted) controller.enqueue(value.subarray(from, to));
        if (offset > end) { controller.close(); await reader.cancel(); return; }
        if (wanted) return;
      }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}
