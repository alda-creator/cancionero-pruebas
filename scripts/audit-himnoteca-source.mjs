import { writeFile } from 'node:fs/promises';

// Auditoría de estructura y recursos de las páginas autorizadas.
// No guarda el texto de las letras ni descarga bibliotecas completas.
const targets = [
  {
    name: 'Corazones siempre alegres',
    url: 'https://www.himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres'
  },
  {
    name: 'Venimos ante Ti Señor',
    url: 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025/alabanza/13-venimos-ante-ti-senor'
  }
];

const MAX_ASSETS_PER_KIND = 20;
const MAX_ASSET_BYTES = 2_000_000;
const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);

function decode(value) {
  return value.replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>');
}

function parseAttributes(source) {
  const attrs = {};
  for (const match of source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attrs[match[1].toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attrs;
}

function parseTree(html) {
  const root = { tag: '#root', attrs: {}, children: [], parent: null };
  const stack = [root];
  for (const tokenMatch of html.matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/g)) {
    const token = tokenMatch[0];
    if (token.startsWith('<!--') || token.startsWith('<!')) continue;
    if (token.startsWith('</')) {
      const tag = token.match(/^<\/\s*([\w:-]+)/)?.[1]?.toLowerCase();
      if (!tag) continue;
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) { stack.length = i; break; }
      }
      continue;
    }
    if (token.startsWith('<')) {
      const match = token.match(/^<([\w:-]+)([\s\S]*?)\/?\s*>$/);
      if (!match) continue;
      const tag = match[1].toLowerCase();
      const node = { tag, attrs: parseAttributes(match[2]), children: [], parent: stack.at(-1) };
      stack.at(-1).children.push(node);
      if (!VOID.has(tag) && !/\/\s*>$/.test(token)) stack.push(node);
      continue;
    }
    stack.at(-1).children.push({ tag: '#text', text: decode(token), parent: stack.at(-1) });
  }
  return root;
}

function descendants(node, predicate, out = []) {
  for (const child of node.children ?? []) {
    if (child.tag !== '#text' && predicate(child)) out.push(child);
    descendants(child, predicate, out);
  }
  return out;
}
function textContent(node) {
  return node.tag === '#text' ? node.text : (node.children ?? []).map(textContent).join('');
}
function classes(node) { return (node.attrs?.class ?? '').split(/\s+/).filter(Boolean); }
function briefAttrs(attrs = {}) {
  const keep = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class' || key === 'style' || key.startsWith('data-') || key === 'id' || key === 'aria-label') {
      keep[key] = value.length > 220 ? value.slice(0, 220) + '…' : value;
    }
  }
  return keep;
}

function inspectLineSequence(line) {
  // Candidato experimental: cuenta solo caracteres de letra anteriores a cada
  // botón de acorde según el orden real de nodos del DOM. No presupone que sea
  // la posición musical definitiva; se compara con data-i y las variables CSS.
  let lyric = '';
  const chords = [];
  function visit(node) {
    if (node.tag === '#text') {
      lyric += node.text || '';
      return;
    }
    if (node.tag !== '#root' && classes(node).includes('letraHimno__acorde')) {
      chords.push({
        tag: node.tag,
        symbol: textContent(node).replace(/\s+/g, ' ').trim(),
        attrs: briefAttrs(node.attrs),
        domOrderOffset: Array.from(lyric).length
      });
      return;
    }
    if (node.tag === 'br') {
      lyric += '\\n';
      return;
    }
    for (const child of node.children ?? []) visit(child);
  }
  visit(line);
  return { lyricCharacterCount: Array.from(lyric).length, chords };
}

function inspectStructure(html) {
  const tree = parseTree(html);
  const lineNodes = descendants(tree, n => classes(n).includes('letraHimno__linea'));
  const chordNodes = descendants(tree, n => classes(n).includes('letraHimno__acorde'));
  const sectionNodes = descendants(tree, n => classes(n).some(c => /letraHimno__seccion/.test(c)));
  const headings = descendants(tree, n => /^h[1-6]$/.test(n.tag))
    .map(n => textContent(n).replace(/\s+/g, ' ').trim()).filter(Boolean);

  const lines = lineNodes.map((line, index) => {
    const sequence = inspectLineSequence(line);
    const chords = sequence.chords;
    let section = null;
    for (let parent = line.parent; parent; parent = parent.parent) {
      const sectionClass = classes(parent).find(c => /letraHimno__seccion/.test(c));
      if (sectionClass) { section = sectionClass; break; }
    }
    const childStructure = descendants(line, () => true).slice(0, 24).map(n => ({
      tag: n.tag, classes: classes(n), attrs: briefAttrs(n.attrs)
    }));
    return {
      index: index + 1, section, tag: line.tag, attrs: briefAttrs(line.attrs),
      lyricCharacterCount: sequence.lyricCharacterCount,
      chordCount: chords.length, chords, childStructure
    };
  });

  return {
    headings,
    sectionContainers: sectionNodes.map(n => ({
      tag: n.tag, classes: classes(n), attrs: briefAttrs(n.attrs),
      headingText: descendants(n, h => /^h[1-6]$/.test(h.tag)).map(textContent).join(' ').trim()
    })),
    lineCount: lineNodes.length, chordCount: chordNodes.length, lines
  };
}

function collectAssets(html) {
  const scripts = [];
  const styles = [];
  const inlineScripts = [];
  const inlineStyles = [];

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attrs = parseAttributes(match[1]);
    if (attrs.src) scripts.push(attrs.src);
    else if (!attrs.type || /javascript|ecmascript/i.test(attrs.type)) {
      const source = match[2] || '';
      inlineScripts.push({ type: attrs.type || 'text/javascript', bytes: Buffer.byteLength(source), source });
    }
  }
  for (const match of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = parseAttributes(match[1]);
    if (attrs.href && /stylesheet/i.test(attrs.rel || '')) styles.push(attrs.href);
  }
  for (const match of html.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi)) {
    inlineStyles.push({ attrs: parseAttributes(match[1]), source: match[2] || '' });
  }
  return { scripts: [...new Set(scripts)], styles: [...new Set(styles)], inlineScripts, inlineStyles };
}

function findSnippets(source, needles, limit = 5, radius = 260) {
  const matches = {};
  for (const needle of needles) {
    const snippets = [];
    let from = 0;
    while (snippets.length < limit) {
      const at = source.indexOf(needle, from);
      if (at < 0) break;
      snippets.push(source.slice(Math.max(0, at - radius), Math.min(source.length, at + needle.length + radius)));
      from = at + needle.length;
    }
    if (snippets.length) matches[needle] = snippets;
  }
  return matches;
}

async function inspectAsset(path, kind, pageUrl) {
  try {
    const url = new URL(path, pageUrl);
    if (!['https:', 'http:'].includes(url.protocol)) return { path, kind, error: 'Protocolo no permitido' };
    const response = await fetch(url, {
      headers: { 'user-agent': 'Cancionero-Himnoteca-Source-Audit/2.0' },
      signal: AbortSignal.timeout(15000),
      redirect: 'follow'
    });
    if (!response.ok) return { path, kind, status: response.status };
    const declaredSize = Number(response.headers.get('content-length') || 0);
    if (declaredSize > MAX_ASSET_BYTES) return { path, kind, status: response.status, skipped: 'asset-too-large', declaredBytes: declaredSize };
    const source = await response.text();
    const bytes = Buffer.byteLength(source, 'utf8');
    if (bytes > MAX_ASSET_BYTES) return { path, kind, status: response.status, skipped: 'asset-too-large', bytes };
    const needles = kind === 'script'
      ? ['--zi', '--zd', 'letraHimno__acorde', 'data-i', 'letraHimno__palabra', 'getBoundingClientRect', 'offsetWidth', 'offsetLeft']
      : ['.letraHimno__acorde', '--zi', '--zd', '.letraHimno__palabra', 'letter-spacing', 'word-spacing'];
    return {
      path, finalUrl: response.url, kind, status: response.status, bytes,
      contentType: response.headers.get('content-type'),
      matches: findSnippets(source, needles)
    };
  } catch (error) {
    return { path, kind, error: error instanceof Error ? error.message : String(error) };
  }
}

function inspectInlineAssets(assets) {
  const scriptNeedles = ['--zi', '--zd', 'letraHimno__acorde', 'data-i', 'getBoundingClientRect', 'offsetWidth', 'offsetLeft'];
  const styleNeedles = ['.letraHimno__acorde', '--zi', '--zd', '.letraHimno__palabra', 'letter-spacing', 'word-spacing'];
  return {
    scripts: assets.inlineScripts.map((item, index) => ({
      index, type: item.type, bytes: item.bytes, matches: findSnippets(item.source, scriptNeedles)
    })),
    styles: assets.inlineStyles.map((item, index) => ({
      index, attrs: item.attrs, bytes: Buffer.byteLength(item.source), matches: findSnippets(item.source, styleNeedles)
    }))
  };
}

async function inspectAssets(html, pageUrl) {
  const assets = collectAssets(html);
  const selectedScripts = assets.scripts.slice(0, MAX_ASSETS_PER_KIND);
  const selectedStyles = assets.styles.slice(0, MAX_ASSETS_PER_KIND);
  const external = await Promise.all([
    ...selectedScripts.map(path => inspectAsset(path, 'script', pageUrl)),
    ...selectedStyles.map(path => inspectAsset(path, 'style', pageUrl))
  ]);
  return {
    inventory: {
      externalScriptCount: assets.scripts.length,
      externalStyleCount: assets.styles.length,
      inlineScriptCount: assets.inlineScripts.length,
      inlineStyleCount: assets.inlineStyles.length,
      externalScripts: assets.scripts,
      externalStyles: assets.styles,
      truncated: assets.scripts.length > MAX_ASSETS_PER_KIND || assets.styles.length > MAX_ASSETS_PER_KIND
    },
    inline: inspectInlineAssets(assets),
    external
  };
}

const results = [];
for (const target of targets) {
  try {
    const response = await fetch(target.url, {
      headers: {
        'user-agent': 'Cancionero-Himnoteca-Source-Audit/2.0 (authorized integration evaluation)',
        'accept': 'text/html,application/xhtml+xml'
      },
      signal: AbortSignal.timeout(20000),
      redirect: 'follow'
    });
    const html = await response.text();
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      ?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || null;
    results.push({
      name: target.name, requestedUrl: target.url, finalUrl: response.url,
      httpStatus: response.status, ok: response.ok,
      contentType: response.headers.get('content-type'), title,
      htmlBytes: Buffer.byteLength(html, 'utf8'),
      structure: inspectStructure(html),
      assets: await inspectAssets(html, response.url)
    });
  } catch (error) {
    results.push({
      name: target.name, requestedUrl: target.url,
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  purpose: 'Auditoría de estructura y recursos CSS/JS. Registra offsets candidatos por orden DOM sin conservar letras.',
  results
};
await writeFile('himnoteca-structure-audit.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
