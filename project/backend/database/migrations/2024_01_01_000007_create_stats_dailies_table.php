<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('stats_dailies', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->integer('total_leads')->default(0);
            $table->decimal('total_sales', 10, 2)->default(0);
            $table->integer('conversions')->default(0);
            $table->timestamps();

            // Indexes for performance
            $table->index('date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stats_dailies');
    }
};
