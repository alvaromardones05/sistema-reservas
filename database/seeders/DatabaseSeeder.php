<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Business;
use App\Models\Schedule;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Usuario dueño del negocio (para iniciar sesión en el panel)
        $owner = User::create([
            'name' => 'Carlos Mendoza',
            'email' => 'admin@barberia.test',
            'password' => Hash::make('password'),
        ]);

        // 2. Negocio principal
        $business = Business::create([
            'user_id' => $owner->id,
            'name' => 'Barbería & Estudio Norte',
            'slug' => 'barberia-norte',
            'description' => 'Cortes clásicos, perfilado de barba y cuidado capilar en el centro.',
            'phone' => '+56 9 8765 4321',
            'address' => 'Av. O’Higgins 450, Local 3',
            'timezone' => 'America/Santiago',
            'is_active' => true,
        ]);

        // 3. Servicios con distintas duraciones (clave para probar cálculo de bloques)
        $corte = Service::create([
            'business_id' => $business->id,
            'name' => 'Corte de Cabello',
            'description' => 'Corte tradicional o degradado con lavado incluido.',
            'duration_minutes' => 30,
            'price' => 12000,
            'is_active' => true,
        ]);

        $barba = Service::create([
            'business_id' => $business->id,
            'name' => 'Perfilado de Barba',
            'description' => 'Toalla caliente, navaja y aceites esenciales.',
            'duration_minutes' => 30,
            'price' => 8000,
            'is_active' => true,
        ]);

        $combo = Service::create([
            'business_id' => $business->id,
            'name' => 'Servicio Completo (Corte + Barba)',
            'description' => 'Atención integral de 1 hora.',
            'duration_minutes' => 60,
            'price' => 18000,
            'is_active' => true,
        ]);

        // 4. Horario semanal (0 = Domingo ... 6 = Sábado)
        $weeklyHours = [
            0 => ['is_closed' => true,  'start' => null,    'end' => null],    // Domingo cerrado
            1 => ['is_closed' => false, 'start' => '09:00', 'end' => '19:00'], // Lunes
            2 => ['is_closed' => false, 'start' => '09:00', 'end' => '19:00'], // Martes
            3 => ['is_closed' => false, 'start' => '09:00', 'end' => '19:00'], // Miércoles
            4 => ['is_closed' => false, 'start' => '09:00', 'end' => '19:00'], // Jueves
            5 => ['is_closed' => false, 'start' => '09:00', 'end' => '20:00'], // Viernes
            6 => ['is_closed' => false, 'start' => '10:00', 'end' => '15:00'], // Sábado
        ];

        foreach ($weeklyHours as $day => $hours) {
            Schedule::create([
                'business_id' => $business->id,
                'day_of_week' => $day,
                'start_time' => $hours['start'],
                'end_time' => $hours['end'],
                'is_closed' => $hours['is_closed'],
            ]);
        }

        // 5. Citas de prueba para el próximo lunes (evita caer en domingo)
        $nextWorkingDay = Carbon::tomorrow();
        if ($nextWorkingDay->isSunday()) {
            $nextWorkingDay->addDay();
        }

        Appointment::create([
            'business_id' => $business->id,
            'service_id' => $corte->id,
            'client_name' => 'Matías Rojas',
            'client_email' => 'matias@ejemplo.cl',
            'client_phone' => '+56 9 1122 3344',
            'date' => $nextWorkingDay->toDateString(),
            'start_time' => '10:00:00',
            'end_time' => '10:30:00',
            'status' => 'confirmed',
            'notes' => 'Corte degradado bajo.',
            'cancellation_token' => Str::random(40),
        ]);

        Appointment::create([
            'business_id' => $business->id,
            'service_id' => $combo->id,
            'client_name' => 'Diego Fuentes',
            'client_email' => 'diego@ejemplo.cl',
            'client_phone' => '+56 9 5566 7788',
            'date' => $nextWorkingDay->toDateString(),
            'start_time' => '11:30:00',
            'end_time' => '12:30:00',
            'status' => 'confirmed',
            'cancellation_token' => Str::random(40),
        ]);
    }
}