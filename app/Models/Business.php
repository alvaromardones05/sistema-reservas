<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Business extends Model
{
    protected $fillable = [
        'user_id', 'name', 'slug', 'description',
        'phone', 'address', 'timezone', 'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];  

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class);
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function getAvailableSlots(Service $service, string $date, int $stepMinutes = 30): array
    {
        $timezone = $this->timezone ?? 'America/Santiago';
        $targetDate = Carbon::parse($date, $timezone)->startOfDay();
        $now = Carbon::now($timezone);

        // No permitir fechas pasadas
        if ($targetDate->lt($now->copy()->startOfDay())) {
            return [];
        }

        // Buscar horario del día de la semana (0 = Domingo ... 6 = Sábado)
        $schedule = $this->schedules()
            ->where('day_of_week', $targetDate->dayOfWeek)
            ->first();

        if (! $schedule || $schedule->is_closed || ! $schedule->start_time || ! $schedule->end_time) {
            return [];
        }

        $openTime = Carbon::parse("{$targetDate->toDateString()} {$schedule->start_time}", $timezone);
        $closeTime = Carbon::parse("{$targetDate->toDateString()} {$schedule->end_time}", $timezone);

        // Traer citas activas del día
        $appointments = $this->appointments()
            ->whereDate('date', $targetDate->toDateString())
            ->whereIn('status', ['pending', 'confirmed', 'completed'])
            ->get(['start_time', 'end_time'])
            ->map(fn ($app) => [
                'start' => Carbon::parse("{$targetDate->toDateString()} {$app->start_time}", $timezone),
                'end'   => Carbon::parse("{$targetDate->toDateString()} {$app->end_time}", $timezone),
            ]);

        $slots = [];
        $cursor = $openTime->copy();
        $duration = $service->duration_minutes;

        while ($cursor->copy()->addMinutes($duration)->lte($closeTime)) {
            $slotStart = $cursor->copy();
            $slotEnd = $cursor->copy()->addMinutes($duration);

            $isPastToday = $targetDate->isToday() && $slotStart->lte($now->copy()->addMinutes(15));

            $overlaps = $appointments->contains(
                fn ($app) => $slotStart->lt($app['end']) && $slotEnd->gt($app['start'])
            );

            if (! $isPastToday && ! $overlaps) {
                $slots[] = $slotStart->format('H:i');
            }

            $cursor->addMinutes($stepMinutes);
        }

        return $slots;
    }
}