<?php

namespace App\Features\PlacementTest\Services;

use App\Features\PlacementTest\Models\PlacementQuestion;
use App\Features\PlacementTest\Models\PlacementTest;
use Illuminate\Support\Facades\DB;

/**
 * Admin service for managing placement test questions.
 * Separated from lesson quiz question service.
 */
class PlacementQuestionService
{
    /**
     * Create a question (QCM or true/false) and its options on a placement test.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(PlacementTest $placementTest, array $data): PlacementQuestion
    {
        $question = $placementTest->questions()->create([
            'question_type' => $data['question_type'],
            'prompt_fr' => $data['prompt_fr'],
            'prompt_ar' => $data['prompt_ar'] ?? null,
            'points' => $data['points'] ?? 1,
            'display_order' => (int) $placementTest->questions()->max('display_order') + 1,
        ]);

        $this->syncOptions($question, $data);

        return $question->load('options');
    }

    /**
     * Update a question; options are replaced only when provided.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(PlacementQuestion $question, array $data): PlacementQuestion
    {
        $question->update([
            'question_type' => $data['question_type'] ?? $question->question_type,
            'prompt_fr' => $data['prompt_fr'] ?? $question->prompt_fr,
            'prompt_ar' => $data['prompt_ar'] ?? $question->prompt_ar,
            'points' => $data['points'] ?? $question->points,
        ]);

        if (isset($data['options']) || isset($data['is_true'])) {
            $this->syncOptions($question, $data);
        }

        return $question->load('options');
    }

    /**
     * Replace all options of a question (true/false generates Vrai/Faux).
     *
     * @param  array<string, mixed>  $data
     */
    private function syncOptions(PlacementQuestion $question, array $data): void
    {
        $question->options()->delete();

        $options = $data['question_type'] === 'true_false'
            ? [
                ['option_text_fr' => 'Vrai', 'option_text_ar' => 'صحيح', 'is_correct' => (bool) $data['is_true']],
                ['option_text_fr' => 'Faux', 'option_text_ar' => 'خطأ', 'is_correct' => ! (bool) $data['is_true']],
            ]
            : $data['options'];

        foreach ($options as $index => $option) {
            $question->options()->create([
                'option_text_fr' => $option['option_text_fr'],
                'option_text_ar' => $option['option_text_ar'] ?? null,
                'is_correct' => (bool) $option['is_correct'],
                'display_order' => $index + 1,
            ]);
        }
    }
}