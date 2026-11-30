import { useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router'
import ExplorePlaces from './places/ExplorePlaces.jsx'
import PlaceDetails from './places/PlaceDetails.jsx'
import PlaceEditorPage from './places/PlaceEditorPage.jsx'
import SavedPlaces from './favorites/SavedPlaces.jsx'
import CommunityPage from './community/CommunityPage.jsx'
import ModerationPage from './moderation/ModerationPage.jsx'
import ItinerariesPage from './itineraries/ItinerariesPage.jsx'
import ItineraryDetails from './itineraries/ItineraryDetails.jsx'
import NewItineraryPage from './itineraries/NewItineraryPage.jsx'
import AccountPage from './auth/AccountPage.jsx'
import AuthPage from './auth/AuthPage.jsx'
import RequireSession from './auth/RequireSession.jsx'
import { useAuth } from './auth/auth-context.js'

export default function App() {
  const [nearby, setNearby] = useState(null)
  const { session, signOut } = useAuth()
  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" to="/" aria-label="Rolemap, início">rolemap</Link>
          <nav className="site-nav" aria-label="Principal">
            <NavLink className="nav-link" to="/" end>Explorar</NavLink>
            <NavLink className="nav-link" to="/comunidade">Comunidade</NavLink>
            <NavLink className="nav-link" to="/salvos">Salvos</NavLink>
            <NavLink className="nav-link" to="/roteiros">Roteiros</NavLink>
            <NavLink className="nav-link" to="/lugares/novo">Novo lugar</NavLink>
            {session?.user.role === 'admin' && <NavLink className="nav-link" to="/moderacao">Moderação</NavLink>}
            {session ? (
              <>
                <NavLink className="nav-link" to="/conta">Minha conta</NavLink>
                <button className="button" type="button" onClick={signOut}>Sair</button>
              </>
            ) : (
              <NavLink className="nav-link nav-primary" to="/entrar">Entrar</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<ExplorePlaces nearby={nearby} setNearby={setNearby} />} />
          <Route path="/comunidade" element={<CommunityPage key={session?.user.id} />} />
          <Route path="/lugares/:placeId" element={<PlaceDetails />} />
          <Route path="/entrar" element={<AuthPage key="login" />} />
          <Route path="/cadastro" element={<AuthPage key="register" isRegistering />} />
          <Route element={<RequireSession />}>
            <Route path="/moderacao" element={<ModerationPage key={session?.user.id} />} />
            <Route path="/lugares/novo" element={<PlaceEditorPage />} />
            <Route path="/lugares/:placeId/editar" element={<PlaceEditorPage />} />
            <Route path="/conta" element={<AccountPage />} />
            <Route path="/salvos" element={<SavedPlaces />} />
            <Route path="/roteiros" element={<ItinerariesPage />} />
            <Route path="/roteiros/novo" element={<NewItineraryPage />} />
            <Route path="/roteiros/:itineraryId" element={<ItineraryDetails />} />
          </Route>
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
