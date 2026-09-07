<?php

namespace App\Services;

use App\Enums\StudentProfileStatus;
use App\Enums\UserStatus;
use App\Models\ParentProfile;
use App\Models\PaymentProof;
use App\Models\StudentProfile;
use App\Models\StudentProgramEnrollment;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Notifications\PaymentApprovedNotification;
use App\Notifications\PaymentRejectedNotification;
use App\Notifications\PaymentSubmittedNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ParentOfferService
{
    /**
     * Parent choisit une offre et soumet le justificatif de paiement.
     * Creates a Subscription (pending) + PaymentProof (submitted).
     * Subscription passe en 'under_review' pour signaler à l'admin.
     */
    public function submitOfferChoice(ParentProfile $parent, int $planId, $paymentProofFile): void
    {
        $plan = SubscriptionPlan::findOrFail($planId);

        if (! $plan->is_active) {
            throw new \InvalidArgumentException('Cette offre n\'est plus disponible.');
        }

        $path = $paymentProofFile->store('payments', 'public');
        $mime = $paymentProofFile->getMimeType() ?? 'application/octet-stream';

        DB::transaction(function () use ($parent, $plan, $path, $mime) {
            // 1. Create subscription
            $subscription = Subscription::create([
                'parent_profile_id' => $parent->id,
                'subscription_plan_id' => $plan->id,
                'status' => 'pending',
            ]);

            // 2. Attach students to the subscription
            $studentIds = $parent->students()->pluck('id');
            $subscription->students()->attach($studentIds);

            // 3. Create payment proof
            PaymentProof::create([
                'subscription_id' => $subscription->id,
                'submitted_by_user_id' => $parent->user_id,
                'claimed_amount' => $plan->price_amount,
                'currency_code' => $plan->currency_code,
                'storage_disk' => 'public',
                'storage_path' => $path,
                'mime_type' => $mime,
                'status' => 'submitted',
                'submitted_at' => now(),
            ]);

            // 4. Subscription passe en 'under_review' pour l'admin
            $subscription->update(['status' => 'under_review']);
        });

        // Notifie les admins (queued)
        $this->notifyAdminsPaymentSubmitted($parent);

        Log::info('Offre choisie et justificatif soumis', [
            'parent_id' => $parent->id,
            'plan_id' => $plan->id,
        ]);
    }

    /**
     * Admin valide ou rejette le paiement pour un abonnement donné.
     */
    public function verifyPayment(Subscription $subscription, bool $approved, ?string $rejectionReason = null): void
    {
        if ($approved) {
            $this->approvePayment($subscription);
        } else {
            $this->rejectPayment($subscription, $rejectionReason);
        }
    }

    private function approvePayment(Subscription $subscription): void
    {
        $plan = $subscription->plan;

        if (! $plan) {
            throw new \InvalidArgumentException('Aucun plan associé à cet abonnement.');
        }

        DB::transaction(function () use ($subscription, $plan) {
            // 1. Approve subscription
            $subscription->update([
                'status' => 'active',
                'activated_at' => now(),
                'activated_by_user_id' => request()->user()?->id,
                'starts_at' => now(),
                'ends_at' => now()->addDays($plan->duration_days),
            ]);

            // 2. Approve payment proof
            $subscription->paymentProofs()
                ->where('status', 'submitted')
                ->update([
                    'status' => 'approved',
                    'reviewed_by_user_id' => request()->user()?->id,
                    'reviewed_at' => now(),
                ]);

            // 3. Create enrollments for each student attached to this subscription
            // et activer les StudentProfile
            foreach ($subscription->students as $student) {
                StudentProgramEnrollment::create([
                    'student_profile_id' => $student->id,
                    'program_id' => 1, // Programme par défaut, à configurer
                    'subscription_id' => $subscription->id,
                    'status' => 'active',
                    'started_at' => now(),
                ]);

                // Activer le StudentProfile
                $student->update(['status' => StudentProfileStatus::Active]);
            }
        });

        // Notifie le parent (queued)
        try {
            $subscription->parentProfile->user->notify(
                new PaymentApprovedNotification($subscription->plan->name_fr, config('app.frontend_url').'/parent/dashboard')
            );
        } catch (\Throwable $e) {
            Log::warning('Failed to send payment approved notification', ['error' => $e->getMessage()]);
        }

        Log::info('Paiement validé, inscriptions créées, élèves activés', [
            'subscription_id' => $subscription->id,
        ]);
    }

    private function rejectPayment(Subscription $subscription, ?string $reason): void
    {
        DB::transaction(function () use ($subscription, $reason) {
            $subscription->update([
                'status' => 'rejected',
                'rejection_reason' => $reason,
            ]);

            $subscription->paymentProofs()
                ->where('status', 'submitted')
                ->update([
                    'status' => 'rejected',
                    'reviewed_by_user_id' => request()->user()?->id,
                    'review_notes' => $reason,
                    'reviewed_at' => now(),
                ]);

            // Les étudiants restent 'inactive' (déjà le cas par défaut)
        });

        // Notifie le parent du rejet (queued)
        try {
            $subscription->parentProfile->user->notify(
                new PaymentRejectedNotification($subscription->plan->name_fr, $reason, config('app.frontend_url').'/parent/dashboard')
            );
        } catch (\Throwable $e) {
            Log::warning('Failed to send payment rejected notification', ['error' => $e->getMessage()]);
        }

        Log::info('Paiement rejeté', [
            'subscription_id' => $subscription->id,
            'reason' => $reason,
        ]);
    }

    private function notifyAdminsPaymentSubmitted(ParentProfile $parent): void
    {
        try {
            $admins = User::whereHas('roles', function ($q) {
                $q->where('code', 'admin');
            })
                ->where('status', UserStatus::Active)
                ->get();

            foreach ($admins as $admin) {
                $admin->notify(new PaymentSubmittedNotification($parent->user->first_name.' '.$parent->user->last_name, $parent->subscriptions->last()?->plan->name_fr ?? 'Inconnu', $parent->subscriptions->last()?->id ?? 0));
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to notify admins of payment', ['error' => $e->getMessage()]);
        }
    }
}
