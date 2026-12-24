import { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import '../../../css/booking.css';

export default function Show({ business, services }) {
    const today = new Date().toISOString().split('T')[0];

    const [slots, setSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        service_id: '',
        date: today,
        start_time: '',
        client_name: '',
        client_email: '',
        client_phone: '',
        notes: '',
    });

    const selectedService = services.find((s) => Number(s.id) === Number(data.service_id));

    // Consultar bloques libres cada vez que cambia el servicio o la fecha
    useEffect(() => {
        if (!data.service_id || !data.date) {
            setSlots([]);
            return;
        }

        setLoadingSlots(true);
        setData('start_time', '');

        fetch(`/${business.slug}/slots?service_id=${data.service_id}&date=${data.date}`)
            .then((res) => res.json())
            .then((json) => {
                setSlots(json.slots || []);
                setLoadingSlots(false);
            })
            .catch(() => {
                setSlots([]);
                setLoadingSlots(false);
            });
    }, [data.service_id, data.date]);

    function handleSubmit(e) {
        e.preventDefault();
        post(`/${business.slug}/book`);
    }

    return (
        <div className="booking-page">
            <Head title={`Reservar en ${business.name}`} />

            <div className="booking-container">
                {/* Cabecera del negocio */}
                <header className="business-header">
                    <h1>{business.name}</h1>
                    {business.description && (
                        <p className="business-desc">{business.description}</p>
                    )}
                    <div className="business-meta">
                        {business.address && <span>📍 {business.address}</span>}
                        {business.phone && <span>📞 {business.phone}</span>}
                    </div>
                </header>

                <form onSubmit={handleSubmit} className="booking-form">
                    {/* PASO 1: Elegir Servicio */}
                    <section className="booking-step">
                        <h2>1. Elige un servicio</h2>

                        <div className="services-list">
                            {services.map((service) => {
                                const isSelected = Number(data.service_id) === Number(service.id);

                                return (
                                    <button
                                        key={service.id}
                                        type="button"
                                        className={`service-option ${isSelected ? 'active' : ''}`}
                                        onClick={() => setData('service_id', service.id)}
                                    >
                                        <div className="service-info">
                                            <strong>{service.name}</strong>
                                            {service.description && (
                                                <p>{service.description}</p>
                                            )}
                                        </div>
                                        <div className="service-price-tag">
                                            <span className="price">
                                                ${Number(service.price).toLocaleString('es-CL')}
                                            </span>
                                            <span className="duration">
                                                {service.duration_minutes} min
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        {errors.service_id && (
                            <span className="error-text">{errors.service_id}</span>
                        )}
                    </section>

                    {/* PASO 2: Elegir Fecha y Bloque Horario */}
                    {data.service_id && (
                        <section className="booking-step">
                            <h2>2. Selecciona fecha y hora</h2>

                            <div className="date-field">
                                <label htmlFor="booking-date">Fecha:</label>
                                <input
                                    id="booking-date"
                                    type="date"
                                    min={today}
                                    value={data.date}
                                    onChange={(e) => setData('date', e.target.value)}
                                    required
                                />
                                {errors.date && (
                                    <span className="error-text">{errors.date}</span>
                                )}
                            </div>

                            <div className="slots-container">
                                <label>Horarios disponibles:</label>

                                {loadingSlots ? (
                                    <p className="slots-status">Buscando bloques libres...</p>
                                ) : slots.length === 0 ? (
                                    <p className="slots-status empty">
                                        No hay horas disponibles para este día. Prueba otra fecha.
                                    </p>
                                ) : (
                                    <div className="slots-grid">
                                        {slots.map((slot) => (
                                            <button
                                                key={slot}
                                                type="button"
                                                className={`slot-btn ${
                                                    data.start_time === slot ? 'active' : ''
                                                }`}
                                                onClick={() => setData('start_time', slot)}
                                            >
                                                {slot}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {errors.start_time && (
                                    <span className="error-text">{errors.start_time}</span>
                                )}
                            </div>
                        </section>
                    )}

                    {/* PASO 3: Datos del Cliente */}
                    {data.start_time && (
                        <section className="booking-step">
                            <h2>3. Tus datos para confirmar</h2>

                            <div className="summary-banner">
                                <span>
                                    <strong>{selectedService?.name}</strong> · {data.date} a las{' '}
                                    <strong>{data.start_time} hrs</strong>
                                </span>
                                <strong>
                                    ${Number(selectedService?.price || 0).toLocaleString('es-CL')}
                                </strong>
                            </div>

                            <div className="fields-grid">
                                <div className="form-group">
                                    <label htmlFor="client_name">Nombre completo *</label>
                                    <input
                                        id="client_name"
                                        type="text"
                                        value={data.client_name}
                                        onChange={(e) => setData('client_name', e.target.value)}
                                        placeholder="Ej: Javier Soto"
                                        required
                                    />
                                    {errors.client_name && (
                                        <span className="error-text">{errors.client_name}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="client_phone">Teléfono / WhatsApp *</label>
                                    <input
                                        id="client_phone"
                                        type="tel"
                                        value={data.client_phone}
                                        onChange={(e) => setData('client_phone', e.target.value)}
                                        placeholder="+56 9 1234 5678"
                                        required
                                    />
                                    {errors.client_phone && (
                                        <span className="error-text">{errors.client_phone}</span>
                                    )}
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="client_email">Correo electrónico *</label>
                                <input
                                    id="client_email"
                                    type="email"
                                    value={data.client_email}
                                    onChange={(e) => setData('client_email', e.target.value)}
                                    placeholder="javier@correo.cl"
                                    required
                                />
                                {errors.client_email && (
                                    <span className="error-text">{errors.client_email}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="notes">Notas adicionales (opcional)</label>
                                <textarea
                                    id="notes"
                                    rows="2"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Alguna indicación especial..."
                                />
                                {errors.notes && (
                                    <span className="error-text">{errors.notes}</span>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="btn-confirm"
                                disabled={processing}
                            >
                                {processing ? 'Confirmando reserva...' : 'Confirmar Reserva'}
                            </button>
                        </section>
                    )}
                </form>
            </div>
        </div>
    );
}