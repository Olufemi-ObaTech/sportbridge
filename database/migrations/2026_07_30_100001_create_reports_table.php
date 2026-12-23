<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reporter_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('reported_user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('reason', ['fraud_or_payment_request', 'fake_profile', 'harassment', 'inappropriate_content', 'other']);
            $table->text('details')->nullable();
            $table->enum('status', ['pending', 'dismissed', 'actioned'])->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            // Plain (non-unique) index: the reporter/target/status triple can
            // legitimately repeat over time (report -> dismissed -> re-report
            // -> dismissed again), and ReportService::markActioned() bulk-updates
            // several rows to the same status at once - a unique index on the
            // triple turns those into SQL violations. The "one OPEN report per
            // reporter/target pair" rule is enforced in ReportController::store
            // instead, which is where a duplicate should actually be caught.
            $table->index(['reporter_id', 'reported_user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
