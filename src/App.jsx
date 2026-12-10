import { useCallback, useEffect, useRef, useState } from 'react'
import DesignPanel from './components/DesignPanel.jsx'
import Editor from './components/Editor.jsx'
import IconButton from './components/IconButton.jsx'
import Library from './components/Library.jsx'
import Modal from './components/Modal.jsx'
import Preview from './components/Preview.jsx'
import Prompt from './components/Prompt.jsx'
import UiIcon from './components/UiIcon.jsx'
import { useCvDocument } from './cv/useCvDocument.jsx'
import { normalizeCv, normalizeSettings, looksLikeCv, toExport } from './data/cv.js'
import { cvFileName, downloadJSON, readJSON } from './data/files.js'
import { SECTION_IDS } from './data/schema.js'
import { useWorkspace } from './data/useWorkspace.js'
import { UI } from './i18n/ui.js'

const TABS = [['edit', 'tabEdit'], ['design', 'tabDesign'], ['preview', 'tabPreview']]

function useUiLanguage() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('ui-lang') === 'en' ? 'en' : 'es'
    } catch {
      return 'es'
    }
  })
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('ui-lang', lang)
    } catch { /* private mode */ }
  }, [lang])
  return [lang, setLang]
}

export default function App() {
  const [lang, setLang] = useUiLanguage()
  const t = UI[lang]
  const cv = useWorkspace()
  const { sheets, size, portals } = useCvDocument(cv.data, cv.settings)
  const [tab, setTab] = useState('edit')
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [prompt, setPrompt] = useState(null)
  const [toast, setToast] = useState(null)
  const fileInput = useRef(null)

  const notify = useCallback((message, undo) => setToast({ message, undo, id: Date.now() }), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  // The browser proposes the document title as the PDF file name.
  const fileName = cvFileName(cv.data.name, cv.active?.name ?? 'Solid Resume')
  useEffect(() => {
    let title
    const before = () => { title = document.title; document.title = fileName }
    const after = () => { document.title = title ?? document.title }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [fileName])

  // Ask before throwing away unsaved work.
  const guard = (action) => {
    if (!cv.dirty) return action()
    setPrompt({ title: t.discardTitle, body: t.discardBody, confirmLabel: t.discard, danger: true, onConfirm: action })
  }

  const askName = (title, input, onConfirm) => setPrompt({ title, input, confirmLabel: t.save, onConfirm })

  const saveAs = () => askName(t.nameTitle, cv.active ? `${cv.active.name} (${t.copyOf})` : '', async (name) => {
    if (await cv.save(name)) notify(t.toastSaved)
  })

  const save = async () => {
    if (!cv.active) return saveAs()
    if (await cv.save()) notify(t.toastSaved)
  }

  // Ctrl/Cmd + S
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => {
    const shortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  const importFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      const json = await readJSON(file)
      if (!looksLikeCv(json)) throw new Error('Not a CV')
      guard(() => {
        cv.importCv(json)
        setLibraryOpen(false)
        notify(t.toastImported)
      })
    } catch {
      setLibraryOpen(false) // otherwise the dialog would cover the message
      notify(t.badJson)
    }
  }
  const pickFile = () => fileInput.current.click()

  const exportCurrent = () => downloadJSON(toExport(cv.data, cv.settings), fileName)
  const exportRecord = (record) => {
    const data = normalizeCv(record.data)
    downloadJSON(toExport(data, normalizeSettings(record.settings)), cvFileName(data.name, record.name))
  }

  const goTo = (id) => document.getElementById(`section-${id}`).scrollIntoView({ behavior: 'smooth', block: 'start' })

  const status = cv.dirty ? (cv.active ? t.unsaved : t.notSaved) : (cv.active ? t.saved : '')
  const pageCount = `${sheets.length} ${sheets.length === 1 ? t.page : t.pages}`

  if (!cv.ready) return <p className="loading">{t.loading}</p>

  return (
    <div className="app" data-tab={tab}>
      <header className="topbar">
        <div className="brand">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="var(--accent)" />
            <path d="M9 6h10l5 5v15H9z" fill="#fff" />
            <path d="M13 15h7M13 19h7M13 23h4" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <div>
            <h1>Solid Résumé</h1>
            <p>{t.tagline}</p>
          </div>
        </div>

        <button type="button" className="current-cv" onClick={() => setLibraryOpen(true)}>
          <strong>{cv.active?.name ?? t.untitled}</strong>
          <span className={cv.dirty ? 'pending' : 'ok'} role="status">{status}</span>
        </button>

        <div className="top-actions">
          <button type="button" className="btn btn-quiet lang" onClick={() => setLang(lang === 'es' ? 'en' : 'es')} aria-label={t.switchUiLabel}>
            <span className="long">{t.switchUi}</span><span className="short">{lang === 'es' ? 'EN' : 'ES'}</span>
          </button>
          <button type="button" className="btn" onClick={() => setLibraryOpen(true)} aria-label={t.myCvs}><UiIcon name="folder" /><span className="long">{t.myCvs}</span></button>
          <button type="button" className="btn" onClick={save} aria-label={t.save}><UiIcon name="save" /><span className="long">{t.save}</span></button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()} title={t.printHint}><UiIcon name="download" />{t.savePdf}</button>
        </div>
      </header>

      {cv.storageError && <p className="banner" role="alert">{t.dbError}</p>}

      <div className="workspace">
        <nav className="rail" aria-label={t.tabEdit}>
          {SECTION_IDS.map((id) => (
            <button type="button" key={id} onClick={() => goTo(id)}>
              {t.sections[id]}
              {cv.data[id]?.length > 0 && <span>{cv.data[id].length}</span>}
            </button>
          ))}
        </nav>

        <main className="editor">
          <div className="json-tools">
            <button type="button" className="btn btn-small" onClick={pickFile}><UiIcon name="upload" />{t.importJson}</button>
            <button type="button" className="btn btn-small" onClick={exportCurrent}><UiIcon name="download" />{t.exportJson}</button>
          </div>
          <Editor key={cv.active?.id ?? 'draft'} data={cv.data} dispatch={cv.dispatch} notify={notify} t={t} lang={lang} />
        </main>

        <aside className="side">
          <DesignPanel settings={cv.settings} setSettings={cv.setSettings} t={t} />
          <div className="desk">
            <div className="desk-head">
              <span>{t.tabPreview}, {pageCount}</span>
              <IconButton icon="expand" label={t.enlarge} onClick={() => setZoom(true)} />
            </div>
            <div className="desk-scroll" onClick={() => setZoom(true)}>
              <Preview sheets={sheets} size={size} maxScale={0.55} />
            </div>
            <p className="desk-hint">{t.printHint}</p>
          </div>
        </aside>
      </div>

      <nav className="tabbar">
        {TABS.map(([id, label]) => (
          <button type="button" key={id} aria-pressed={tab === id} onClick={() => { setTab(id); window.scrollTo(0, 0) }}>{t[label]}</button>
        ))}
      </nav>

      <input ref={fileInput} type="file" accept="application/json,.json" className="visually-hidden" tabIndex={-1} aria-label={t.importJson} onChange={importFile} />

      {libraryOpen && (
        <Library
          library={cv.library}
          activeId={cv.active?.id}
          t={t}
          lang={lang}
          onClose={() => setLibraryOpen(false)}
          onNew={() => guard(() => { cv.startBlank(); setToast(null); setLibraryOpen(false) })}
          onSaveAs={saveAs}
          onImport={pickFile}
          onExport={exportRecord}
          onOpen={(record) => {
            if (record.id === cv.active?.id && !cv.dirty) return setLibraryOpen(false)
            guard(async () => { setToast(null); await cv.openSaved(record.id); setLibraryOpen(false) })
          }}
          onRename={(record) => askName(t.renameTitle, record.name, (name) => cv.rename(record.id, name))}
          onDuplicate={(record) => cv.duplicate(record.id, `${record.name} (${t.copyOf})`)}
          onDelete={(record) => setPrompt({
            title: t.deleteTitle,
            body: t.deleteBody.replace('{name}', record.name),
            confirmLabel: t.remove,
            danger: true,
            onConfirm: async () => { if (await cv.remove(record.id)) notify(t.toastDeleted) },
          })}
        />
      )}

      {zoom && (
        <Modal title={`${t.tabPreview}, ${pageCount}`} onClose={() => setZoom(false)} closeLabel={t.close} className="zoom">
          <Preview sheets={sheets} size={size} maxScale={1.15} />
        </Modal>
      )}

      {prompt && <Prompt {...prompt} t={t} onClose={() => setPrompt(null)} />}

      {toast && (
        <div className="toast" role="status" key={toast.id}>
          {toast.message}
          {toast.undo && <button type="button" onClick={() => { toast.undo(); setToast(null) }}>{t.undo}</button>}
        </div>
      )}

      {portals}
    </div>
  )
}
