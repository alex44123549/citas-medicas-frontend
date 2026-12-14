
import { Routes, Route } from 'react-router-dom'
import Citas from './pages/citas.tsx'
import DashboardLayout from './Components/layout/DashboardLayout.tsx';
import Footer from './Components/layout/Footer.tsx';
import NavBar from './Components/layout/NavBar.tsx';
import Dashboard from './pages/Dashboard.tsx';
import Pacientes from './pages/pacientes.tsx';

function App() {
  return (
    <>
      <NavBar />
      <div className="d-flex min-vh-100">
        <DashboardLayout/>
        <Routes>
          <Route path="/dashboard/citas/" element={<Citas />} />
          <Route path="/dashboard" element={<Dashboard />} />|
          <Route path="/dashboard/pacientes" element={<Pacientes />} />
        </Routes>
      </div>
      <Footer/>
    </>
  )
}

export default App
