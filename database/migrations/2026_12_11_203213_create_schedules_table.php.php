<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('day_of_week'); // 0 = Domingo ... 6 = Sábado
            $table->time('start_time')->nullable();       // Ej: 09:00:00
            $table->time('end_time')->nullable();         // Ej: 18:00:00
            $table->boolean('is_closed')->default(false);
            $table->timestamps();

            // Evita duplicar el mismo día para un mismo negocio
            $table->unique(['business_id', 'day_of_week']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};