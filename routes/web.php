<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PublicBookingController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\ServiceController;
use Illuminate\Support\Facades\Route;

// 1. Ruta raíz
Route::get('/', function () {
    return redirect()->route('login');
});

// 2. Autenticación y Registro (invitados)
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);

    Route::get('/registro', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/registro', [AuthController::class, 'register']);
});

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

// 3. Panel privado del dueño
Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [AppointmentController::class, 'index'])->name('dashboard');
    Route::patch('/appointments/{appointment}/status', [AppointmentController::class, 'updateStatus'])
        ->name('appointments.status');

    // Configuración de servicios y horarios
    Route::get('/dashboard/configuracion', [ScheduleController::class, 'edit'])->name('settings.edit');
    Route::put('/dashboard/horarios', [ScheduleController::class, 'update'])->name('schedules.update');
    Route::post('/dashboard/servicios', [ServiceController::class, 'store'])->name('services.store');
    Route::patch('/dashboard/servicios/{service}/toggle', [ServiceController::class, 'toggle'])->name('services.toggle');
    Route::delete('/dashboard/servicios/{service}', [ServiceController::class, 'destroy'])->name('services.destroy');
});

// 4. Rutas públicas dinámicas (SIEMPRE AL FINAL)
Route::get('/{business}', [PublicBookingController::class, 'show'])->name('booking.show');
Route::get('/{business}/slots', [PublicBookingController::class, 'slots'])->name('booking.slots');
Route::post('/{business}/book', [PublicBookingController::class, 'store'])->name('booking.store');
Route::get('/{business}/comprobante/{token}', [PublicBookingController::class, 'confirmation'])
    ->name('booking.confirmation');
Route::patch('/{business}/comprobante/{token}/cancelar', [PublicBookingController::class, 'cancel'])
    ->name('booking.cancel');