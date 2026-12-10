import {
    Button,
    Container,
    Nav,
    Navbar,
} from 'react-bootstrap'

function NavBar() {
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
        </>
    );
}

export default NavBar;