<?php

namespace App\Http\Controllers;

use App\Models\Business;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function showLogin()
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (Auth::attempt($credentials, $request->boolean('remember'))) {
            $request->session()->regenerate();

            return redirect()->intended(route('dashboard'));
        }

        return back()->withErrors([
            'email' => 'Las credenciales ingresadas no coinciden con nuestros registros.',
        ])->onlyInput('email');
    }

    public function showRegister()
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'          => ['required', 'string', 'max:120'],
            'email'         => ['required', 'string', 'email', 'max:120', 'unique:users,email'],
            'password'      => ['required', 'confirmed', Password::min(8)],
            'business_name' => ['required', 'string', 'max:120'],
            'phone'         => ['nullable', 'string', 'max:30'],
        ]);

        $user = DB::transaction(function () use ($validated) {
            // 1. Crear cuenta del dueño
            $user = User::create([
                'name'     => $validated['name'],
                'email'    => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            // 2. Generar slug único para la URL pública (ej. "estudio-dental-a1b2")
            $baseSlug = Str::slug($validated['business_name']);
            $slug = Business::where('slug', $baseSlug)->exists()
                ? "{$baseSlug}-" . strtolower(Str::random(4))
                : $baseSlug;

            // 3. Crear el negocio vinculado al usuario
            $business = Business::create([
                'user_id'   => $user->id,
                'name'      => $validated['business_name'],
                'slug'      => $slug,
                'phone'     => $validated['phone'] ?? null,
                'timezone'  => 'America/Santiago',
                'is_active' => true,
            ]);

            // 4. Crear horario semanal por defecto (Lunes a Sábado 09:00-18:00, Domingo cerrado)
            for ($day = 0; $day <= 6; $day++) {
                $business->schedules()->create([
                    'day_of_week' => $day,
                    'start_time'  => $day === 0 ? null : '09:00',
                    'end_time'    => $day === 0 ? null : '18:00',
                    'is_closed'   => $day === 0,
                ]);
            }

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('settings.edit');
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}