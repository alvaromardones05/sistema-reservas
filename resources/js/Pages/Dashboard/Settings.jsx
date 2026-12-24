import { Head, Link, useForm, router } from '@inertiajs/react';
import '../../../css/dashboard.css';
import '../../../css/settings.css';

const DAY_NAMES = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
];

export default function Settings({ business, services, schedules }) {
    // Formulario para crear un nuevo servicio
    const serviceForm = useForm({
        name: '',
        description: '',
        duration_minutes: 30,
        price: '',
    });

    // Formulario para guardar la matriz semanal de horarios
    const scheduleForm = useForm({
        schedules: schedules.map((s) => ({
            day_of_week: s.day_of_week,
            is_closed: Boolean(s.is_closed),
            start_time: s.start_time ? s.start_time.slice(0, 5) : '09:00',
            end_time: s.end_time ? s.end_time.slice(0, 5) : '18:00',
        })),
    });

    function handleCreateService(e) {
        e.preventDefault();
        serviceForm.post('/dashboard/servicios', {
            preserveScroll: true,
            onSuccess: () => serviceForm.reset(),
        });
    }

    function handleScheduleChange(index, field, value) {
        const updated = [...scheduleForm.data.schedules];
        updated[index] = { ...updated[index], [field]: value };
        scheduleForm.setData('schedules', updated);
    }

    function handleSaveSchedules(e) {
        e.preventDefault();
        scheduleForm.put('/dashboard/horarios', {
            preserveScroll: true,
        });
    }

    return (
        <div className="dashboard-layout">
            <Head title={`Configuración - ${business.name}`} />

            <header className="topbar">
                <div className="topbar-left">
                    <h1>{business.name}</h1>
                    <Link href="/dashboard" className="public-link">
                        ← Volver a la Agenda
                    </Link>
                </div>
            </header>

            <main className="dashboard-main settings-grid">
                {/* BLOQUE 1: Gestión de Servicios */}
                <section className="settings-card">
                    <h2>Servicios ofrecidos</h2>
                    <p className="card-subtitle">
                        Define la duración exacta y el precio de cada atención.
                    </p>

                    <form onSubmit={handleCreateService} className="new-service-form">
                        <div className="service-inputs-row">
                            <input
                                type="text"
                                placeholder="Nombre (ej. Corte + Barba)"
                                value={serviceForm.data.name}
                                onChange={(e) => serviceForm.setData('name', e.target.value)}
                                required
                            />
                            <input
                                type="number"
                                min="10"
                                placeholder="Minutos"
                                value={serviceForm.data.duration_minutes}
                                onChange={(e) =>
                                    serviceForm.setData('duration_minutes', e.target.value)
                                }
                                required
                            />
                            <input
                                type="number"
                                min="0"
                                placeholder="Precio ($)"
                                value={serviceForm.data.price}
                                onChange={(e) => serviceForm.setData('price', e.target.value)}
                                required
                            />
                        </div>

                        <div className="service-inputs-row">
                            <input
                                type="text"
                                placeholder="Descripción breve (opcional)"
                                value={serviceForm.data.description}
                                onChange={(e) =>
                                    serviceForm.setData('description', e.target.value)
                                }
                            />
                            <button
                                type="submit"
                                className="btn-add"
                                disabled={serviceForm.processing}
                            >
                                + Agregar
                            </button>
                        </div>
                        {Object.values(serviceForm.errors).map((err, i) => (
                            <span key={i} className="error-text">{err}</span>
                        ))}
                    </form>

                    <div className="services-admin-list">
                        {services.map((srv) => (
                            <div
                                key={srv.id}
                                className={`service-admin-item ${!srv.is_active ? 'inactive' : ''}`}
                            >
                                <div>
                                    <strong>{srv.name}</strong>
                                    <div className="service-meta">
                                        {srv.duration_minutes} min · $
                                        {Number(srv.price).toLocaleString('es-CL')}
                                    </div>
                                </div>

                                <div className="service-actions">
                                    <button
                                        type="button"
                                        className="btn-small"
                                        onClick={() =>
                                            router.patch(
                                                `/dashboard/servicios/${srv.id}/toggle`,
                                                {},
                                                { preserveScroll: true }
                                            )
                                        }
                                    >
                                        {srv.is_active ? 'Pausar' : 'Activar'}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-small danger"
                                        onClick={() =>
                                            router.delete(`/dashboard/servicios/${srv.id}`, {
                                                preserveScroll: true,
                                            })
                                        }
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* BLOQUE 2: Horarios Semanales */}
                <section className="settings-card">
                    <h2>Horario semanal de atención</h2>
                    <p className="card-subtitle">
                        Los bloques libres se calcularán automáticamente dentro de estas franjas.
                    </p>

                    <form onSubmit={handleSaveSchedules} className="schedules-form">
                        {scheduleForm.data.schedules.map((day, idx) => (
                            <div key={day.day_of_week} className="schedule-row">
                                <span className="day-name">{DAY_NAMES[day.day_of_week]}</span>

                                <label className="closed-toggle">
                                    <input
                                        type="checkbox"
                                        checked={day.is_closed}
                                        onChange={(e) =>
                                            handleScheduleChange(idx, 'is_closed', e.target.checked)
                                        }
                                    />
                                    <span>Cerrado</span>
                                </label>

                                {!day.is_closed ? (
                                    <div className="hours-inputs">
                                        <input
                                            type="time"
                                            value={day.start_time}
                                            onChange={(e) =>
                                                handleScheduleChange(
                                                    idx,
                                                    'start_time',
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                        <span>a</span>
                                        <input
                                            type="time"
                                            value={day.end_time}
                                            onChange={(e) =>
                                                handleScheduleChange(
                                                    idx,
                                                    'end_time',
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                ) : (
                                    <span className="closed-label">Sin atención</span>
                                )}
                            </div>
                        ))}

                        {Object.keys(scheduleForm.errors).length > 0 && (
                            <span className="error-text">
                                Revisa que la hora de cierre sea posterior a la de apertura.
                            </span>
                        )}

                        <button
                            type="submit"
                            className="btn-save-schedules"
                            disabled={scheduleForm.processing}
                        >
                            {scheduleForm.processing ? 'Guardando...' : 'Guardar Horarios'}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
}