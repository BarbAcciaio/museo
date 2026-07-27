import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Home from './pages/Home'
import Museum from './pages/Museum'
import PianificaVisita from './pages/PianificaVisita'
import Prenotazioni from './pages/Prenotazioni'
import Around from './pages/Around'
import Gallery from './pages/Gallery'
import Events from './pages/Events'
import Contact from './pages/Contact'
import 'leaflet/dist/leaflet.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="museo" element={<Museum />} />
          <Route path="pianifica-visita" element={<PianificaVisita />} />
          <Route path="prenotazioni" element={<Prenotazioni />} />
          <Route path="museo-e-dintorni" element={<Around />} />
          <Route path="galleria" element={<Gallery />} />
          <Route path="eventi" element={<Events />} />
          <Route path="contatti" element={<Contact />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
