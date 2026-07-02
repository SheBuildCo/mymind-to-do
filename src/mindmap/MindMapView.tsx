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

function applyTodoVisuals(node: NodeObj): void {
  const meta = (node.metadata ?? {}) as TodoMeta
  if (!meta.isTodo) {
    node.icons = (node.icons ?? []).filter((icon) => icon !== TODO_OPEN_ICON && icon !== TODO_DONE_ICON)
    if (node.style) {
      delete node.style.color
      delete node.style.textDecoration
    }
    return
  }
  const otherIcons = (node.icons ?? []).filter((icon) => icon !== TODO_OPEN_ICON && icon !== TODO_DONE_ICON)
  node.icons = [meta.done ? TODO_DONE_ICON : TODO_OPEN_ICON, ...otherIcons]
  node.style = {
    ...node.style,
    color: meta.done ? DONE_COLOR : undefined,
    textDecoration: meta.done ? 'line-through' : undefined,
  }
}

function findNodeById(root: NodeObj, id: string): NodeObj | null {
  if (root.id === id) return root
  for (const child of root.children ?? []) {
    const found = findNodeById(child, id)
    if (found) return found
  }
  return null
}

export default function MindMapView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const mindRef = useRef<MindElixirInstance | null>(null)
  const [selectedNode, setSelectedNode] = useState<NodeObj | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle')
  const [notFound, setNotFound] = useState(false)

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
      keypress: true,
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

  function mutateSelectedNode(mutate: (node: NodeObj) => void) {
    const mind = mindRef.current
    if (!mind || !selectedNode || !id) return
    const data = mind.getData()
    const node = findNodeById(data.nodeData, selectedNode.id)
    if (!node) return
    mutate(node)
    applyTodoVisuals(node)
    mind.refresh(data)
    updateMapData(id, data)
    setSaveStatus('saved')
    setSelectedNode(findNodeById(data.nodeData, selectedNode.id))
  }

  function toggleTodo() {
    mutateSelectedNode((node) => {
      const meta = (node.metadata ?? {}) as TodoMeta
      node.metadata = { ...meta, isTodo: !meta.isTodo, done: meta.isTodo ? false : (meta.done ?? false) }
    })
  }

  function toggleDone() {
    mutateSelectedNode((node) => {
      const meta = (node.metadata ?? {}) as TodoMeta
      node.metadata = { ...meta, done: !meta.done }
    })
  }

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
          <button onClick={toggleTodo}>{selectedMeta.isTodo ? 'Remove to-do' : 'Toggle to-do'}</button>
          <button onClick={toggleDone} disabled={!selectedMeta.isTodo}>
            {selectedMeta.done ? 'Mark undone' : 'Mark done'}
          </button>
        </div>
      )}

      <div ref={containerRef} className="mindmap-container" />
    </div>
  )
}
