import { useForm, Head, Link } from '@inertiajs/react';
import '../../../css/auth.css';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post('/login');
    }

    return (
        <div className="auth-container">
            <Head title="Iniciar sesión" />

            <div className="auth-card">
                <header className="auth-header">
                    <h1>Panel de Administración</h1>
                    <p>Ingresa para gestionar tus reservas y horarios</p>
                </header>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Correo electrónico</label>
                        <input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="admin@barberia.test"
                            autoFocus
                            required
                        />
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                        {errors.password && <span className="error-text">{errors.password}</span>}
                    </div>

                    <label className="checkbox-row">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />
                        <span>Mantener sesión iniciada</span>
                    </label>

                    <button type="submit" className="btn-primary" disabled={processing}>
                        {processing ? 'Ingresando...' : 'Ingresar'}
                    </button>

                    <p className="auth-footer-link">
                        ¿Aún no tienes cuenta? <Link href="/registro">Registra tu negocio</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}