import { useForm, Head, Link } from '@inertiajs/react';
import '../../../css/auth.css';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        business_name: '',
        phone: '',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(e) {
        e.preventDefault();
        post('/registro');
    }

    return (
        <div className="auth-container">
            <Head title="Crear cuenta de negocio" />

            <div className="auth-card" style={{ maxWidth: '460px' }}>
                <header className="auth-header">
                    <h1>Registra tu Negocio</h1>
                    <p>Crea tu agenda online y comparte tu enlace de reservas</p>
                </header>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="business_name">Nombre de tu negocio *</label>
                        <input
                            id="business_name"
                            type="text"
                            value={data.business_name}
                            onChange={(e) => setData('business_name', e.target.value)}
                            placeholder="Ej: Studio Kine Concepción"
                            autoFocus
                            required
                        />
                        {errors.business_name && (
                            <span className="error-text">{errors.business_name}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="phone">Teléfono de contacto del local</label>
                        <input
                            id="phone"
                            type="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="+56 9 1234 5678"
                        />
                        {errors.phone && (
                            <span className="error-text">{errors.phone}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="name">Tu nombre completo *</label>
                        <input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Ej: Álvaro Mardones"
                            required
                        />
                        {errors.name && (
                            <span className="error-text">{errors.name}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Correo electrónico *</label>
                        <input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="tu@correo.cl"
                            required
                        />
                        {errors.email && (
                            <span className="error-text">{errors.email}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contraseña (mínimo 8 caracteres) *</label>
                        <input
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                        {errors.password && (
                            <span className="error-text">{errors.password}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password_confirmation">Confirmar contraseña *</label>
                        <input
                            id="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={processing}
                    >
                        {processing ? 'Creando espacio...' : 'Crear mi negocio'}
                    </button>

                    <p className="auth-footer-link">
                        ¿Ya tienes cuenta? <Link href="/login">Inicia sesión aquí</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}