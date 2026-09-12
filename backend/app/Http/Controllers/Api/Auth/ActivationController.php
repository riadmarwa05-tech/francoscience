<?php

namespace App\Http\Controllers\Api\Auth;

use App\Enums\ParentProfileStatus;
use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ActivateAccountRequest;
use App\Http\Resources\UserResource;
use App\Services\ParentInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class ActivationController extends Controller
{
    public function __construct(
        private readonly ParentInvitationService $invitationService,
    ) {}

    public function checkToken(string $token): JsonResponse
    {
        $invitation = $this->invitationService->getInvitationFromToken($token);

        return response()->json([
            'valid' => $invitation !== null,
            'email' => $invitation?->user?->email,
        ]);
    }

    public function activate(ActivateAccountRequest $request): JsonResponse
    {
        $data = $request->validated();

        $invitation = $this->invitationService->getInvitationFromToken($data['token']);
        if ($invitation === null || $invitation->user?->email !== $data['email']) {
            return response()->json(['message' => 'Le lien d’activation est invalide ou expiré.'], 422);
        }

        $user = DB::transaction(function () use ($data, $invitation) {
            $user = $invitation->user;
            $user->update([
                'password' => Hash::make($data['password']),
                'status' => UserStatus::Active,
            ]);
            $user->parentProfile?->update(['status' => ParentProfileStatus::Active]);
            $invitation->update(['status' => 'accepted', 'accepted_at' => now()]);

            return $user;
        });

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Compte activé avec succès.',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'redirect' => '/parent/dashboard',
            'user' => new UserResource($user->load('roles', 'parentProfile')),
        ]);
    }
}
