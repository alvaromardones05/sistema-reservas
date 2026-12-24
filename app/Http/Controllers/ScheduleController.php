<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    public function edit(Request $request)
    {
        $business = $request->user()->businesses()->firstOrFail();

        // Garantizar que existan los 7 días (0 = Domingo ... 6 = Sábado)
        for ($day = 0; $day <= 6; $day++) {
            $business->schedules()->firstOrCreate(
                ['day_of_week' => $day],
                ['start_time' => '09:00', 'end_time' => '18:00', 'is_closed' => $day === 0]
            );
        }

        return Inertia::render('Dashboard/Settings', [
            'business'  => $business,
            'services'  => $business->services()->orderBy('id')->get(),
            'schedules' => $business->schedules()->orderBy('day_of_week')->get(),
        ]);
    }

    public function update(Request $request)
    {
        $business = $request->user()->businesses()->firstOrFail();

        $validated = $request->validate([
            'schedules'               => ['required', 'array', 'size:7'],
            'schedules.*.day_of_week' => ['required', 'integer', 'between:0,6'],
            'schedules.*.is_closed'   => ['required', 'boolean'],
            'schedules.*.start_time'  => ['nullable', 'date_format:H:i'],
            'schedules.*.end_time'    => ['nullable', 'date_format:H:i', 'after:schedules.*.start_time'],
        ]);

        foreach ($validated['schedules'] as $item) {
            $business->schedules()
                ->where('day_of_week', $item['day_of_week'])
                ->update([
                    'is_closed'  => $item['is_closed'],
                    'start_time' => $item['is_closed'] ? null : $item['start_time'],
                    'end_time'   => $item['is_closed'] ? null : $item['end_time'],
                ]);
        }

        return back();
    }
}