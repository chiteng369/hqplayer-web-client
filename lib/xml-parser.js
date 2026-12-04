'use strict';

/**
 * Decode standard XML character entities.
 */
function decodeXmlEntities(str) {
  if (!str || !str.includes('&')) return str || '';
  return str
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

/**
 * Parse XML attributes from an attribute string into a plain object.
 */
function parseAttributes(attrStr) {
  const attrs = {};
  if (!attrStr) return attrs;
  const re = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(attrStr)) !== null) {
    attrs[m[1]] = decodeXmlEntities(m[2] !== undefined ? m[2] : m[3]);
  }
  return attrs;
}

/**
 * Parse a single HQPlayer XML document (1 root tag + optional flat child tags).
 * Returns { tag, attrs, children: [{ tag, attrs }] } or null.
 */
function parseXmlDocument(doc) {
  if (!doc) return null;
  const cleaned = doc.replace(/^\s*<\?xml[\s\S]*?\?>\s*/i, '').trim();
  if (!cleaned.startsWith('<')) return null;

  // Self-closing root tag: <Tag attr="val"/>
  const selfMatch = cleaned.match(/^<([A-Za-z_][\w:.-]*)((?:\s+[\s\S]*?)?)\s*\/>$/);
  if (selfMatch) {
    return {
      tag: selfMatch[1],
      attrs: parseAttributes(selfMatch[2]),
      children: [],
    };
  }

  // Paired root tag: <Tag attr="val">...children...</Tag>
  const openMatch = cleaned.match(/^<([A-Za-z_][\w:.-]*)((?:\s+[^>]*)?)>([\s\S]*)<\/\1>\s*$/);
  if (!openMatch) return null;

  const tag = openMatch[1];
  const attrs = parseAttributes(openMatch[2]);
  const inner = openMatch[3];
  const children = [];

  const childRe = /<([A-Za-z_][\w:.-]*)((?:\s+[^>]*?)?)\s*(?:\/>|>([\s\S]*?)<\/\1>)/g;
  let cm;
  while ((cm = childRe.exec(inner)) !== null) {
    children.push({
      tag: cm[1],
      attrs: parseAttributes(cm[2]),
      text: cm[3] ? decodeXmlEntities(cm[3].trim()) : '',
    });
  }

  return { tag, attrs, children };
}

/**
 * Streaming XML document framer for HQPlayer TCP port 4321.
 * HQPlayer sends concatenated XML documents, each starting with <?xml ...?>
 * and containing one root element (<Tag .../> or <Tag ...>...</Tag>).
 */
class XmlStreamFramer {
  constructor() {
    this.buffer = '';
  }

  push(chunk) {
    this.buffer += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    const docs = [];

    while (true) {
      // Trim leading whitespace or garbage before '<'
      const startIdx = this.buffer.indexOf('<');
      if (startIdx === -1) {
        this.buffer = '';
        break;
      }
      if (startIdx > 0) {
        this.buffer = this.buffer.slice(startIdx);
      }

      // Skip optional <?xml ...?> declaration
      let pos = 0;
      if (this.buffer.startsWith('<?')) {
        const declEnd = this.buffer.indexOf('?>');
        if (declEnd === -1) break; // wait for more data
        pos = declEnd + 2;
        while (pos < this.buffer.length && /\s/.test(this.buffer[pos])) pos++;
      }

      if (pos >= this.buffer.length) break;
      if (this.buffer[pos] !== '<') {
        // Malformed fragment, advance past declaration
        this.buffer = this.buffer.slice(pos);
        continue;
      }

      // Find end of opening tag, respecting quoted attribute values
      const tagEnd = findTagClose(this.buffer, pos);
      if (tagEnd === -1) break; // incomplete opening tag

      const openTagStr = this.buffer.slice(pos, tagEnd + 1);
      const nameMatch = openTagStr.match(/^<([A-Za-z_][\w:.-]*)/);
      if (!nameMatch) {
        this.buffer = this.buffer.slice(tagEnd + 1);
        continue;
      }
      const rootTag = nameMatch[1];

      if (openTagStr.endsWith('/>')) {
        const rawDoc = this.buffer.slice(0, tagEnd + 1);
        this.buffer = this.buffer.slice(tagEnd + 1);
        const parsed = parseXmlDocument(rawDoc);
        if (parsed) docs.push(parsed);
        continue;
      }

      // Paired tag: look for matching </rootTag>
      const closeMarker = `</${rootTag}>`;
      const closeIdx = this.buffer.indexOf(closeMarker, tagEnd + 1);
      if (closeIdx === -1) break; // wait for closing tag

      const endPos = closeIdx + closeMarker.length;
      const rawDoc = this.buffer.slice(0, endPos);
      this.buffer = this.buffer.slice(endPos);
      const parsed = parseXmlDocument(rawDoc);
      if (parsed) docs.push(parsed);
    }

    // Prevent runaway memory if corrupt stream arrives (HQPlayer Desktop PlaylistGet with embedded covers can exceed several MB)
    if (this.buffer.length > 32 * 1024 * 1024) {
      this.buffer = '';
    }

    return docs;
  }

  reset() {
    this.buffer = '';
  }
}

function findTagClose(str, start) {
  let quote = null;
  for (let i = start + 1; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

/**
 * Parse HQPlayer Web UI main page HTML select dropdowns for DSP options.
 */
function parseWebDspOptions(html) {
  const fields = ['mode', 'filter1x', 'filterNx', 'shaper', 'samplerate'];
  const result = {};

  for (const name of fields) {
    const selectRe = new RegExp(`<select[^>]*name=["']${name}["'][^>]*>([\\s\\S]*?)<\\/select>`, 'i');
    const sm = html.match(selectRe);
    if (!sm) {
      result[name] = { selected: null, options: [] };
      continue;
    }
    const body = sm[1];
    const optRe = /<option([^>]*)>([\s\S]*?)<\/option>/gi;
    const options = [];
    let selected = null;
    let om;
    while ((om = optRe.exec(body)) !== null) {
      const attrsStr = om[1];
      const label = decodeXmlEntities(om[2].trim());
      const valMatch = attrsStr.match(/value=["']([^"']*)["']/i);
      const value = valMatch ? valMatch[1] : label;
      const isSelected = /\bselected\b/i.test(attrsStr);
      if (isSelected) selected = value;
      options.push({ value, label, selected: isSelected });
    }
    result[name] = { selected, options };
  }
  return result;
}

module.exports = {
  decodeXmlEntities,
  parseAttributes,
  parseXmlDocument,
  XmlStreamFramer,
  parseWebDspOptions,
};
