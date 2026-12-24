<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Business;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PublicBookingController extends Controller
{
    // Muestra la página pública del negocio con sus servicios activos
    public function show(Business $business)
    {
        abort_unless($business->is_active, 404);

        return Inertia::render('Booking/Show', [
            'business' => $business,
            'services' => $business->services()->where('is_active', true)->get(),
        ]);
    }

    // Devuelve en JSON las horas disponibles para un servicio y fecha
    public function slots(Request $request, Business $business)
    {
        $validated = $request->validate([
            'service_id' => ['required', 'integer'],
            'date'       => ['required', 'date', 'after_or_equal:today'],
        ]);

        $service = $business->services()
            ->where('is_active', true)
            ->findOrFail($validated['service_id']);

        return response()->json([
            'slots' => $business->getAvailableSlots($service, $validated['date']),
        ]);
    }

    // Guarda la reserva validando concurrencia
    public function store(Request $request, Business $business)
    {
        $validated = $request->validate([
            'service_id'   => ['required', 'integer'],
            'date'         => ['required', 'date', 'after_or_equal:today'],
            'start_time'   => ['required', 'date_format:H:i'],
            'client_name'  => ['required', 'string', 'max:120'],
            'client_email' => ['required', 'email', 'max:120'],
            'client_phone' => ['required', 'string', 'max:30'],
            'notes'        => ['nullable', 'string', 'max:500'],
        ]);

        $service = $business->services()
            ->where('is_active', true)
            ->findOrFail($validated['service_id']);

        $appointment = DB::transaction(function () use ($business, $service, $validated) {
            // Bloquea el negocio mientras verifica y guarda para evitar reservas duplicadas
            $lockedBusiness = Business::where('id', $business->id)->lockForUpdate()->firstOrFail();

            $availableSlots = $lockedBusiness->getAvailableSlots($service, $validated['date']);

            if (! in_array($validated['start_time'], $availableSlots, true)) {
                throw ValidationException::withMessages([
                    'start_time' => 'Este horario acaba de ser reservado por otra persona. Elige otro.',
                ]);
            }

            $start = Carbon::createFromFormat('H:i', $validated['start_time']);
            $end = $start->copy()->addMinutes($service->duration_minutes);

            return Appointment::create([
                'business_id'        => $lockedBusiness->id,
                'service_id'         => $service->id,
                'client_name'        => $validated['client_name'],
                'client_email'       => $validated['client_email'],
                'client_phone'       => $validated['client_phone'],
                'date'               => $validated['date'],
                'start_time'         => $start->format('H:i:s'),
                'end_time'           => $end->format('H:i:s'),
                'status'             => 'confirmed',
                'notes'              => $validated['notes'] ?? null,
                'cancellation_token' => Str::random(40),
            ]);
        });

        return redirect()->route('booking.confirmation', [
            'business' => $business->slug,
            'token'    => $appointment->cancellation_token,
        ]);
    }

    // Pantalla de comprobante tras agendar
    public function confirmation(Business $business, string $token)
    {
        $appointment = $business->appointments()
            ->with('service')
            ->where('cancellation_token', $token)
            ->firstOrFail();

        return Inertia::render('Booking/Confirmation', [
            'business'    => $business,
            'appointment' => $appointment,
        ]);
    }

    // Cancela una cita usando su token único de comprobante
    public function cancel(Business $business, string $token)
    {
        $appointment = $business->appointments()
            ->where('cancellation_token', $token)
            ->firstOrFail();

        if (! in_array($appointment->status, ['pending', 'confirmed'], true)) {
            return back()->withErrors([
                'status' => 'Esta reserva ya no puede ser cancelada.',
            ]);
        }

        $appointment->update([
            'status' => 'cancelled',
        ]);

        return back();
    }
}