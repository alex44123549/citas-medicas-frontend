import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Container,
  Nav,
  Navbar,
  Row,
} from 'react-bootstrap'

const sections = [
  {
    number: '01',
    title: 'Organiza',
    description: 'Agrupa las herramientas y la información principal de tu aplicación.',
  },
  {
    number: '02',
    title: 'Construye',
    description: 'Crea nuevas secciones utilizando los componentes de Bootstrap.',
  },
  {
    number: '03',
    title: 'Conecta',
    description: 'Integra tu frontend con servicios y APIs cuando estés listo.',
  },
]

function App() {
  return (
    <>
      <Navbar expand="lg" className="app-navbar">
        <Container>
          <Navbar.Brand href="#" className="brand">
            <span className="brand-mark">A</span>
            Aplicación
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navigation" />
          <Navbar.Collapse id="main-navigation">
            <Nav className="ms-auto align-items-lg-center gap-lg-2">
              <Nav.Link href="#inicio" active>
                Inicio
              </Nav.Link>
              <Nav.Link href="#secciones">Secciones</Nav.Link>
              <Nav.Link href="#acerca">Acerca de</Nav.Link>
              <Button variant="primary" className="nav-action">
                Acción principal
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main>
        <section id="inicio" className="welcome-section">
          <Container>
            <Row className="align-items-center g-4">
              <Col lg={8}>
                <Badge bg="primary-subtle" text="primary" className="eyebrow">
                  Proyecto inicial
                </Badge>
                <h1>Una base simple para empezar.</h1>
                <p className="welcome-copy">
                  Este espacio está listo para que construyas tu aplicación.
                  Explora la estructura, modifica los componentes y agrega tus
                  propias secciones.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <Button variant="primary" size="lg" href="#secciones">
                    Explorar componentes
                  </Button>
                  <Button variant="outline-secondary" size="lg" href="#acerca">
                    Conocer la base
                  </Button>
                </div>
              </Col>
              <Col lg={4}>
                <Card className="welcome-card border-0">
                  <Card.Body>
                    <div className="welcome-card-icon" aria-hidden="true">
                      {'</>'}
                    </div>
                    <Card.Title>Todo listo para personalizar</Card.Title>
                    <Card.Text>
                      React, Vite, TypeScript y React Bootstrap ya están
                      configurados.
                    </Card.Text>
                    <Badge bg="success-subtle" text="success" pill>
                      Configuración inicial completa
                    </Badge>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Container>
        </section>

        <section id="secciones" className="content-section">
          <Container>
            <div className="section-heading">
              <div>
                <p className="section-kicker">Punto de partida</p>
                <h2>Una estructura clara y flexible</h2>
              </div>
              <p>
                Usa estas tarjetas como ejemplo o reemplázalas por contenido de
                tu proyecto.
              </p>
            </div>

            <Row className="g-4">
              {sections.map((section) => (
                <Col key={section.number} md={6} lg={4}>
                  <Card className="feature-card h-100">
                    <Card.Body>
                      <span className="feature-number">{section.number}</span>
                      <Card.Title>{section.title}</Card.Title>
                      <Card.Text>{section.description}</Card.Text>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            <Alert variant="light" className="getting-started mt-4">
              <strong>Para continuar:</strong> edita{' '}
              <code>src/App.tsx</code> y los estilos en{' '}
              <code>src/App.css</code>. Puedes consultar los componentes
              disponibles en la documentación de React Bootstrap.
            </Alert>
          </Container>
        </section>
      </main>

      <footer id="acerca" className="app-footer">
        <Container className="d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>Aplicación · Proyecto inicial</span>
          <span>Construido con React Bootstrap y Vite</span>
        </Container>
      </footer>
    </>
  )
}

export default App
