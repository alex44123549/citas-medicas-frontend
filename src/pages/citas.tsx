import { Alert, Badge, Button, Col, Container, Form, Row, Spinner } from 'react-bootstrap'
import { useEffect, useMemo, useState } from 'react'
import ModalComponent from '../Components/generic/Modal'
import InputGroup from 'react-bootstrap/InputGroup';

type Citas = {
    id: number,
    cliente: string,
    contacto: string,
    canal: string,
    fechaHora: string,
    estado: string,
    creadaEn: string
}

type Paciente = {
    identificacion: string
    nombre: string
    edad: string
    fechaNacimiento: string
}

type PasoCita = 1 | 2 | 3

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



function Citas() {
    const [citas, setCitas] = useState<Citas[]>([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [estadoFiltro, setEstadoFiltro] = useState('todos');
    const [showModal, setShowModal] = useState(false);
    const [validated, setValidated] = useState(false);
    const [identificacion, setIdentificacion] = useState<string>("");
    const [showInfoPaciente, setShowInfoPaciente] = useState<boolean>(false);
    const [paciente, setPaciente] = useState<Paciente>({
        identificacion: '',
        nombre: '',
        edad: '',
        fechaNacimiento: '',
    })
    const [buscandoPaciente, setBuscandoPaciente] = useState(false)
    const [mensajePaciente, setMensajePaciente] = useState('')
    const [tipoMensajePaciente, setTipoMensajePaciente] = useState<'success' | 'danger' | 'warning'>('warning')
    const [pasoCita, setPasoCita] = useState<PasoCita>(1)
    const [especialidad, setEspecialidad] = useState<string[]>([]);
    const [medico, setMedico] = useState('')
    const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState('')

    const cargarEspecialidades = async () => {
        const resultado = await fetch(`${import.meta.env.VITE_APP_SERVER_DIR}/especialidades`)
        const especialidades = await resultado.json()
        setEspecialidad(especialidades)
    }





    const cargarCitas = async () => {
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
        cargarCitas();
    }, []);


    useEffect(() => {
        cargarEspecialidades();
    },[pasoCita]);
    

    const nuevaCita = () => {
        setPasoCita(1)
        setIdentificacion('')
        setValidated(false)
        limpiarPaciente()
        setEspecialidad([])
        setMedico('')
        setShowModal(true);
    }

    const avanzarDesdePaciente = () => {
        setValidated(true)
        if (
            showInfoPaciente &&
            paciente.nombre.trim() &&
            paciente.edad &&
            paciente.fechaNacimiento
        ) {
            setPasoCita(2)
        }
    }

    const avanzarDesdeEspecialidad = () => {
        if (especialidad.length > 0 && medico.trim()) {
            setPasoCita(3)
        }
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



    const limpiarPaciente = () => {
        setShowInfoPaciente(false)
        setMensajePaciente('')
        setPaciente({
            identificacion: '',
            nombre: '',
            edad: '',
            fechaNacimiento: '',
        })
    }

    const extraerPacientes = (respuesta: unknown): Record<string, unknown>[] => {
        if (Array.isArray(respuesta)) {
            return respuesta.filter((item): item is Record<string, unknown> =>
                typeof item === 'object' && item !== null
            )
        }

        if (typeof respuesta === 'object' && respuesta !== null) {
            const contenido = respuesta as Record<string, unknown>
            for (const clave of ['value', 'content', 'results', 'data']) {
                const posibleLista = contenido[clave]
                if (Array.isArray(posibleLista)) {
                    return extraerPacientes(posibleLista)
                }
            }
            const esPaciente = ['identificacion', 'documento', 'cedula', 'numeroIdentificacion', 'nombre', 'nombreCompleto']
                .some((clave) => clave in contenido)
            if (esPaciente) return [contenido]
        }

        return []
    }

    const obtenerTexto = (datos: Record<string, unknown>, claves: string[]): string => {
        for (const clave of claves) {
            const valor = datos[clave]
            if (typeof valor === 'string' || typeof valor === 'number') {
                return String(valor)
            }
        }
        return ''
    }

    const calcularEdad = (fechaNacimiento: string): string => {
        if (!fechaNacimiento) return ''

        const fecha = new Date(fechaNacimiento)
        if (Number.isNaN(fecha.getTime())) return ''

        const hoy = new Date()
        let edad = hoy.getFullYear() - fecha.getFullYear()
        const mesPendiente =
            hoy.getMonth() < fecha.getMonth() ||
            (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate())

        if (mesPendiente) edad -= 1
        return String(Math.max(0, edad))
    }

    const normalizarFecha = (fecha: string): string => {
        if (!fecha) return ''
        const soloFecha = fecha.match(/^\d{4}-\d{2}-\d{2}/)
        if (soloFecha) return soloFecha[0]

        const fechaParseada = new Date(fecha)
        if (Number.isNaN(fechaParseada.getTime())) return ''

        const anio = fechaParseada.getFullYear()
        const mes = String(fechaParseada.getMonth() + 1).padStart(2, '0')
        const dia = String(fechaParseada.getDate()).padStart(2, '0')
        return `${anio}-${mes}-${dia}`
    }

    const obtenerPaciente = async () => {
        const documento = identificacion.trim()

        if (!documento) {
            limpiarPaciente()
            setTipoMensajePaciente('warning')
            setMensajePaciente('Ingresa la identificación del paciente.')
            return
        }

        setBuscandoPaciente(true)
        setMensajePaciente('')
        setShowInfoPaciente(false)

        try {
            const resultado = await fetch(
                `${import.meta.env.VITE_APP_SERVER_DIR}/pacientes?identificacion=${encodeURIComponent(documento)}`
            )

            if (!resultado.ok) {
                throw new Error('No fue posible consultar el paciente')
            }

            const respuesta: unknown = await resultado.json()
            const coincidencias = extraerPacientes(respuesta)
            const datos = coincidencias.find((pacienteEncontrado) =>
                obtenerTexto(pacienteEncontrado, ['identificacion', 'documento', 'cedula', 'numeroIdentificacion'])
                    .trim() === documento
            ) ?? coincidencias[0]

            if (!datos) {
                limpiarPaciente()
                setTipoMensajePaciente('warning')
                setMensajePaciente('No encontramos un paciente con esa identificación.')
                return
            }

            const fechaNacimiento = normalizarFecha(
                obtenerTexto(datos, ['fechaNacimiento', 'fecha_nacimiento', 'birthDate'])
            )
            const nombres = obtenerTexto(datos, ['nombre', 'nombreCompleto', 'nombres'])
            const apellidos = obtenerTexto(datos, ['apellidos', 'apellido'])
            const nombreCompleto = [nombres, apellidos].filter(Boolean).join(' ').trim()

            setPaciente({
                identificacion: obtenerTexto(datos, [
                    'identificacion',
                    'documento',
                    'cedula',
                    'numeroIdentificacion',
                ]) || documento,
                nombre: nombreCompleto,
                edad: obtenerTexto(datos, ['edad', 'age']) || calcularEdad(fechaNacimiento),
                fechaNacimiento,
            })
            setShowInfoPaciente(true)
            setTipoMensajePaciente('success')
            setMensajePaciente('Paciente encontrado.')
        } catch {
            limpiarPaciente()
            setTipoMensajePaciente('danger')
            setMensajePaciente('No pudimos consultar el paciente. Intenta nuevamente.')
        } finally {
            setBuscandoPaciente(false)
        }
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
                        <h1>Citas de hoy</h1>
                        <p className="appointments-date">{formatearFecha(new Date().toISOString())}</p>
                    </div>
                    <div className="btn-group appointments-actions">
                        <Button variant="primary" className="appointments-refresh" onClick={cargarCitas}>
                            Actualizar
                        </Button>
                        <Button variant="primary" className="appointments-refresh" onClick={nuevaCita}>
                            Nueva Cita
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
                <ModalComponent show={showModal} onHide={() => setShowModal(false)} title="Crear cita" showFooter={false} html={
                    <div className="appointment-wizard">
                        <nav className="appointment-stepper" aria-label="Pasos para crear una cita">
                            {([
                                [1, 'Paciente'],
                                [2, 'Especialidad y médico'],
                                [3, 'Guardar'],
                            ] as const).map(([paso, etiqueta]) => (
                                <div
                                    className={`appointment-step${pasoCita === paso ? ' is-active' : ''}${pasoCita > paso ? ' is-complete' : ''}`}
                                    aria-current={pasoCita === paso ? 'step' : undefined}
                                    key={paso}
                                >
                                    <span className="appointment-step-number">
                                        {pasoCita > paso ? '✓' : paso}
                                    </span>
                                    <span>{etiqueta}</span>
                                </div>
                            ))}
                        </nav>

                        {pasoCita === 1 && (
                            <Form noValidate validated={validated} onSubmit={(event) => {
                                event.preventDefault()
                                obtenerPaciente()
                            }}>
                                <Row className="mb-3">
                                    <Form.Group as={Col} md="12" controlId="validationCustom01">
                                        <Form.Label>Identificación</Form.Label>
                                        <InputGroup>
                                            <Form.Control
                                                required
                                                type="text"
                                                inputMode="numeric"
                                                value={identificacion}
                                                onChange={(e) => {
                                                    setIdentificacion(e.target.value)
                                                    if (showInfoPaciente || mensajePaciente) limpiarPaciente()
                                                }}
                                            />
                                            <Button
                                                variant="primary"
                                                type="submit"
                                                disabled={buscandoPaciente}
                                            >
                                                {buscandoPaciente ? (
                                                    <>
                                                        <Spinner animation="border" size="sm" className="me-2" />
                                                        Buscando
                                                    </>
                                                ) : 'Buscar'}
                                            </Button>
                                            <Form.Control.Feedback type="invalid">
                                                Ingresa la identificación del paciente.
                                            </Form.Control.Feedback>
                                        </InputGroup>
                                    </Form.Group>
                                </Row>

                                {mensajePaciente && (
                                    <Alert variant={tipoMensajePaciente} className="py-2">
                                        {mensajePaciente}
                                    </Alert>
                                )}

                                {showInfoPaciente && (
                                    <Row className="mb-3">
                                        <Form.Group as={Col} md={4} controlId="nombre">
                                            <Form.Label>Nombre del paciente</Form.Label>
                                            <Form.Control
                                                required
                                                type="text"
                                                placeholder="Nombre del paciente"
                                                value={paciente.nombre}
                                                onChange={(event) =>
                                                    setPaciente((actual) => ({
                                                        ...actual,
                                                        nombre: event.target.value,
                                                    }))
                                                }
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                Ingresa el nombre del paciente.
                                            </Form.Control.Feedback>
                                        </Form.Group>

                                        <Form.Group as={Col} md={4} controlId="edad">
                                            <Form.Label>Edad del paciente</Form.Label>
                                            <Form.Control
                                                required
                                                type="number"
                                                min="0"
                                                placeholder="Edad del paciente"
                                                value={paciente.edad}
                                                onChange={(event) =>
                                                    setPaciente((actual) => ({
                                                        ...actual,
                                                        edad: event.target.value,
                                                    }))
                                                }
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                Ingresa una edad válida.
                                            </Form.Control.Feedback>
                                        </Form.Group>

                                        <Form.Group as={Col} md={4} controlId="fechaNacimiento">
                                            <Form.Label>Fecha de nacimiento</Form.Label>
                                            <Form.Control
                                                required
                                                type="date"
                                                value={paciente.fechaNacimiento}
                                                onChange={(event) =>
                                                    setPaciente((actual) => ({
                                                        ...actual,
                                                        fechaNacimiento: event.target.value,
                                                        edad: calcularEdad(event.target.value) || actual.edad,
                                                    }))
                                                }
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                Selecciona la fecha de nacimiento.
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    </Row>
                                )}

                                <div className="appointment-wizard-actions">
                                    <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </Button>
                                    <Button
                                        variant="primary"
                                        type="button"
                                        onClick={avanzarDesdePaciente}
                                        disabled={
                                            !showInfoPaciente ||
                                            !paciente.nombre.trim() ||
                                            !paciente.edad ||
                                            !paciente.fechaNacimiento ||
                                            buscandoPaciente
                                        }
                                    >
                                        Siguiente
                                    </Button>
                                </div>
                            </Form>
                        )}

                        {pasoCita === 2 && (
                            <Form
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    avanzarDesdeEspecialidad()
                                }}
                            >
                                <p className="appointment-step-description">
                                    Indica la especialidad y el médico para esta cita.
                                </p>
                                <Row className="g-3">
                                    <Form.Group as={Col} xs={12} md={6} controlId="citaEspecialidad">
                                        <Form.Label>Especialidad</Form.Label>
                                        <Form.Select
                                            required
                                            value={especialidad}
                                            onChange={(event) => setEspecialidadSeleccionada(event.target.value)}
                                        >
                                            <option value="">Seleccione una especialidad</option>

                                            {especialidad.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.nombre}
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                    <Form.Group as={Col} xs={12} md={6} controlId="citaMedico">
                                        <Form.Label>Médico</Form.Label>
                                        <Form.Control
                                            required
                                            value={medico}
                                            onChange={(event) => setMedico(event.target.value)}
                                            placeholder="Nombre del médico"
                                        />
                                    </Form.Group>
                                </Row>
                                <div className="appointment-wizard-actions">
                                    <Button variant="outline-secondary" type="button" onClick={() => setPasoCita(1)}>
                                        Anterior
                                    </Button>
                                    <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={!especialidadSeleccionada || !medico.trim()}
                                    >
                                        Siguiente
                                    </Button>
                                </div>
                            </Form>
                        )}

                        {pasoCita === 3 && (
                            <section aria-labelledby="resumen-cita">
                                <h2 id="resumen-cita" className="appointment-summary-title">
                                    Revisa los datos de la cita
                                </h2>
                                <dl className="appointment-review">
                                    <div>
                                        <dt>Paciente</dt>
                                        <dd>{paciente.nombre}</dd>
                                    </div>
                                    <div>
                                        <dt>Identificación</dt>
                                        <dd>{paciente.identificacion}</dd>
                                    </div>
                                    <div>
                                        <dt>Especialidad</dt>
                                        <dd>{especialidad}</dd>
                                    </div>
                                    <div>
                                        <dt>Médico</dt>
                                        <dd>{medico}</dd>
                                    </div>
                                </dl>
                                <Alert variant="info" className="mb-0">
                                    El guardado estará disponible cuando se conecte el endpoint de creación de citas.
                                </Alert>
                                <div className="appointment-wizard-actions">
                                    <Button variant="outline-secondary" type="button" onClick={() => setPasoCita(2)}>
                                        Anterior
                                    </Button>
                                    <Button variant="primary" disabled>
                                        Guardar cita
                                    </Button>
                                </div>
                            </section>
                        )}
                    </div>
                } />
            </Container>

        </main>
    )
}

export default Citas
