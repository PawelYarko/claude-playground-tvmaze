const ALLOWED_TAGS = new Set(['P', 'B', 'I', 'EM', 'STRONG', 'BR'])

/** Адреса, якщо це коректний http(s)-URL; інакше `null` (data:, javascript:, сміття). */
export function safeHttpUrl(url: string | null): string | null {
  if (!url) return null
  try {
    const { protocol } = new URL(url)
    return protocol === 'http:' || protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

/**
 * Очищає HTML-опис від TVMaze: лишає тільки p, b, i, em, strong, br без атрибутів.
 * Інші теги розгортаються (текст лишається), script і style видаляються повністю.
 * Опис без тексту (наприклад, `<p></p>`) стає порожнім рядком.
 */
export function sanitizeSummary(html: string | null): string {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  cleanChildren(doc.body)
  if (!doc.body.textContent?.trim()) return ''
  return doc.body.innerHTML.trim()
}

function cleanChildren(parent: Element) {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === Node.COMMENT_NODE) {
      node.remove()
      continue
    }
    if (!(node instanceof Element)) continue

    if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') {
      node.remove()
      continue
    }

    cleanChildren(node)

    if (ALLOWED_TAGS.has(node.tagName)) {
      for (const attr of Array.from(node.attributes)) node.removeAttribute(attr.name)
    } else {
      node.replaceWith(...Array.from(node.childNodes))
    }
  }
}
