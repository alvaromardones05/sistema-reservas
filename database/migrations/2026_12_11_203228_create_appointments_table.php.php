<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->constrained()->restrictOnDelete();

            // Datos del cliente sin obligarlo a registrarse
            $table->string('client_name');
            $table->string('client_email');
            $table->string('client_phone', 30);

            // Fecha y rango horario de la reserva
            $table->date('date');
            $table->time('start_time');
            $table->time('end_time');

            // Estados: pending, confirmed, completed, cancelled, no_show
            $table->string('status', 20)->default('confirmed');
            $table->text('notes')->nullable();
            $table->string('cancellation_token', 64)->unique()->nullable();
            $table->timestamps();

            // Índice compuesto para acelerar las consultas de disponibilidad por día
            $table->index(['business_id', 'date', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};