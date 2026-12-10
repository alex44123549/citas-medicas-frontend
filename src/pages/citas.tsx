import { Alert, Badge, Button, Col, Container, Form, Row, Spinner } from 'react-bootstrap'
import { useEffect, useMemo, useState } from 'react'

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



function Citas() {
    const [citas, setCitas] = useState<Citas[]>([])
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [busqueda, setBusqueda] = useState('')
    const [estadoFiltro, setEstadoFiltro] = useState('todos')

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
        cargarCitas()
    }, [])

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
                        <h1>Citas de hoy</h1>
                        <p className="appointments-date">{formatearFecha(new Date().toISOString())}</p>
                    </div>
                    <Button variant="primary" className="appointments-refresh" onClick={cargarCitas}>
                        Actualizar
                    </Button>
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
            </Container>
        </main>
    )
}

export default Citas
