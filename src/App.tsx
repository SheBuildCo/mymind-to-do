import { HashRouter, Routes, Route } from 'react-router-dom'
import Dashboard from './dashboard/Dashboard'
import MindMapView from './mindmap/MindMapView'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/map/:id" element={<MindMapView />} />
      </Routes>
    </HashRouter>
  )
}
