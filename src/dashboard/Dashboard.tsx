import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createMap, deleteMap, listMaps, renameMap, type StoredMap } from '../lib/storage'

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [maps, setMaps] = useState<StoredMap[]>(() => listMaps())
  const [newName, setNewName] = useState('')

  function refresh() {
    setMaps(listMaps())
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    const map = createMap(name)
    setNewName('')
    navigate(`/map/${map.id}`)
  }

  function handleRename(map: StoredMap) {
    const name = window.prompt('Rename map', map.name)
    if (!name || !name.trim() || name === map.name) return
    renameMap(map.id, name.trim())
    refresh()
  }

  function handleDelete(map: StoredMap) {
    if (!window.confirm(`Delete "${map.name}"? This cannot be undone.`)) return
    deleteMap(map.id)
    refresh()
  }

  return (
    <div className="dashboard">
      <h1>MyMind To-Do</h1>
      <p className="subtitle">Turn your to-do lists into mind maps.</p>

      <form className="create-map-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="New project or client name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit">Create map</button>
      </form>

      {maps.length === 0 ? (
        <p className="empty-state">No maps yet. Create one above to get started.</p>
      ) : (
        <ul className="map-list">
          {maps.map((map) => (
            <li key={map.id} className="map-card">
              <div className="map-card-main" onClick={() => navigate(`/map/${map.id}`)}>
                <h3>{map.name}</h3>
                <div className="meta">Updated {formatDate(map.updatedAt)}</div>
              </div>
              <div className="map-card-actions">
                <button onClick={() => handleRename(map)}>Rename</button>
                <button onClick={() => handleDelete(map)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
