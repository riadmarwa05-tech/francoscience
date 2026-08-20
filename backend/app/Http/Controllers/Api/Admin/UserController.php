<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Models\ParentProfile;
use App\Models\Role;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Display a listing of users.
     */
    public function index(): JsonResponse
    {
        $users = User::with(['roles', 'parentProfile', 'studentProfile'])->paginate(20);

        return response()->json($users);
    }

    /**
     * Store a newly created user (Admin creating account manually).
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $data = $request->validated();

        try {
            return DB::transaction(function () use ($data, $request): JsonResponse {
                $user = User::create([
                    'first_name' => $data['first_name'],
                    'last_name' => $data['last_name'] ?? null,
                    'email' => $data['email'] ?? null,
                    'phone' => $data['phone'] ?? null,
                    'password' => Hash::make($data['password']),
                    'status' => UserStatus::Active->value,
                ]);

                $role = Role::where('code', $data['role'])->first();
                if ($role !== null) {
                    $user->roles()->attach($role->id, ['assigned_by_user_id' => $request->user()->id]);
                }

                if ($data['role'] === 'parent') {
                    ParentProfile::create([
                        'user_id' => $user->id,
                        'preferred_contact_channel' => $data['email'] !== null ? 'email' : 'phone',
                    ]);
                } elseif ($data['role'] === 'student') {
                    StudentProfile::create([
                        'user_id' => $user->id,
                        'first_name' => $data['first_name'],
                        'last_name' => $data['last_name'] ?? null,
                        'status' => 'active',
                    ]);
                }

                return response()->json(['message' => 'Utilisateur créé avec succès', 'user' => $user], 201);
            });
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => 'Une erreur est survenue lors de la création de l\'utilisateur.'], 500);
        }
    }

    /**
     * Display the specified user.
     */
    public function show(User $user): JsonResponse
    {
        $user->load(['roles', 'parentProfile.students', 'studentProfile']);

        return response()->json($user);
    }
}
