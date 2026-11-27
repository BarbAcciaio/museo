import { createBrowserRouter, createRoutesFromElements, Outlet, Route, RouterProvider } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import LanguageSync from './i18n/LanguageSync'
import Layout from './components/Layout/Layout'

const Home = lazy(() => import('./pages/Home'))
const Museum = lazy(() => import('./pages/Museum'))
const CasaMuseo = lazy(() => import('./pages/CasaMuseo'))
const Events = lazy(() => import('./pages/Events'))
const Gallery = lazy(() => import('./pages/Gallery'))
const EventDetail = lazy(() => import('./pages/EventDetail'))
const Contact = lazy(() => import('./pages/Contact'))
const AdminApp = lazy(() => import('./admin/AdminApp'))
const NotFound = lazy(() => import('./pages/NotFound'))

function RootLayout() {
  return <><LanguageSync /><Suspense fallback={<p role="status">…</p>}><Outlet /></Suspense></>
}

const router = createBrowserRouter(createRoutesFromElements(
      <Route element={<RootLayout />}>
        <Route path="/amministrazione" element={<AdminApp />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="museo" element={<Museum />} />
          <Route path="casa-museo" element={<CasaMuseo />} />
          <Route path="galleria" element={<Gallery />} />
          <Route path="eventi" element={<Events />} />
          <Route path="eventi/:slug" element={<EventDetail />} />
          <Route path="contatti" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
))

function App() {
  return <RouterProvider router={router} />
}

export default App
