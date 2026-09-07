<?php

namespace App\Services;

use App\Models\GradeLevel;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class PlacementAttemptTokenService
{
    private const TTL_MINUTES = 60; // Token valable 1h pour passer le test

    /**
     * Crée un token pour une tentative de test de positionnement
     */
    public function createAttemptToken(GradeLevel $gradeLevel, array $assessments): string
    {
        $token = Str::random(64);
        $payload = [
            'grade_level_id' => $gradeLevel->id,
            'assessments' => $assessments,
            'created_at' => now()->toIso8601String(),
        ];

        Cache::put("placement_attempt:{$token}", $payload, now()->addMinutes(self::TTL_MINUTES));

        return $token;
    }

    /**
     * Récupère et valide le token pour la page de test
     */
    public function getAttemptData(string $token): ?array
    {
        return Cache::get("placement_attempt:{$token}");
    }

    /**
     * Consomme le token à la fin du test (évaluation)
     * Retourne les données si valide, supprime le token
     */
    public function consumeAttemptToken(string $token): ?array
    {
        $data = Cache::pull("placement_attempt:{$token}");

        if (! $data) {
            return null;
        }

        return $data;
    }

    /**
     * Crée un token de résultat après évaluation
     */
    public function createResultToken(array $results): string
    {
        $token = Str::random(64);
        $payload = [
            'results' => $results,
            'created_at' => now()->toIso8601String(),
        ];

        Cache::put("placement_result:{$token}", $payload, now()->addHours(24));

        return $token;
    }

    /**
     * Consomme le token de résultat lors de l'inscription
     */
    public function consumeResultToken(string $token): ?array
    {
        return Cache::pull("placement_result:{$token}");
    }
}
