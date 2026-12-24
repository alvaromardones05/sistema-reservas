import { Head, router, Link } from '@inertiajs/react';
import '../../../css/dashboard.css';

const STATUS_LABELS = {
    confirmed: 'Confirmada',
    completed: 'Completada',
    cancelled: 'Cancelada',
    no_show: 'No asistió',
};

export default function Index({ business, appointments, selectedDate }) {
    function handleDateChange(e) {
        router.get(
            '/dashboard',
            { date: e.target.value },
            { preserveState: true, replace: true }
        );
    }

    function handleStatusChange(appointmentId, newStatus) {
        router.patch(
            `/appointments/${appointmentId}/status`,
            { status: newStatus },
            { preserveScroll: true }
        );
    }

    function handleLogout() {
        router.post('/logout');
    }

    const totalRevenue = appointments
        .filter((a) => a.status !== 'cancelled')
        .reduce((sum, a) => sum + Number(a.service?.price || 0), 0);

    return (
        <div className="dashboard-layout">
            <Head title={`Agenda - ${business.name}`} />

            <header className="topbar">
                <div className="topbar-left">
                    <h1>{business.name}</h1>

                    <Link href="/dashboard/configuracion" className="public-link">
                        ⚙ Servicios y Horarios
                    </Link>

                    <a
                        href={`/${business.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="public-link"
                    >
                        Ver página pública (/{business.slug}) ↗
                    </a>
                </div>

                <button onClick={handleLogout} className="btn-logout">
                    Cerrar sesión
                </button>
            </header>

            <main className="dashboard-main">
                {/* Barra de filtros y resumen */}
                <section className="controls-bar">
                    <div className="date-picker-group">
                        <label htmlFor="agenda-date">Fecha de agenda:</label>
                        <input
                            id="agenda-date"
                            type="date"
                            value={selectedDate}
                            onChange={handleDateChange}
                        />
                    </div>

                    <div className="stats-group">
                        <div className="stat-box">
                            <span className="stat-label">Citas del día</span>
                            <span className="stat-value">{appointments.length}</span>
                        </div>
                        <div className="stat-box">
                            <span className="stat-label">Ingreso estimado</span>
                            <span className="stat-value">
                                ${totalRevenue.toLocaleString('es-CL')}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Listado de citas */}
                <section className="appointments-section">
                    {appointments.length === 0 ? (
                        <div className="empty-state">
                            <p>No hay reservas registradas para esta fecha.</p>
                            <span>
                                Prueba seleccionando otra fecha o comparte tu enlace público /{business.slug}.
                            </span>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="appointments-table">
                                <thead>
                                    <tr>
                                        <th>Horario</th>
                                        <th>Cliente</th>
                                        <th>Servicio</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map((app) => (
                                        <tr key={app.id}>
                                            <td className="time-cell">
                                                <strong>{app.start_time.slice(0, 5)}</strong>
                                                <span> - {app.end_time.slice(0, 5)}</span>
                                            </td>

                                            <td>
                                                <div className="client-name">{app.client_name}</div>
                                                <div className="client-contact">
                                                    {app.client_phone} · {app.client_email}
                                                </div>
                                                {app.notes && (
                                                    <div className="client-notes">
                                                        Nota: {app.notes}
                                                    </div>
                                                )}
                                            </td>

                                            <td>
                                                <div>{app.service?.name}</div>
                                                <small className="service-meta">
                                                    {app.service?.duration_minutes} min · $
                                                    {Number(app.service?.price || 0).toLocaleString('es-CL')}
                                                </small>
                                            </td>

                                            <td>
                                                <span className={`badge badge-${app.status}`}>
                                                    {STATUS_LABELS[app.status] || app.status}
                                                </span>
                                            </td>

                                            <td>
                                                <select
                                                    className="status-select"
                                                    value={app.status}
                                                    onChange={(e) =>
                                                        handleStatusChange(app.id, e.target.value)
                                                    }
                                                >
                                                    <option value="confirmed">Confirmada</option>
                                                    <option value="completed">Completada</option>
                                                    <option value="no_show">No asistió</option>
                                                    <option value="cancelled">Cancelada</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}