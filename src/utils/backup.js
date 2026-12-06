// A backup of everything the book keeps on this device (progress, profile, sketches,
// settings) in one JSON file, to move to another phone or computer.
const PREFIX = 'vanda-wild:'
const MAX_FILE = 25 * 1024 * 1024

export function makeBackup () {
  const data = {}
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i)
    if (k && k.startsWith(PREFIX)) data[k] = window.localStorage.getItem(k)
  }
  return { app: 'vanda-wild', version: 1, date: new Date().toISOString(), data }
}

export function downloadBackup () {
  const blob = new Blob([JSON.stringify(makeBackup())], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  const d = new Date()
  a.download = `vanda-wild-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000)
}

/** reads and checks a backup file; resolves to the parsed backup or rejects with a reason */
export function readBackup (file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('none'))
    if (file.size > MAX_FILE) return reject(new Error('too-big'))
    const r = new FileReader()
    r.onerror = () => reject(new Error('unreadable'))
    r.onload = () => {
      try {
        const b = JSON.parse(r.result)
        if (b?.app !== 'vanda-wild' || typeof b.data !== 'object' || !b.data) throw new Error('not-ours')
        for (const [k, v] of Object.entries(b.data)) {
          if (!k.startsWith(PREFIX) || typeof v !== 'string') throw new Error('not-ours')
          JSON.parse(v) // every value must be JSON
        }
        resolve(b)
      } catch (e) { reject(new Error('not-ours')) }
    }
    r.readAsText(file)
  })
}

/** replaces the book's data with the backup, then reloads */
export function restoreBackup (b) {
  const old = []
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i)
    if (k && k.startsWith(PREFIX)) old.push(k)
  }
  old.forEach(k => window.localStorage.removeItem(k))
  for (const [k, v] of Object.entries(b.data)) window.localStorage.setItem(k, v)
  window.location.reload()
}
