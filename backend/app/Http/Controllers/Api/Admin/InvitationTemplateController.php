<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreInvitationTemplateRequest;
use App\Http\Requests\Admin\UpdateInvitationTemplateRequest;
use App\Models\InvitationTemplate;
use Illuminate\Http\JsonResponse;

class InvitationTemplateController extends Controller
{
    /**
     * Liste tous les modèles d'invitation.
     */
    public function index(): JsonResponse
    {
        $templates = InvitationTemplate::orderBy('created_at', 'desc')->get();

        return response()->json(['data' => $templates]);
    }

    /**
     * Crée un nouveau modèle d'invitation.
     */
    public function store(StoreInvitationTemplateRequest $request): JsonResponse
    {
        $data = $request->validated();

        $template = InvitationTemplate::create($data);

        return response()->json([
            'message' => 'Modèle créé avec succès.',
            'data' => $template,
        ], 201);
    }

    /**
     * Affiche un modèle d'invitation.
     */
    public function show(InvitationTemplate $invitationTemplate): JsonResponse
    {
        return response()->json(['data' => $invitationTemplate]);
    }

    /**
     * Met à jour un modèle d'invitation.
     */
    public function update(UpdateInvitationTemplateRequest $request, InvitationTemplate $invitationTemplate): JsonResponse
    {
        $data = $request->validated();

        $invitationTemplate->update($data);

        return response()->json([
            'message' => 'Modèle mis à jour avec succès.',
            'data' => $invitationTemplate->fresh(),
        ]);
    }

    /**
     * Supprime un modèle d'invitation.
     */
    public function destroy(InvitationTemplate $invitationTemplate): JsonResponse
    {
        $invitationTemplate->delete();

        return response()->json([
            'message' => 'Modèle supprimé avec succès.',
        ]);
    }
}
