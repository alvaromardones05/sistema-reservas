<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function store(Request $request)
    {
        $business = $request->user()->businesses()->firstOrFail();

        $validated = $request->validate([
            'name'             => ['required', 'string', 'max:120'],
            'description'      => ['nullable', 'string', 'max:500'],
            'duration_minutes' => ['required', 'integer', 'min:10', 'max:480'],
            'price'            => ['required', 'numeric', 'min:0'],
        ]);

        $business->services()->create([
            ...$validated,
            'is_active' => true,
        ]);

        return back();
    }

    public function toggle(Request $request, Service $service)
    {
        $business = $request->user()->businesses()->firstOrFail();
        abort_unless($service->business_id === $business->id, 403);

        $service->update([
            'is_active' => ! $service->is_active,
        ]);

        return back();
    }

    public function destroy(Request $request, Service $service)
    {
        $business = $request->user()->businesses()->firstOrFail();
        abort_unless($service->business_id === $business->id, 403);

        // Si ya tiene citas históricas asociadas, lo desactivamos en vez de romper la integridad
        if ($service->appointments()->exists()) {
            $service->update(['is_active' => false]);
        } else {
            $service->delete();
        }

        return back();
    }
}