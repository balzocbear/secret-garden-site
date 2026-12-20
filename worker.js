// Sert les .mp4/.mp3 avec les requêtes Range (206) pour Safari iPhone. Le reste passe tel quel.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!/\.(mp4|mp3)$/i.test(url.pathname)) return env.ASSETS.fetch(request);
    const h = new Headers(request.headers); h.delete('range');
    const full = await env.ASSETS.fetch(new Request(request.url, { method: 'GET', headers: h }));
    if (!full.ok) return full;
    const buf = await full.arrayBuffer(), size = buf.byteLength;
    const base = new Headers(full.headers);
    base.set('Accept-Ranges', 'bytes');
    base.delete('Content-Encoding');
    const range = request.headers.get('range');
    const head = request.method === 'HEAD';
    if (!range) { base.set('Content-Length', size); return new Response(head ? null : buf, { status: 200, headers: base }); }
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    let start, end;
    if (m && m[1] !== '') { start = +m[1]; end = m[2] !== '' ? Math.min(+m[2], size - 1) : size - 1; }
    else if (m && m[2] !== '') { start = Math.max(size - +m[2], 0); end = size - 1; }
    if (start === undefined || start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' } });
    }
    base.set('Content-Range', `bytes ${start}-${end}/${size}`);
    base.set('Content-Length', end - start + 1);
    return new Response(head ? null : buf.slice(start, end + 1), { status: 206, headers: base });
  }
};
