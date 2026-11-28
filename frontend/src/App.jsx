import { useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router'
import ExplorePlaces from './places/ExplorePlaces.jsx'
import PlaceDetails from './places/PlaceDetails.jsx'

export default function App() {
  const [nearby, setNearby] = useState(null)

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" to="/" aria-label="Rolemap, início">rolemap</Link>
          <nav aria-label="Principal">
            <NavLink className="nav-link" to="/" end>Explorar</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<ExplorePlaces nearby={nearby} setNearby={setNearby} />} />
          <Route path="/lugares/:placeId" element={<PlaceDetails />} />
          <Route path="*" element={
            <div className="message-panel">
              <h1>Página não encontrada</h1>
              <Link className="back-link" to="/">Voltar para explorar</Link>
            </div>
          } />
        </Routes>
      </main>
    </>
  )
}
