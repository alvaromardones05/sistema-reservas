<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $business = $request->user()->businesses()->firstOrFail();
        $date = $request->input('date', now($business->timezone)->toDateString());

        $appointments = $business->appointments()
            ->with('service')
            ->whereDate('date', $date)
            ->orderBy('start_time')
            ->get();

        return Inertia::render('Dashboard/Index', [
            'business'     => $business,
            'appointments' => $appointments,
            'selectedDate' => $date,
        ]);
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        // Verificar que la cita pertenezca al negocio del usuario autenticado
        $business = $request->user()->businesses()->firstOrFail();
        abort_unless($appointment->business_id === $business->id, 403);

        $validated = $request->validate([
            'status' => ['required', 'in:confirmed,completed,cancelled,no_show'],
        ]);

        $appointment->update(['status' => $validated['status']]);

        return back();
    }
}