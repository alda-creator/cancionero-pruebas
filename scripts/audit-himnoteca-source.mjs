import { writeFile } from 'node:fs/promises';

// Segunda fase: conservar geometría relativa de acordes sin registrar las letras completas.\nconst targets = [
  {
    name: 'Corazones siempre alegres',
    url: 'https://www.himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres'
  },
  {
    name: 'Venimos ante Ti Señor',
    url: 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025/alabanza/13-venimos-ante-ti-senor'
  }
];

const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);

function decode(value) {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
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
  const tokens = html.matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/g);
  for (const tokenMatch of tokens) {
    const token = tokenMatch[0];
    if (token.startsWith('<!--') || token.startsWith('<!')) continue;
    if (token.startsWith('</')) {
      const tag = token.match(/^<\/\s*([\w:-]+)/)?.[1]?.toLowerCase();
      if (!tag) continue;
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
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
  if (node.tag === '#text') return node.text;
  return (node.children ?? []).map(textContent).join('');
}

function classes(node) {
  return (node.attrs?.class ?? '').split(/\s+/).filter(Boolean);
}

function briefAttrs(attrs = {}) {
  const keep = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class' || key === 'style' || key.startsWith('data-') || key === 'id' || key === 'aria-label') {
      keep[key] = value.length > 220 ? value.slice(0, 220) + '…' : value;
    }
  }
  return keep;
}

function inspectStructure(html) {
  const tree = parseTree(html);
  const lineNodes = descendants(tree, n => classes(n).includes('letraHimno__linea'));
  const chordNodes = descendants(tree, n => classes(n).includes('letraHimno__acorde'));
  const sectionNodes = descendants(tree, n => classes(n).some(c => /letraHimno__seccion/.test(c)));
  const headings = descendants(tree, n => /^h[1-6]$/.test(n.tag))
    .map(n => textContent(n).replace(/\s+/g, ' ').trim()).filter(Boolean);

  const lines = lineNodes.map((line, index) => {
    const chords = descendants(line, n => classes(n).includes('letraHimno__acorde')).map(chord => ({
      tag: chord.tag,
      text: textContent(chord).replace(/\s+/g, ' ').trim(),
      attrs: briefAttrs(chord.attrs)
    }));
    let section = null;
    for (let parent = line.parent; parent; parent = parent.parent) {
      const sectionClass = classes(parent).find(c => /letraHimno__seccion/.test(c));
      if (sectionClass) {
        section = sectionClass;
        break;
      }
    }
    const childTags = descendants(line, () => true).slice(0, 18).map(n => ({
      tag: n.tag,
      classes: classes(n),
      attrs: briefAttrs(n.attrs)
    }));
    return {
      index: index + 1,
      section,
      tag: line.tag,
      attrs: briefAttrs(line.attrs),
      lyricCharacterCount: textContent(line).length,
      chordCount: chords.length,
      chords,
      childStructure: childTags
    };
  });

  return {
    headings,
    sectionContainers: sectionNodes.map(n => ({
      tag: n.tag,
      classes: classes(n),
      attrs: briefAttrs(n.attrs),
      headingText: descendants(n, h => /^h[1-6]$/.test(h.tag)).map(textContent).join(' ').trim()
    })),
    lineCount: lineNodes.length,
    chordCount: chordNodes.length,
    lines
  };
}


async function inspectAssets(html, pageUrl) {
  const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m => m[1]);
  const styles = [...html.matchAll(/<link[^>]+href=["']([^"']+\.css(?:\?[^"']*)?)["']/gi)].map(m => m[1]);
  const inspectAsset = async (path, kind) => {
    try {
      const url = new URL(path, pageUrl).href;
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) return { path, kind, status: response.status };
      const source = await response.text();
      const needles = kind === 'script'
        ? ['--zi', '--zd', 'letraHimno__acorde', 'data-i']
        : ['.letraHimno__acorde', '--zi', '--zd', '.letraHimno__palabra'];
      const matches = {};
      for (const needle of needles) {
        const snippets = [];
        let from = 0;
        while (snippets.length < 4) {
          const at = source.indexOf(needle, from);
          if (at < 0) break;
          snippets.push(source.slice(Math.max(0, at - 180), Math.min(source.length, at + needle.length + 260)));
          from = at + needle.length;
        }
        if (snippets.length) matches[needle] = snippets;
      }
      return { path, kind, status: response.status, bytes: Buffer.byteLength(source, 'utf8'), matches };
    } catch (error) {
      return { path, kind, error: error instanceof Error ? error.message : String(error) };
    }
  };
  const selectedScripts = scripts.filter(s => /main|scripts/i.test(s)).slice(0, 3);
  const selectedStyles = styles.slice(0, 3);
  return await Promise.all([
    ...selectedScripts.map(path => inspectAsset(path, 'script')),
    ...selectedStyles.map(path => inspectAsset(path, 'style'))
  ]);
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
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      ?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || null;
    results.push({
      name: target.name,
      requestedUrl: target.url,
      finalUrl: response.url,
      httpStatus: response.status,
      ok: response.ok,
      contentType: response.headers.get('content-type'),
      title,
      htmlBytes: Buffer.byteLength(html, 'utf8'),
      structure: inspectStructure(html),
      assets: await inspectAssets(html, response.url)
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
  purpose: 'Inspección estructural de líneas, secciones, atributos y acordes. No conserva el texto de las letras.',
  results
};
await writeFile('himnoteca-structure-audit.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
