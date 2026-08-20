<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreInvitationRequest;
use App\Models\AccountInvitation;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class InvitationController extends Controller
{
    /**
     * Store a new invitation (creates user with status 'invited' and a token).
     */
    public function store(StoreInvitationRequest $request): JsonResponse
    {
        $data = $request->validated();

        try {
            return DB::transaction(function () use ($data, $request): JsonResponse {
                $user = User::create([
                    'first_name' => $data['first_name'],
                    'email' => $data['email'] ?? null,
                    'phone' => $data['phone'] ?? null,
                    'password' => Hash::make(Str::random(16)),
                    'status' => UserStatus::Invited->value,
                ]);

                $role = Role::where('code', $data['role'])->first();
                if ($role !== null) {
                    $user->roles()->attach($role->id, ['assigned_by_user_id' => $request->user()->id]);
                }

                $token = Str::random(40);

                AccountInvitation::create([
                    'user_id' => $user->id,
                    'created_by_user_id' => $request->user()->id,
                    'delivery_channel' => $data['email'] !== null ? 'email' : 'phone',
                    'destination' => $data['email'] ?? $data['phone'],
                    'token_hash' => hash('sha256', $token),
                    'status' => 'pending',
                    'expires_at' => now()->addDays(7),
                ]);

                // En vrai : envoyer un SMS ou un e-mail contenant le lien.
                $link = config('app.frontend_url').'/auth/register?token='.$token;

                return response()->json([
                    'message' => 'Invitation créée avec succès',
                    'link' => $link,
                ], 201);
            });
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => 'Une erreur est survenue lors de la création de l\'invitation.'], 500);
        }
    }
}
