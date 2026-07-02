import type { MindElixirData } from 'mind-elixir'

export interface StoredMap {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  data: MindElixirData
}

const STORAGE_KEY = 'mymind-to-do:maps'

function readAll(): Record<string, StoredMap> {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return {}
  try {
    return JSON.parse(raw) as Record<string, StoredMap>
  } catch {
    return {}
  }
}

function writeAll(maps: Record<string, StoredMap>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(maps))
}

export function listMaps(): StoredMap[] {
  return Object.values(readAll()).sort((a, b) => b.updatedAt - a.updatedAt)
}

export function getMap(id: string): StoredMap | undefined {
  return readAll()[id]
}

export function createMap(name: string): StoredMap {
  const now = Date.now()
  const id = `map-${now}-${Math.random().toString(36).slice(2, 8)}`
  const map: StoredMap = {
    id,
    name,
    createdAt: now,
    updatedAt: now,
    data: {
      nodeData: {
        id: 'root',
        topic: name,
        children: [],
      },
    },
  }
  const maps = readAll()
  maps[id] = map
  writeAll(maps)
  return map
}

export function renameMap(id: string, name: string): void {
  const maps = readAll()
  const map = maps[id]
  if (!map) return
  map.name = name
  map.data.nodeData.topic = name
  map.updatedAt = Date.now()
  writeAll(maps)
}

export function updateMapData(id: string, data: MindElixirData): void {
  const maps = readAll()
  const map = maps[id]
  if (!map) return
  map.data = data
  map.name = data.nodeData.topic
  map.updatedAt = Date.now()
  writeAll(maps)
}

export function deleteMap(id: string): void {
  const maps = readAll()
  delete maps[id]
  writeAll(maps)
}
