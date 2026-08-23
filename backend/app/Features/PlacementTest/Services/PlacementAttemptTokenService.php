<?php

namespace App\Features\PlacementTest\Services;

use App\Models\GradeLevel;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use JsonException;
use Throwable;

class PlacementAttemptTokenService
{
    private const EXPIRATION_MINUTES = 30;

    /**
     * @param  array<int, array{assessment_id: int, question_ids: array<int, int>}>  $assessments
     */
    public function createAttemptToken(GradeLevel $gradeLevel, array $assessments): string
    {
        return $this->encrypt([
            'type' => 'placement_attempt',
            'grade_level_id' => $gradeLevel->id,
            'assessments' => $assessments,
            'expires_at' => now()->addMinutes(self::EXPIRATION_MINUTES)->getTimestamp(),
        ]);
    }

    /**
     * @return array<int, array{assessment_id: int, question_ids: array<int, int>}>
     */
    public function attemptAssessments(string $token, GradeLevel $gradeLevel): array
    {
        $payload = $this->decrypt($token, 'placement_attempt', $gradeLevel);

        return $payload['assessments'];
    }

    /**
     * @param  array<int, array{assessment_id: int, answers: array<int, int>, question_ids: array<int, int>}>  $results
     */
    public function createRegistrationToken(GradeLevel $gradeLevel, array $results): string
    {
        return $this->encrypt([
            'type' => 'placement_registration',
            'grade_level_id' => $gradeLevel->id,
            'results' => $results,
            'expires_at' => now()->addMinutes(self::EXPIRATION_MINUTES)->getTimestamp(),
        ]);
    }

    /**
     * @return array<int, array{assessment_id: int, answers: array<int, int>, question_ids: array<int, int>}>
     */
    public function consumeRegistrationToken(string $token, GradeLevel $gradeLevel): array
    {
        $payload = $this->decrypt($token, 'placement_registration', $gradeLevel);
        $cacheKey = 'placement-registration:'.hash('sha256', $token);
        $secondsUntilExpiration = max(1, $payload['expires_at'] - now()->getTimestamp());

        if (! Cache::add($cacheKey, true, now()->addSeconds($secondsUntilExpiration))) {
            throw new \InvalidArgumentException('Ce résultat de positionnement a déjà été utilisé.');
        }

        return $payload['results'];
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function encrypt(array $payload): string
    {
        try {
            return Crypt::encryptString(json_encode($payload, JSON_THROW_ON_ERROR));
        } catch (JsonException $exception) {
            throw new \RuntimeException('Impossible de préparer la tentative de positionnement.', previous: $exception);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function decrypt(string $token, string $expectedType, GradeLevel $gradeLevel): array
    {
        try {
            $payload = json_decode(Crypt::decryptString($token), true, flags: JSON_THROW_ON_ERROR);
        } catch (Throwable $exception) {
            throw new \InvalidArgumentException('La tentative de positionnement est invalide.', previous: $exception);
        }

        if (
            ! is_array($payload)
            || ($payload['type'] ?? null) !== $expectedType
            || ($payload['grade_level_id'] ?? null) !== $gradeLevel->id
            || ! is_int($payload['expires_at'] ?? null)
            || $payload['expires_at'] < now()->getTimestamp()
        ) {
            throw new \InvalidArgumentException('La tentative de positionnement a expiré ou ne correspond pas au niveau choisi.');
        }

        return $payload;
    }
}
