// Prints one picture on a page (the browser's print dialog can also save it as PDF)
export function printImage (dataUrl, title = '') {
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  document.body.appendChild(f)
  const doc = f.contentWindow.document
  doc.open()
  doc.write(`<!doctype html><html><head><title>${title.replace(/[<>&]/g, '')}</title><style>
    @page { margin: 10mm } html, body { margin: 0; height: 100% }
    body { display: flex; align-items: center; justify-content: center }
    img { max-width: 100%; max-height: 100%; object-fit: contain }
  </style></head><body><img src="${dataUrl}"></body></html>`)
  doc.close()
  const img = doc.querySelector('img')
  const go = () => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000) }
  if (img.complete) setTimeout(go, 100); else img.onload = go
}

/** prints a ready HTML body (images inside are awaited first) */
export function printHtml (title, bodyHtml, css = '') {
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  document.body.appendChild(f)
  const doc = f.contentWindow.document
  doc.open()
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/[<>&]/g, '')}</title><style>
    @page { margin: 12mm } body { font-family: Georgia, serif; color: #222; margin: 0 } ${css}
  </style></head><body>${bodyHtml}</body></html>`)
  doc.close()
  const imgs = [...doc.images]
  Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r }))).then(() => {
    setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000) }, 150)
  })
}
