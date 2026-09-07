<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreInvitationRequest;
use App\Models\AccountInvitation;
use App\Models\ParentProfile;
use App\Models\Role;
use App\Models\User;
use App\Services\ParentInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class InvitationController extends Controller
{
    public function __construct(private readonly ParentInvitationService $invitationService) {}

    /**
     * Liste l'historique des invitations envoyées.
     */
    public function index(Request $request): JsonResponse
    {
        $query = AccountInvitation::with(['user', 'createdBy'])
            ->orderBy('created_at', 'desc');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('destination', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($q2) use ($search) {
                        $q2->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $invitations = $query->paginate(20);

        return response()->json($invitations);
    }

    /**
     * Store a new invitation (creates user with status 'invited' and a token).
     * Supports template-based and custom invitations.
     */
    public function store(StoreInvitationRequest $request): JsonResponse
    {
        $data = $request->validated();

        try {
            $parent = DB::transaction(function () use ($data, $request): ParentProfile {
                // Find user by email or phone, or create new
                $userQuery = User::query();
                if (!empty($data['email'])) {
                    $userQuery->where('email', $data['email']);
                } elseif (!empty($data['phone'])) {
                    $userQuery->where('phone', $data['phone']);
                }
                
                $user = $userQuery->first();

                if ($user) {
                    if ($user->status === UserStatus::Active->value) {
                        abort(422, 'Cet utilisateur est déjà actif.');
                    }
                } else {
                    $user = User::create([
                        'first_name' => $data['first_name'],
                        'email' => $data['email'] ?? null,
                        'phone' => $data['phone'] ?? null,
                        'password' => Hash::make(Str::random(16)),
                        'status' => UserStatus::Pending->value,
                    ]);

                    $role = Role::where('code', $data['role'])->first();
                    if ($role !== null) {
                        $user->roles()->attach($role->id, ['assigned_by_user_id' => $request->user()->id]);
                    }
                }

                $parent = $user->parentProfile;
                if (!$parent) {
                    $parent = ParentProfile::create([
                        'user_id' => $user->id,
                        'preferred_contact_channel' => $data['email'] !== null ? 'email' : 'phone',
                    ]);
                }

                return $parent;
            });

            // Determine channel
            $deliveryChannel = $data['delivery_channel'] ?? 'email';
            $channels = [$deliveryChannel];

            // Fallback: if no email and channel is email, try whatsapp
            if ($deliveryChannel === 'email' && empty($data['email'])) {
                $channels = ['whatsapp'];
            }

            $link = $this->invitationService->sendInvitation(
                $parent,
                $channels,
                $data['template_id'] ?? null,
                $data['custom_subject'] ?? null,
                $data['custom_body'] ?? null,
            );

            return response()->json([
                'message' => 'Invitation créée et envoyée avec succès.',
                'link' => $link,
            ], 201);
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => 'Une erreur est survenue lors de la création de l\'invitation.'], 500);
        }
    }
}
