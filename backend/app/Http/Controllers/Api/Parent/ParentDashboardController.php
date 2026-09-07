<?php

namespace App\Http\Controllers\Api\Parent;

use App\Http\Controllers\Controller;
use App\Http\Requests\Parent\ChooseOfferRequest;
use App\Models\SubscriptionPlan;
use App\Services\ParentOfferService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ParentDashboardController extends Controller
{
    public function __construct(
        private readonly ParentOfferService $offerService,
    ) {}

    /**
     * Dashboard parent : offres disponibles, élèves, abonnements
     */
    public function index(Request $request): JsonResponse
    {
        $parent = $request->user()->parentProfile;

        if (! $parent) {
            return response()->json([
                'message' => 'Profil parent non trouvé.',
            ], 404);
        }

        $offers = SubscriptionPlan::where('is_active', true)
            ->orderBy('price_amount')
            ->get(['id', 'code', 'name_fr', 'name_ar', 'price_amount', 'currency_code', 'duration_days', 'max_students']);

        $students = $parent->students()
            ->with(['enrollments.program'])
            ->get();

        $subscriptions = $parent->subscriptions()
            ->with(['plan', 'paymentProofs'])
            ->get();

        return response()->json([
            'data' => [
                'parent' => [
                    'user_status' => $request->user()->status->value,
                ],
                'subscriptions' => $subscriptions,
                'offers' => $offers,
                'students' => $students,
            ],
        ]);
    }

    /**
     * Parent choisit une offre et soumet le justificatif
     */
    public function chooseOffer(ChooseOfferRequest $request): JsonResponse
    {
        $parent = $request->user()->parentProfile;

        if (! $parent) {
            return response()->json([
                'message' => 'Profil parent non trouvé.',
            ], 404);
        }

        try {
            $this->offerService->submitOfferChoice(
                $parent,
                $request->offer_id,
                $request->file('payment_proof'),
            );

            return response()->json([
                'message' => 'Offre choisie et justificatif envoyé. En attente de validation par notre équipe.',
            ]);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        } catch (\Throwable $e) {
            Log::error('Erreur choix offre', [
                'parent_id' => $parent->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Une erreur est survenue.',
            ], 500);
        }
    }
}
