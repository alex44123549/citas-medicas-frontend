import { Alert, Badge, Button, Col, Container, Form, Row, Spinner } from 'react-bootstrap'
import { useEffect, useMemo, useState } from 'react'
import ModalComponent from '../Components/generic/Modal'

type PacienteForm = {
    identificacion: string
    nombre: string
    fechaNacimiento: string
    edad: string
    telefono: string
    correo: string
}

type Citas = {
    id: number,
    cliente: string,
    contacto: string,
    canal: string,
    fechaHora: string,
    estado: string,
    creadaEn: string
}
const consultarCitasHoy = async (): Promise<Citas[]> => {
    const fecha = new Date();
    const anio = String(fecha.getFullYear());
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');

    let resultado = await fetch(`${import.meta.env.VITE_APP_SERVER_DIR}/citas?fecha=${anio}-${mes}-${day}`);
    if (!resultado.ok) {
        throw new Error('Error al consultar las citas de hoy');
    }
    return resultado.json();
}



function Pacientes() {
    const [citas, setCitas] = useState<Citas[]>([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [estadoFiltro, setEstadoFiltro] = useState('todos');
    const [showModal, setShowModal] = useState(false);
    const [pacienteForm, setPacienteForm] = useState<PacienteForm>({
        identificacion: '',
        nombre: '',
        fechaNacimiento: '',
        edad: '',
        telefono: '',
        correo: '',
    })
    const [pacienteValidated, setPacienteValidated] = useState(false)

    const cargarPacientes = async () => {
        setIsLoading(true)
        setError('')

        try {
            const resultado = await consultarCitasHoy()
            setCitas(resultado)
        } catch {
            setError('No pudimos cargar las citas de hoy. Intente nuevamente.')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        cargarPacientes()
    }, [])

    const nuevoPaciente = () => {
        setPacienteValidated(false)
        setPacienteForm({
            identificacion: '',
            nombre: '',
            fechaNacimiento: '',
            edad: '',
            telefono: '',
            correo: '',
        })
        setShowModal(true);
    }

    const actualizarPacienteForm = (campo: keyof PacienteForm, valor: string) => {
        setPacienteForm((actual) => ({
            ...actual,
            [campo]: valor,
        }))
    }

    const calcularEdad = (fechaNacimiento: string): string => {
        if (!fechaNacimiento) return ''

        const fecha = new Date(`${fechaNacimiento}T00:00:00`)
        if (Number.isNaN(fecha.getTime())) return ''

        const hoy = new Date()
        let edad = hoy.getFullYear() - fecha.getFullYear()
        if (
            hoy.getMonth() < fecha.getMonth() ||
            (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate())
        ) {
            edad -= 1
        }
        return String(Math.max(0, edad))
    }

    const handlePacienteSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        const form = event.currentTarget
        event.preventDefault()
        event.stopPropagation()

        setPacienteValidated(true)
        if (!form.checkValidity()) return
    }

    const citasFiltradas = useMemo(() => {
        const termino = busqueda.trim().toLowerCase()

        return citas
            .filter((cita) => {
                const coincideBusqueda =
                    !termino ||
                    cita.cliente.toLowerCase().includes(termino) ||
                    cita.contacto.toLowerCase().includes(termino)

                const coincideEstado =
                    estadoFiltro === 'todos' ||
                    cita.estado.toLowerCase() === estadoFiltro

                return coincideBusqueda && coincideEstado
            })
            .sort((a, b) => {
                const fechaA = new Date(a.fechaHora).getTime()
                const fechaB = new Date(b.fechaHora).getTime()
                return fechaA - fechaB
            })
    }, [citas, busqueda, estadoFiltro])

    const contarEstado = (estado: string) =>
        citas.filter((cita) => cita.estado.toLowerCase() === estado).length

    const formatearHora = (fechaHora: string) => {
        const fecha = new Date(fechaHora)

        if (Number.isNaN(fecha.getTime())) {
            return '--:--'
        }

        return new Intl.DateTimeFormat('es-PE', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(fecha)
    }

    const formatearFecha = (fechaHora: string) => {
        const fecha = new Date(fechaHora)

        if (Number.isNaN(fecha.getTime())) {
            return 'Fecha no disponible'
        }

        return new Intl.DateTimeFormat('es-PE', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(fecha)
    }

    const obtenerVarianteEstado = (estado: string) => {
        const estadoNormalizado = estado.toLowerCase()

        if (estadoNormalizado.includes('confirm')) return 'success'
        if (estadoNormalizado.includes('pend')) return 'warning'
        if (estadoNormalizado.includes('cancel')) return 'danger'
        if (estadoNormalizado.includes('complet')) return 'primary'
        return 'secondary'
    }

    return (
        <main className="appointments-page flex-grow-1">
            <Container fluid className="appointments-container">
                <header className="appointments-header">
                    <div>
                        <p className="appointments-kicker">Agenda medica</p>
                        <h1>Pacientes</h1>
                        <p className="appointments-date">{formatearFecha(new Date().toISOString())}</p>
                    </div>
                    <div className="btn-group appointments-actions">
                        <Button variant="primary" className="appointments-refresh" onClick={cargarPacientes}>
                            Actualizar
                        </Button>
                        <Button variant="primary" className="appointments-refresh" onClick={nuevoPaciente}>
                            Nuevo Paciente
                        </Button>
                    </div>
                </header>

                <Row className="g-3 appointments-summary">
                    <Col sm={6} xl={3}>
                        <div className="summary-card">
                            <span className="summary-label">Total</span>
                            <strong>{citas.length}</strong>
                        </div>
                    </Col>
                    <Col sm={6} xl={3}>
                        <div className="summary-card summary-card--pending">
                            <span className="summary-label">Pendientes</span>
                            <strong>{contarEstado('pendiente')}</strong>
                        </div>
                    </Col>
                    <Col sm={6} xl={3}>
                        <div className="summary-card summary-card--confirmed">
                            <span className="summary-label">Confirmadas</span>
                            <strong>{contarEstado('confirmada')}</strong>
                        </div>
                    </Col>
                    <Col sm={6} xl={3}>
                        <div className="summary-card summary-card--cancelled">
                            <span className="summary-label">Canceladas</span>
                            <strong>{contarEstado('cancelada')}</strong>
                        </div>
                    </Col>
                </Row>

                <section className="appointments-panel" aria-label="Listado de citas">
                    <div className="appointments-toolbar">
                        <div>
                            <h2>Listado de citas</h2>
                            <p>{citasFiltradas.length} resultados</p>
                        </div>
                        <div className="appointments-filters">
                            <Form.Control
                                type="search"
                                placeholder="Buscar paciente o contacto"
                                value={busqueda}
                                onChange={(event) => setBusqueda(event.target.value)}
                                aria-label="Buscar citas"
                            />
                            <Form.Select
                                value={estadoFiltro}
                                onChange={(event) => setEstadoFiltro(event.target.value)}
                                aria-label="Filtrar por estado"
                            >
                                <option value="todos">Todos los estados</option>
                                <option value="pendiente">Pendientes</option>
                                <option value="confirmada">Confirmadas</option>
                                <option value="cancelada">Canceladas</option>
                                <option value="completada">Completadas</option>
                            </Form.Select>
                        </div>
                    </div>

                    {isLoading && (
                        <div className="appointments-state" role="status">
                            <Spinner animation="border" size="sm" />
                            <span>Cargando citas...</span>
                        </div>
                    )}

                    {!isLoading && error && (
                        <Alert variant="danger" className="appointments-alert">
                            {error}
                        </Alert>
                    )}

                    {!isLoading && !error && citas.length === 0 && (
                        <div className="appointments-state">
                            <strong>No hay citas disponibles para hoy</strong>
                            <span>Las nuevas citas apareceran en esta agenda.</span>
                        </div>
                    )}

                    {!isLoading && !error && citas.length > 0 && citasFiltradas.length === 0 && (
                        <div className="appointments-state">
                            <strong>No encontramos coincidencias</strong>
                            <span>Prueba con otro nombre o cambia el filtro de estado.</span>
                        </div>
                    )}

                    {!isLoading && !error && citasFiltradas.length > 0 && (
                        <div className="appointments-list">
                            {citasFiltradas.map((cita) => (
                                <article className="appointment-row" key={cita.id}>
                                    <div className="appointment-time">
                                        <strong>{formatearHora(cita.fechaHora)}</strong>
                                        <span>Cita #{cita.id}</span>
                                    </div>

                                    <div className="appointment-patient">
                                        <strong>{cita.cliente}</strong>
                                        <span>{cita.contacto}</span>
                                    </div>

                                    <div className="appointment-details">
                                        <span>{cita.canal || 'Canal no informado'}</span>
                                        <Badge
                                            bg={obtenerVarianteEstado(cita.estado)}
                                            text={cita.estado.toLowerCase() === 'pendiente' ? 'dark' : undefined}
                                            className="appointment-status"
                                        >
                                            {cita.estado}
                                        </Badge>
                                    </div>

                                    <Button
                                        variant="outline-primary"
                                        size="sm"
                                        className="appointment-action"
                                        aria-label={`Ver detalles de la cita de ${cita.cliente}`}
                                    >
                                        Ver detalles
                                    </Button>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
                <ModalComponent
                    show={showModal}
                    onHide={() => setShowModal(false)}
                    html={
                        <Form
                            noValidate
                            validated={pacienteValidated}
                            className="patient-form"
                            onSubmit={handlePacienteSubmit}
                        >
                            <Row className="g-3">
                                <Form.Group as={Col} xs={12} md={6} controlId="pacienteIdentificacion">
                                    <Form.Label>Identificación</Form.Label>
                                    <Form.Control
                                        required
                                        type="text"
                                        inputMode="numeric"
                                        value={pacienteForm.identificacion}
                                        onChange={(event) => actualizarPacienteForm('identificacion', event.target.value)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        Ingresa la identificación.
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group as={Col} xs={12} md={6} controlId="pacienteNombre">
                                    <Form.Label>Nombre completo</Form.Label>
                                    <Form.Control
                                        required
                                        type="text"
                                        value={pacienteForm.nombre}
                                        onChange={(event) => actualizarPacienteForm('nombre', event.target.value)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        Ingresa el nombre completo.
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group as={Col} xs={12} sm={6} md={4} controlId="pacienteNacimiento">
                                    <Form.Label>Fecha de nacimiento</Form.Label>
                                    <Form.Control
                                        required
                                        type="date"
                                        value={pacienteForm.fechaNacimiento}
                                        onChange={(event) => {
                                            const fechaNacimiento = event.target.value
                                            setPacienteForm((actual) => ({
                                                ...actual,
                                                fechaNacimiento,
                                                edad: calcularEdad(fechaNacimiento) || actual.edad,
                                            }))
                                        }}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        Selecciona la fecha de nacimiento.
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group as={Col} xs={12} sm={6} md={4} controlId="pacienteEdad">
                                    <Form.Label>Edad</Form.Label>
                                    <Form.Control
                                        required
                                        type="number"
                                        min="0"
                                        value={pacienteForm.edad}
                                        onChange={(event) => actualizarPacienteForm('edad', event.target.value)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        Ingresa una edad válida.
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group as={Col} xs={12} sm={6} md={4} controlId="pacienteTelefono">
                                    <Form.Label>Teléfono</Form.Label>
                                    <Form.Control
                                        type="tel"
                                        inputMode="tel"
                                        value={pacienteForm.telefono}
                                        onChange={(event) => actualizarPacienteForm('telefono', event.target.value)}
                                    />
                                </Form.Group>

                                <Form.Group as={Col} xs={12} sm={6} md={12} controlId="pacienteCorreo">
                                    <Form.Label>Correo electrónico</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={pacienteForm.correo}
                                        onChange={(event) => actualizarPacienteForm('correo', event.target.value)}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        Ingresa un correo válido.
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Row>
                            <div className="patient-form-actions">
                                <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
                                    Cancelar
                                </Button>
                                <Button variant="primary" type="submit">
                                    Guardar paciente
                                </Button>
                            </div>
                        </Form>
                    }
                    title="Nuevo paciente"
                    showFooter={false}
                />
            </Container>

        </main>
    )
}

export default Pacientes
