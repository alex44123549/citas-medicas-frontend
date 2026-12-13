import { Badge, Card, Col, Container, ProgressBar, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'

const resumen = [
  { titulo: 'Citas de hoy', valor: '24', cambio: '+3 respecto a ayer', color: 'blue' },
  { titulo: 'Pacientes', valor: '186', cambio: '+12 este mes', color: 'violet' },
  { titulo: 'Por confirmar', valor: '5', cambio: 'Requieren seguimiento', color: 'amber' },
  { titulo: 'Atendidas', valor: '16', cambio: '67% de la agenda', color: 'green' },
]

const citasProximas = [
  { hora: '09:30', paciente: 'María Fernanda López', motivo: 'Medicina general', estado: 'En espera' },
  { hora: '10:00', paciente: 'Carlos Alberto Ruiz', motivo: 'Control cardiológico', estado: 'Confirmada' },
  { hora: '10:45', paciente: 'Lucía Torres Mendoza', motivo: 'Consulta pediátrica', estado: 'Confirmada' },
]

const actividadSemanal = [
  { dia: 'Lun', valor: 48 },
  { dia: 'Mar', valor: 72 },
  { dia: 'Mié', valor: 58 },
  { dia: 'Jue', valor: 88 },
  { dia: 'Vie', valor: 66 },
  { dia: 'Sáb', valor: 38 },
  { dia: 'Dom', valor: 24 },
]

function Dashboard() {
  const fechaHoy = new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return (
    <main className="dashboard-page flex-grow-1">
      <Container fluid className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">Resumen de la clínica</p>
            <h1>¡Buenos días, equipo!</h1>
            <p className="dashboard-date">{fechaHoy}</p>
          </div>
          <Link to="/dashboard/citas" className="btn btn-primary dashboard-primary-action">
            Ver agenda
          </Link>
        </header>

        <Row className="g-3 dashboard-stats">
          {resumen.map((dato) => (
            <Col key={dato.titulo} sm={6} xl={3}>
              <Card className={`dashboard-stat-card dashboard-stat-card--${dato.color}`}>
                <Card.Body>
                  <span className="dashboard-stat-label">{dato.titulo}</span>
                  <strong className="dashboard-stat-value">{dato.valor}</strong>
                  <span className="dashboard-stat-note">{dato.cambio}</span>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Row className="g-3 dashboard-content">
          <Col xl={8}>
            <Card className="dashboard-panel h-100">
              <Card.Body>
                <div className="dashboard-panel-heading">
                  <div>
                    <h2>Próximas citas</h2>
                    <p>Pacientes que siguen en la agenda de hoy</p>
                  </div>
                  <Link className="dashboard-text-link" to="/dashboard/citas">
                    Ver todas
                  </Link>
                </div>

                <div className="dashboard-appointments">
                  {citasProximas.map((cita) => (
                    <div className="dashboard-appointment" key={`${cita.hora}-${cita.paciente}`}>
                      <div className="dashboard-appointment-time">{cita.hora}</div>
                      <div className="dashboard-appointment-info">
                        <strong>{cita.paciente}</strong>
                        <span>{cita.motivo}</span>
                      </div>
                      <Badge
                        bg={cita.estado === 'En espera' ? 'warning' : 'success'}
                        text={cita.estado === 'En espera' ? 'dark' : undefined}
                        className="dashboard-appointment-status"
                      >
                        {cita.estado}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xl={4}>
            <Card className="dashboard-panel h-100">
              <Card.Body>
                <div className="dashboard-panel-heading">
                  <div>
                    <h2>Actividad semanal</h2>
                    <p>Citas atendidas esta semana</p>
                  </div>
                  <span className="dashboard-chart-total">42</span>
                </div>
                <div className="dashboard-chart" role="img" aria-label="Gráfico de citas de lunes a domingo">
                  {actividadSemanal.map((dia) => (
                    <div className="dashboard-chart-column" key={dia.dia}>
                      <div className="dashboard-chart-track">
                        <div className="dashboard-chart-bar" style={{ height: `${dia.valor}%` }} />
                      </div>
                      <span>{dia.dia}</span>
                    </div>
                  ))}
                </div>
                <div className="dashboard-capacity">
                  <div className="dashboard-capacity-label">
                    <span>Ocupación de hoy</span>
                    <strong>67%</strong>
                  </div>
                  <ProgressBar now={67} aria-label="Ocupación de hoy: 67%" />
                  <small>16 de 24 espacios ocupados</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Card className="dashboard-welcome">
          <Card.Body>
            <div className="dashboard-welcome-mark" aria-hidden="true">+</div>
            <div>
              <h2>Todo en orden para hoy</h2>
              <p>Revisa las próximas consultas y mantén la agenda de la clínica al día.</p>
            </div>
            <Link to="/dashboard/citas" className="btn btn-outline-primary">
              Abrir Calendario
            </Link>
          </Card.Body>
        </Card>
      </Container>
    </main>
  )
}

export default Dashboard
