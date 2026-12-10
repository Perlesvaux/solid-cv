import PropTypes from 'prop-types'
import Modal from './Modal.jsx'
import UiIcon from './UiIcon.jsx'

// The saved CVs (IndexedDB): open, rename, duplicate, export, delete.
export default function Library({ library, activeId, onClose, onNew, onSaveAs, onImport, onExport, onOpen, onRename, onDuplicate, onDelete, t, lang }) {
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <Modal title={t.myCvs} onClose={onClose} closeLabel={t.close} className="library">
      <p className="hint">{t.libraryHint}</p>
      <div className="library-tools">
        <button type="button" className="btn" onClick={onNew}><UiIcon name="plus" />{t.newCv}</button>
        <button type="button" className="btn" onClick={onSaveAs}><UiIcon name="save" />{t.saveAs}</button>
        <button type="button" className="btn" onClick={onImport}><UiIcon name="upload" />{t.importJson}</button>
      </div>

      {library.length === 0 && <p className="empty">{t.libraryEmpty}</p>}
      <ul className="records">
        {library.map((record) => (
          <li key={record.id} className={record.id === activeId ? 'current' : undefined}>
            <div>
              <h3>{record.name}</h3>
              <p>{date.format(record.updatedAt)}{record.id === activeId && <span className="badge">{t.openNow}</span>}</p>
            </div>
            <div className="record-actions">
              <button type="button" className="btn btn-small btn-primary" onClick={() => onOpen(record)}>{t.open}</button>
              <button type="button" className="btn btn-small" onClick={() => onRename(record)}>{t.rename}</button>
              <button type="button" className="btn btn-small" onClick={() => onDuplicate(record)}>{t.duplicate}</button>
              <button type="button" className="btn btn-small" onClick={() => onExport(record)}>JSON</button>
              <button type="button" className="btn btn-small btn-quiet danger" onClick={() => onDelete(record)}>{t.remove}</button>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  )
}

Library.propTypes = {
  library: PropTypes.array.isRequired,
  activeId: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  onNew: PropTypes.func.isRequired,
  onSaveAs: PropTypes.func.isRequired,
  onImport: PropTypes.func.isRequired,
  onExport: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
  onRename: PropTypes.func.isRequired,
  onDuplicate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  t: PropTypes.object.isRequired,
  lang: PropTypes.string.isRequired,
}
