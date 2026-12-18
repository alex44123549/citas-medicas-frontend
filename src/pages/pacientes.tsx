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

type Paciente = {
    id: number,
    nombre: string,
    identificacion: string,
    edad: string,
    fechaNacimiento: number[],
    estado: string,
    creadaEn: string
}
const consultarCitasHoy = async (): Promise<Paciente[]> => {

    let resultado = await fetch(`${import.meta.env.VITE_APP_SERVER_DIR}/pacientes/all`);
    if (!resultado.ok) {
        throw new Error('Error al consultar los pacientes');
    }
    return resultado.json();
}



function Pacientes() {
    const [citas, setCitas] = useState<Paciente[]>([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);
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
            setError('No pudimos cargar los pacientes. Intenta nuevamente.')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        cargarPacientes()
    }, [])

    const nuevoPaciente = () => {
        setModoEdicion(false)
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

    const abrirDetallesPaciente = (paciente: Paciente) => {
        const [anio, mes, dia] = paciente.fechaNacimiento
        setModoEdicion(true)
        setPacienteValidated(false)
        setPacienteForm({
            identificacion: paciente.identificacion,
            nombre: paciente.nombre,
            fechaNacimiento: `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
            edad: paciente.edad,
            telefono: '',
            correo: '',
        })
        setShowModal(true)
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
                    cita.nombre.toLowerCase().includes(termino) ||
                    cita.identificacion.toLowerCase().includes(termino)

                return coincideBusqueda
            })
            .sort((a, b) => {
                const [anioA = 0, mesA = 0, diaA = 0] = a.fechaNacimiento
                const [anioB = 0, mesB = 0, diaB = 0] = b.fechaNacimiento
                return anioA - anioB || mesA - mesB || diaA - diaB
            })
    }, [citas, busqueda])

    const pacientesActivos = citas.filter((paciente) =>
        paciente.estado.toLowerCase() === 'activo'
    ).length
    const fechaActual = new Date()
    const pacientesNuevosEsteMes = citas.filter((paciente) => {
        const fechaRegistro = new Date(paciente.creadaEn)
        return (
            !Number.isNaN(fechaRegistro.getTime()) &&
            fechaRegistro.getMonth() === fechaActual.getMonth() &&
            fechaRegistro.getFullYear() === fechaActual.getFullYear()
        )
    }).length

    const formatearFechaNacimiento = (fechaNacimiento: number[]) => {
        const [anio, mes, dia] = fechaNacimiento
        const fecha = new Date(anio, mes - 1, dia)

        if (
            !Number.isInteger(anio) ||
            !Number.isInteger(mes) ||
            !Number.isInteger(dia) ||
            fecha.getFullYear() !== anio ||
            fecha.getMonth() !== mes - 1 ||
            fecha.getDate() !== dia
        ) {
            return fechaNacimiento.join(', ')
        }

        return new Intl.DateTimeFormat('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(fecha)
    }

    const obtenerIniciales = (nombre: string) =>
        nombre
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((parte) => parte.charAt(0))
            .join('')
            .toUpperCase()

    const obtenerVarianteEstado = (estado: string) => {
        const estadoNormalizado = estado.toLowerCase()

        if (estadoNormalizado.includes('confirm')) return 'success'
        if (estadoNormalizado.includes('pend')) return 'warning'
        if (estadoNormalizado.includes('cancel')) return 'danger'
        if (estadoNormalizado.includes('complet')) return 'primary'
        return 'secondary'
    }

    return (
        <main className="appointments-page patients-page flex-grow-1">
            <Container fluid className="appointments-container">
                <header className="appointments-header patients-header">
                    <div>
                        <p className="appointments-kicker">Directorio clínico</p>
                        <h1>Pacientes</h1>
                        <p className="patients-header-copy">
                            Administra la información y mantén los datos de tus pacientes a mano.
                        </p>
                    </div>
                    <div className="patients-actions">
                        <Button variant="outline-primary" className="patients-refresh" onClick={cargarPacientes}>
                            Actualizar
                        </Button>
                        <Button variant="primary" className="patients-add" onClick={nuevoPaciente}>
                            <span aria-hidden="true">+</span>
                            Nuevo paciente
                        </Button>
                    </div>
                </header>

                <Row className="g-3 patients-summary">
                    <Col sm={6} xl={4}>
                        <div className="patients-stat-card">
                            <span className="patients-stat-mark patients-stat-mark--blue" aria-hidden="true">P</span>
                            <div>
                                <span className="patients-stat-label">Pacientes registrados</span>
                                <strong>{citas.length}</strong>
                            </div>
                        </div>
                    </Col>
                    <Col sm={6} xl={4}>
                        <div className="patients-stat-card">
                            <span className="patients-stat-mark patients-stat-mark--green" aria-hidden="true">✓</span>
                            <div>
                                <span className="patients-stat-label">Pacientes activos</span>
                                <strong>{pacientesActivos}</strong>
                            </div>
                        </div>
                    </Col>
                    <Col sm={6} xl={4}>
                        <div className="patients-stat-card">
                            <span className="patients-stat-mark patients-stat-mark--violet" aria-hidden="true">+</span>
                            <div>
                                <span className="patients-stat-label">Nuevos este mes</span>
                                <strong>{pacientesNuevosEsteMes}</strong>
                            </div>
                        </div>
                    </Col>
                </Row>

                <section className="appointments-panel patients-panel" aria-label="Directorio de pacientes">
                    <div className="appointments-toolbar patients-toolbar">
                        <div>
                            <h2>Directorio de pacientes</h2>
                            <p>{citasFiltradas.length} {citasFiltradas.length === 1 ? 'paciente' : 'pacientes'}</p>
                        </div>
                        <div className="appointments-filters patients-filters">
                            <Form.Control
                                type="search"
                                placeholder="Buscar por nombre o identificación"
                                value={busqueda}
                                onChange={(event) => setBusqueda(event.target.value)}
                                aria-label="Buscar pacientes"
                            />
                        </div>
                    </div>

                    {isLoading && (
                        <div className="appointments-state" role="status">
                            <Spinner animation="border" size="sm" />
                            <span>Cargando pacientes...</span>
                        </div>
                    )}

                    {!isLoading && error && (
                        <Alert variant="danger" className="appointments-alert">
                            {error}
                        </Alert>
                    )}

                    {!isLoading && !error && citas.length === 0 && (
                        <div className="appointments-state patients-empty">
                            <span className="patients-empty-mark" aria-hidden="true">+</span>
                            <strong>Aún no hay pacientes registrados</strong>
                            <span>Agrega el primer registro para comenzar tu directorio.</span>
                            <Button variant="primary" onClick={nuevoPaciente}>Agregar paciente</Button>
                        </div>
                    )}

                    {!isLoading && !error && citas.length > 0 && citasFiltradas.length === 0 && (
                        <div className="appointments-state">
                            <strong>No encontramos coincidencias</strong>
                            <span>Prueba con otro nombre o cambia el filtro de estado.</span>
                        </div>
                    )}

                    {!isLoading && !error && citasFiltradas.length > 0 && (
                        <div className="appointments-list patients-list">
                            <div className="patients-list-heading" aria-hidden="true">
                                <span>Paciente</span>
                                <span>Fecha de nacimiento</span>
                                <span>Edad</span>
                                <span>Estado</span>
                                <span></span>
                            </div>
                            {citasFiltradas.map((paciente) => (
                                <article className="patients-row" key={paciente.id}>
                                    <div className="patients-identity">
                                        <span className="patients-avatar" aria-hidden="true">
                                            {obtenerIniciales(paciente.nombre)}
                                        </span>
                                        <div>
                                            <strong>{paciente.nombre}</strong>
                                            <span>ID: {paciente.identificacion}</span>
                                        </div>
                                    </div>
                                    <div className="patients-data patients-data--birth">
                                        <span className="patients-mobile-label">Fecha de nacimiento</span>
                                        <strong>{formatearFechaNacimiento(paciente.fechaNacimiento)}</strong>
                                    </div>
                                    <div className="patients-data patients-data--age">
                                        <span className="patients-mobile-label">Edad</span>
                                        <strong>{paciente.edad ? `${paciente.edad} años` : '—'}</strong>
                                    </div>
                                    <div className="patients-status">
                                        <Badge
                                            bg={obtenerVarianteEstado(paciente.estado)}
                                            className="appointment-status"
                                        >
                                            {paciente.estado}
                                        </Badge>
                                    </div>
                                    <Button
                                        variant="outline-primary"
                                        size="sm"
                                        className="patients-action"
                                        aria-label={`Ver detalles del paciente ${paciente.nombre}`}
                                        onClick={() => abrirDetallesPaciente(paciente)}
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
                                        disabled={modoEdicion}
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
                                        disabled={modoEdicion}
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
                                        disabled={modoEdicion}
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
                            {modoEdicion && (
                                <Alert variant="info" className="mt-3 mb-0">
                                    Esta vista es solo visual: el backend aún no tiene un endpoint para guardar cambios.
                                </Alert>
                            )}
                            <div className="patient-form-actions">
                                {modoEdicion ? (
                                    <Button variant="primary" type="button" onClick={() => setShowModal(false)}>
                                        Cerrar vista previa
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
                                            Cancelar
                                        </Button>
                                        <Button variant="primary" type="submit">
                                            Guardar paciente
                                        </Button>
                                    </>
                                )}
                            </div>
                        </Form>
                    }
                    title={modoEdicion ? 'Detalles del paciente' : 'Nuevo paciente'}
                    showFooter={false}
                />
            </Container>

        </main>
    )
}

export default Pacientes
