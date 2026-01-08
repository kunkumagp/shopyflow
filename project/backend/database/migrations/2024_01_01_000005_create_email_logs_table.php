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
        Schema::create('email_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained()->onDelete('cascade');
            $table->string('type'); // e.g., 'welcome', 'nurture', 'thank_you', 're_engagement'
            $table->boolean('opened')->default(false);
            $table->timestamp('sent_at');
            $table->timestamps();

            // Indexes for performance
            $table->index('lead_id');
            $table->index('type');
            $table->index('opened');
            $table->index('sent_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_logs');
    }
};
