<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ActivateAccountRequest;
use App\Http\Resources\UserResource;
use App\Services\ParentActivationService;
use App\Services\ParentInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class ActivationController extends Controller
{
    public function __construct(
        private readonly ParentActivationService $activationService,
        private readonly ParentInvitationService $invitationService,
    ) {}

    /**
     * Active le compte parent via token d'invitation
     */
    public function activate(ActivateAccountRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Vérifie le token et récupère l'invitation
        $invitation = $this->invitationService->getInvitationFromToken($validated['token']);

        if (! $invitation) {
            return response()->json([
                'message' => 'Lien d\'activation invalide ou expiré.',
            ], 422);
        }

        $parent = $invitation->user->parentProfile;

        if (! $parent) {
            return response()->json([
                'message' => 'Profil parent non trouvé.',
            ], 404);
        }

        try {
            $user = $this->activationService->activate($parent, $validated['email'], $validated['password'], $invitation);

            // Génère le token d'accès pour le dashboard parent
            $token = $user->createToken('parent_dashboard')->plainTextToken;

            return response()->json([
                'message' => 'Compte activé avec succès ! Choisissez votre offre pour continuer.',
                'access_token' => $token,
                'token_type' => 'Bearer',
                'redirect' => '/parent/dashboard',
                'user' => new UserResource($user->load('roles', 'parentProfile')),
            ], 201);
        } catch (\InvalidArgumentException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        } catch (\Throwable $e) {
            Log::error('Erreur activation compte', [
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Une erreur est survenue lors de l\'activation.',
            ], 500);
        }
    }

    /**
     * Vérifie si un token d'invitation est valide (sans l'utiliser)
     */
    public function checkToken(string $token): JsonResponse
    {
        $isValid = $this->invitationService->isTokenValid($token);

        return response()->json([
            'valid' => $isValid,
        ]);
    }
}
