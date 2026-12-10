
import {
  Nav,
  Button
} from "react-bootstrap";

import { NavLink } from "react-router-dom";
const DashboardLayout = () => {
  return (
    <div className="d-flex min-vh-100 bg-light">

      {/* Sidebar */}
      <aside
        className="bg-dark text-white p-3 d-flex flex-column"
        style={{ width: "250px", minWidth: "250px" }}
      >
        <h4 className="mb-4">Citas Médicas</h4>

        <Nav className="flex-column gap-2">

          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            <i className="bi bi-speedometer2 me-2"></i>
            Dashboard
          </NavLink>

          <NavLink
            to="/dashboard/pacientes"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            <i className="bi bi-people me-2"></i>
            Pacientes
          </NavLink>

          <NavLink
            to="/dashboard/citas"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            <i className="bi bi-calendar-check me-2"></i>
            Citas
          </NavLink>

          {/* <NavLink
            to="/dashboard/medicos"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            <i className="bi bi-person-badge me-2"></i>
            Médicos
          </NavLink>

          <NavLink
            to="/dashboard/configuracion"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            <i className="bi bi-gear me-2"></i>
            Configuración
          </NavLink> */}

        </Nav>

        {/* Logout */}
        <div className="mt-auto pt-3 border-top border-secondary">
          <Button variant="outline-light" className="w-100">
            <i className="bi bi-box-arrow-left me-2"></i>
            Cerrar sesión
          </Button>
        </div>

      </aside>


      

    </div>
  );
};

export default DashboardLayout;
