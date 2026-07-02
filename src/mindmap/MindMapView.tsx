import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import MindElixir, { type MindElixirInstance, type NodeObj } from 'mind-elixir'
import 'mind-elixir/style.css'
import { getMap, updateMapData } from '../lib/storage'

interface TodoMeta {
  isTodo?: boolean
  done?: boolean
}

const TODO_OPEN_ICON = '☐'
const TODO_DONE_ICON = '☑'
const DONE_COLOR = '#9a9488'

// mind-elixir's reshapeNode merges the style object key-by-key onto the live
// node's existing style, and assigning a style property to `undefined` (or
// omitting the key) doesn't clear a previously-set inline style — only an
// explicit '' does. So color/textDecoration are always set to either the
// done value or '' below, never left out or set to undefined.
function applyTodoVisuals(node: NodeObj): void {
  const meta = (node.metadata ?? {}) as TodoMeta
  const otherIcons = (node.icons ?? []).filter((icon) => icon !== TODO_OPEN_ICON && icon !== TODO_DONE_ICON)
  node.icons = meta.isTodo ? [meta.done ? TODO_DONE_ICON : TODO_OPEN_ICON, ...otherIcons] : otherIcons
  const done = Boolean(meta.isTodo && meta.done)
  node.style = {
    ...node.style,
    color: done ? DONE_COLOR : '',
    textDecoration: done ? 'line-through' : '',
  }
}

export default function MindMapView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const mindRef = useRef<MindElixirInstance | null>(null)
  const [selectedNode, setSelectedNode] = useState<NodeObj | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle')
  const [notFound, setNotFound] = useState(false)

  // Uses reshapeNode (an in-place patch of the single node) rather than
  // getData()/refresh() — a full refresh rebuilds the whole DOM tree and drops
  // the current node selection, which broke repeated keyboard toggles.
  function mutateNode(nodeId: string, mutate: (node: NodeObj) => void) {
    const mind = mindRef.current
    if (!mind) return
    const tpc = mind.findEle(nodeId)
    if (!tpc) return
    const patch: NodeObj = { ...tpc.nodeObj }
    mutate(patch)
    applyTodoVisuals(patch)
    mind.reshapeNode(tpc, { metadata: patch.metadata, icons: patch.icons, style: patch.style })
    setSelectedNode((current) => (current && current.id === nodeId ? { ...tpc.nodeObj } : current))
  }

  // Toggles a node between plain -> done to-do -> undone to-do on every call,
  // so the first press both flags it as a to-do and checks it off in one step.
  function toggleComplete(nodeId: string) {
    mutateNode(nodeId, (node) => {
      const meta = (node.metadata ?? {}) as TodoMeta
      node.metadata = { isTodo: true, done: !(meta.done ?? false) }
    })
  }

  function removeTodo(nodeId: string) {
    mutateNode(nodeId, (node) => {
      node.metadata = { isTodo: false, done: false }
    })
  }

  useEffect(() => {
    if (!id) return
    const stored = getMap(id)
    if (!stored || !containerRef.current) {
      setNotFound(true)
      return
    }

    const mind = new MindElixir({
      el: containerRef.current,
      direction: MindElixir.SIDE,
      toolBar: true,
      contextMenu: true,
      keypress: {
        x: () => {
          const node = mind.currentNode?.nodeObj
          if (node) toggleComplete(node.id)
        },
      },
    })
    mindRef.current = mind
    mind.init(stored.data)

    const save = () => {
      updateMapData(id, mind.getData())
      setSaveStatus('saved')
    }

    mind.bus.addListener('operation', save)
    mind.bus.addListener('selectNodes', (nodes) => setSelectedNode(nodes[0] ?? null))
    mind.bus.addListener('unselectNodes', () => setSelectedNode(null))

    return () => {
      mind.destroy()
      mindRef.current = null
    }
  }, [id])

  if (notFound) {
    navigate('/')
    return null
  }

  const selectedMeta = (selectedNode?.metadata ?? {}) as TodoMeta

  return (
    <div className="mindmap-page">
      <div className="mindmap-topbar">
        <Link className="back-link" to="/">
          ← Dashboard
        </Link>
        <span className="save-status">{saveStatus === 'saved' ? 'Saved' : ''}</span>
      </div>

      {selectedNode && (
        <div className="todo-toolbar">
          <div className="selected-topic">{selectedNode.topic}</div>
          <button onClick={() => toggleComplete(selectedNode.id)}>
            {selectedMeta.done ? '☐ Mark undone' : '✓ Toggle done'}
          </button>
          {selectedMeta.isTodo && <button onClick={() => removeTodo(selectedNode.id)}>Remove to-do</button>}
        </div>
      )}

      <div ref={containerRef} className="mindmap-container" />
    </div>
  )
}
