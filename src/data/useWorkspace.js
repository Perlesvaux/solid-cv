import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { cvStore, draftStore } from './db.js'
import { blankCv, cvReducer, isBlank, newId, normalizeCv, normalizeSettings } from './cv.js'
import { DEFAULT_SETTINGS } from './schema.js'

// Everything about "the CV being edited" and the library of saved ones.
export function useWorkspace() {
  const [data, dispatch] = useReducer(cvReducer, undefined, blankCv)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [active, setActive] = useState(null) // { id, name, createdAt } of the open saved CV
  // What is currently on disk. Updates are immutable, so identity tells us if something changed.
  const [baseline, setBaseline] = useState(null)
  const [library, setLibrary] = useState([])
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const draftTimer = useRef()

  const dirty = baseline
    ? data !== baseline.data || settings !== baseline.settings
    : !isBlank(data)

  const fail = useCallback((error) => {
    console.error(error)
    setStorageError(true)
  }, [])

  const refresh = useCallback(async () => setLibrary(await cvStore.list()), [])

  const load = useCallback((nextData, nextSettings, record, clean = true) => {
    dispatch({ type: 'replace', data: nextData })
    setSettings(nextSettings)
    setActive(record ? { id: record.id, name: record.name, createdAt: record.createdAt } : null)
    // A restored draft with unsaved edits gets a baseline that matches nothing.
    setBaseline(record ? (clean ? { data: nextData, settings: nextSettings } : {}) : null)
  }, [])

  // Restore the last session.
  useEffect(() => {
    let cancelled = false
    async function restore() {
      try {
        const [draft, list] = await Promise.all([draftStore.load(), cvStore.list()])
        if (cancelled) return
        setLibrary(list)
        if (draft) {
          const record = list.find((r) => r.id === draft.activeId)
          load(normalizeCv(draft.data), normalizeSettings(draft.settings), record, !draft.dirty)
        }
      } catch (error) {
        if (!cancelled) fail(error)
      }
      if (!cancelled) setReady(true)
    }
    restore()
    return () => { cancelled = true }
  }, [load, fail])

  // Auto-save the working copy so a refresh never loses anything.
  useEffect(() => {
    if (!ready) return
    const write = () => {
      clearTimeout(draftTimer.current)
      draftStore.save({ data, settings, activeId: active?.id ?? null, dirty }).catch(fail)
    }
    draftTimer.current = setTimeout(write, 400)
    window.addEventListener('pagehide', write)
    return () => {
      clearTimeout(draftTimer.current)
      window.removeEventListener('pagehide', write)
    }
  }, [ready, data, settings, active, dirty, fail])

  const write = async (record) => {
    try {
      await cvStore.put(record)
      await refresh()
      return true
    } catch (error) {
      fail(error)
      return false
    }
  }

  // Create (when `name` is given) or update the open CV.
  const save = async (name) => {
    const now = Date.now()
    const target = name ? { id: newId(), name, createdAt: now } : active
    if (!target) return false
    const ok = await write({ ...target, data, settings, updatedAt: now })
    if (ok) {
      setActive(target)
      setBaseline({ data, settings })
    }
    return ok
  }

  const openSaved = async (id) => {
    try {
      const record = await cvStore.get(id)
      if (record) load(normalizeCv(record.data), normalizeSettings(record.settings), record)
    } catch (error) {
      fail(error)
    }
  }

  const rename = async (id, name) => {
    const record = library.find((r) => r.id === id)
    if (record && await write({ ...record, name, updatedAt: Date.now() }) && active?.id === id) {
      setActive((current) => ({ ...current, name }))
    }
  }

  const duplicate = (id, name) => {
    const record = library.find((r) => r.id === id)
    const now = Date.now()
    return record && write({ ...record, id: newId(), name, createdAt: now, updatedAt: now })
  }

  const remove = async (id) => {
    try {
      await cvStore.remove(id)
      await refresh()
      // The editor keeps the content; it is simply no longer saved anywhere.
      if (active?.id === id) {
        setActive(null)
        setBaseline(null)
      }
      return true
    } catch (error) {
      fail(error)
      return false
    }
  }

  const startBlank = () => load(blankCv(), { ...settings }, null)
  const importCv = (json) => load(normalizeCv(json), normalizeSettings(json.settings ?? settings), null)

  return {
    data, dispatch, settings, setSettings, active, dirty, library, ready, storageError,
    save, openSaved, rename, duplicate, remove, startBlank, importCv,
  }
}
