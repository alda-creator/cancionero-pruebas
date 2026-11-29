import { writeFile } from 'node:fs/promises';

const targets = [
  {
    name: 'Corazones siempre alegres',
    url: 'https://www.himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres',
    markers: ['Corazones siempre alegres', 'Verso 1', 'Coro', 'rebosando gratitud']
  },
  {
    name: 'Venimos ante Ti Señor',
    url: 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025/alabanza/13-venimos-ante-ti-senor',
    markers: ['Venimos ante Ti Señor', 'Verso 1', 'corazones', 'adoración']
  }
];

function inspect(html) {
  const title = html.match(/<title[^>]*>([\\s\\S]*?)<\\/title>/i)?.[1]
    ?.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim() || null;
  const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m => m[1]);
  const headings = [...html.matchAll(/<h[1-4][^>]*>([\\s\\S]*?)<\\/h[1-4]>/gi)]
    .map(m => m[1].replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim())
    .filter(Boolean).slice(0, 30);
  const classes = [...html.matchAll(/class=["']([^"']+)["']/gi)]
    .flatMap(m => m[1].split(/\\s+/)).filter(Boolean);
  const classTokens = [...new Set(classes)].filter(v => /chord|acorde|lyric|line|row|section|verse|coro/i.test(v)).slice(0, 80);
  return {
    title,
    htmlBytes: Buffer.byteLength(html, 'utf8'),
    scriptSources: scripts,
    headings,
    classTokens,
    hasHydrationData: /__NEXT_DATA__|__NUXT__|__INITIAL_STATE__|__APOLLO_STATE__|__remixContext/i.test(html),
    hasSongMarkers: {}
  };
}

const results = [];
for (const target of targets) {
  try {
    const response = await fetch(target.url, {
      headers: {
        'user-agent': 'Cancionero-Himnoteca-Source-Audit/1.0 (authorized integration evaluation)',
        'accept': 'text/html,application/xhtml+xml'
      },
      signal: AbortSignal.timeout(20000),
      redirect: 'follow'
    });
    const html = await response.text();
    const details = inspect(html);
    for (const marker of target.markers) {
      details.hasSongMarkers[marker] = html.toLocaleLowerCase().includes(marker.toLocaleLowerCase());
    }
    results.push({
      name: target.name,
      requestedUrl: target.url,
      finalUrl: response.url,
      httpStatus: response.status,
      ok: response.ok,
      contentType: response.headers.get('content-type'),
      ...details
    });
  } catch (error) {
    results.push({
      name: target.name,
      requestedUrl: target.url,
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  purpose: 'Inspección técnica de la respuesta HTML pública; no guarda letras ni acordes.',
  results
};
await writeFile('himnoteca-source-audit.json', JSON.stringify(report, null, 2) + '\\n');
console.log(JSON.stringify(report, null, 2));
