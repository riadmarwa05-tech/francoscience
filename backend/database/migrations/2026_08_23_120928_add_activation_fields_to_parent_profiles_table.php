<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parent_profiles', function (Blueprint $table) {
            // Appel admin
            $table->timestamp('called_at')->nullable()->after('preferred_contact_channel');
            $table->text('call_notes')->nullable()->after('called_at');
            $table->unsignedSmallInteger('call_duration_minutes')->nullable()->after('call_notes');

            // Invitation
            $table->string('activation_token')->nullable()->after('call_duration_minutes');
            $table->timestamp('token_expires_at')->nullable()->after('activation_token');
            $table->timestamp('invited_at')->nullable()->after('token_expires_at');
            $table->timestamp('email_verified_at')->nullable()->after('invited_at');

            // Offre & paiement
            $table->foreignId('offer_id')->nullable()->constrained('subscription_plans')->nullOnDelete()->after('email_verified_at');
            $table->string('payment_proof_path')->nullable()->after('offer_id');
            $table->timestamp('payment_submitted_at')->nullable()->after('payment_proof_path');
            $table->timestamp('payment_verified_at')->nullable()->after('payment_submitted_at');

            // Code élève
            $table->string('student_access_code')->nullable()->after('payment_verified_at');
            $table->timestamp('code_regenerated_at')->nullable()->after('student_access_code');

            // Status parent_profile
            $table->string('status')->default('pending')->after('code_regenerated_at');
        });
    }

    public function down(): void
    {
        Schema::table('parent_profiles', function (Blueprint $table) {
            $table->dropConstrainedForeignId('offer_id');
            $table->dropColumn([
                'called_at', 'call_notes', 'call_duration_minutes',
                'activation_token', 'token_expires_at', 'invited_at', 'email_verified_at',
                'offer_id', 'payment_proof_path', 'payment_submitted_at', 'payment_verified_at',
                'student_access_code', 'code_regenerated_at', 'status',
            ]);
        });
    }
};
