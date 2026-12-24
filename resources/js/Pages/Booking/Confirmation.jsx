import { Head, Link, useForm } from '@inertiajs/react';
import '../../../css/booking.css';

export default function Confirmation({ business, appointment }) {
    const { patch, processing, errors } = useForm({});

    const formattedDate = appointment.date
        ? appointment.date.slice(0, 10).split('-').reverse().join('/')
        : '';

    const isCancelled = appointment.status === 'cancelled';
    const canCancel = ['pending', 'confirmed'].includes(appointment.status);

    function handleCancel() {
        if (!window.confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
            return;
        }

        patch(`/${business.slug}/comprobante/${appointment.cancellation_token}/cancelar`, {
            preserveScroll: true,
        });
    }

    return (
        <div className="booking-page">
            <Head title={`Comprobante de Reserva - ${business.name}`} />

            <div className="booking-container">
                <section className="booking-step confirmation-card">
                    <div className={`confirmation-icon ${isCancelled ? 'cancelled' : ''}`}>
                        {isCancelled ? '✕' : '✓'}
                    </div>

                    <header className="confirmation-header">
                        <h1>
                            {isCancelled
                                ? 'Reserva Cancelada'
                                : '¡Tu reserva está confirmada!'}
                        </h1>
                        <p>
                            {isCancelled
                                ? 'Esta cita ha sido anulada y el bloque horario volvió a quedar disponible.'
                                : `Te esperamos en ${business.name}. Guarda este enlace como comprobante.`}
                        </p>
                    </header>

                    {/* Resumen detallado de la cita */}
                    <div className="receipt-box">
                        <div className="receipt-row">
                            <span>Código de reserva</span>
                            <strong>#{String(appointment.id).padStart(5, '0')}</strong>
                        </div>

                        <div className="receipt-row">
                            <span>Servicio</span>
                            <strong>{appointment.service?.name}</strong>
                        </div>

                        <div className="receipt-row">
                            <span>Fecha</span>
                            <strong>{formattedDate}</strong>
                        </div>

                        <div className="receipt-row">
                            <span>Horario</span>
                            <strong>
                                {appointment.start_time.slice(0, 5)} -{' '}
                                {appointment.end_time.slice(0, 5)} hrs (
                                {appointment.service?.duration_minutes} min)
                            </strong>
                        </div>

                        <div className="receipt-row">
                            <span>Cliente</span>
                            <strong>{appointment.client_name}</strong>
                        </div>

                        <div className="receipt-row">
                            <span>Contacto</span>
                            <strong>{appointment.client_phone}</strong>
                        </div>

                        {appointment.notes && (
                            <div className="receipt-row">
                                <span>Notas</span>
                                <strong>{appointment.notes}</strong>
                            </div>
                        )}

                        <div className="receipt-row total">
                            <span>Valor estimado</span>
                            <strong>
                                ${Number(appointment.service?.price || 0).toLocaleString('es-CL')}
                            </strong>
                        </div>
                    </div>

                    {/* Datos del local */}
                    {(business.address || business.phone) && (
                        <div className="location-info">
                            <strong>Ubicación y contacto del local</strong>
                            {business.address && <p>📍 {business.address}</p>}
                            {business.phone && <p>📞 {business.phone}</p>}
                        </div>
                    )}

                    {errors.status && (
                        <span className="error-text">{errors.status}</span>
                    )}

                    <div className="confirmation-actions">
                        <Link href={`/${business.slug}`} className="btn-secondary">
                            ← Hacer otra reserva
                        </Link>

                        {canCancel && (
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={processing}
                                className="btn-cancel-booking"
                            >
                                {processing ? 'Cancelando...' : 'Cancelar reserva'}
                            </button>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}