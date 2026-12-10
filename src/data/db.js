// Minimal promise wrapper around IndexedDB.
// Stores: `cvs` (the named library) and `meta` (the auto-saved working draft).

const NAME = 'solid-resume'
const VERSION = 1

let connection

function open() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, VERSION)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('cvs', { keyPath: 'id' })
      request.result.createObjectStore('meta')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch((error) => {
    connection = undefined
    throw error
  })
  return connection
}

// Resolves once the transaction has committed, not just when the request succeeds.
async function run(store, mode, operation) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode)
    const request = operation(transaction.objectStore(store))
    transaction.oncomplete = () => resolve(request.result)
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

export const cvStore = {
  async list() {
    const all = await run('cvs', 'readonly', (s) => s.getAll())
    return all.sort((a, b) => b.updatedAt - a.updatedAt)
  },
  get: (id) => run('cvs', 'readonly', (s) => s.get(id)),
  put: (record) => run('cvs', 'readwrite', (s) => s.put(record)),
  remove: (id) => run('cvs', 'readwrite', (s) => s.delete(id)),
}

export const draftStore = {
  load: () => run('meta', 'readonly', (s) => s.get('draft')),
  save: (draft) => run('meta', 'readwrite', (s) => s.put(draft, 'draft')),
}
