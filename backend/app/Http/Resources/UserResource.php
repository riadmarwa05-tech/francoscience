<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'public_id' => $this->public_id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'email' => $this->email,
            'phone' => $this->phone,
            'status' => $this->status,
            'roles' => RoleResource::collection($this->whenLoaded('roles')),
            'parent_profile' => $this->whenLoaded('parentProfile', function () {
                return [
                    'id' => $this->parentProfile->id,
                    'status' => $this->parentProfile->status->value ?? null,
                ];
            }),
            'created_at' => $this->created_at,
        ];
    }
}
