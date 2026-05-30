import { Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Fixture from './pages/Fixture'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/fixture/:fixtureId" element={<Fixture />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
