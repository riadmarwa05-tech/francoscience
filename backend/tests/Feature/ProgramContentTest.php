<?php

use App\Enums\RoleCode;
use App\Enums\UserStatus;
use App\Models\GradeLevel;
use App\Models\Lesson;
use App\Models\Program;
use App\Models\ProgramWeek;
use App\Models\Role;
use App\Models\Subject;
use App\Models\User;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    Role::firstOrCreate(['code' => RoleCode::Admin->value], ['name' => 'Admin']);
    Role::firstOrCreate(['code' => RoleCode::Parent->value], ['name' => 'Parent']);

    $this->admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $this->admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    $gradeLevel = GradeLevel::create(['code' => '1AC', 'name_ar' => 'الأولى إعدادي', 'name_fr' => '1ère année collège', 'sort_order' => 10]);
    $subject = Subject::create(['code' => 'MATH', 'name_ar' => 'الرياضيات', 'name_fr' => 'Mathématiques', 'sort_order' => 10]);

    $this->program = Program::create([
        'grade_level_id' => $gradeLevel->id,
        'subject_id' => $subject->id,
        'code' => 'MATH-1AC-TEST',
        'name_fr' => 'Maths 1AC',
        'name_ar' => 'رياضيات أولى إعدادي',
        'duration_weeks' => 5,
        'status' => 'draft',
    ]);

    $this->week = ProgramWeek::create([
        'program_id' => $this->program->id,
        'week_number' => 1,
        'title_fr' => 'Semaine 1',
        'title_ar' => 'الأسبوع الأول',
    ]);

    $this->lesson = Lesson::create([
        'program_week_id' => $this->week->id,
        'lesson_number' => 1,
        'title_fr' => 'Calculer',
        'title_ar' => 'احسب',
    ]);
});

function adminBasePath(object $test): string
{
    return "/api/v1/admin/programs/{$test->program->id}/weeks/{$test->week->id}/lessons/{$test->lesson->id}";
}

it('lets an admin create a bilingual learning item in a lesson', function () {
    $response = actingAs($this->admin, 'sanctum')
        ->postJson(adminBasePath($this).'/learning-items', [
            'item_type' => 'word',
            'french_text' => 'calculer',
            'arabic_translation' => 'يحسب',
            'arabic_explanation' => 'إنجاز العمليات المطلوبة.',
            'example_sentence_fr' => 'Calculez le périmètre.',
            'example_sentence_ar' => 'احسب المحيط.',
            'exercise_context_fr' => 'Opération précise.',
            'exercise_context_ar' => 'عملية محددة.',
        ]);

    $response->assertStatus(201)
        ->assertJsonPath('item_type', 'word')
        ->assertJsonPath('french_text', 'calculer')
        ->assertJsonPath('arabic_translation', 'يحسب');

    $this->assertDatabaseHas('lesson_learning_items', [
        'lesson_id' => $this->lesson->id,
        'display_order' => 1,
    ]);
});

it('lets an admin create a quiz with questions and options', function () {
    $base = adminBasePath($this);

    $quizResponse = actingAs($this->admin, 'sanctum')
        ->postJson($base.'/quizzes', [
            'title_fr' => 'Quiz calculer',
            'title_ar' => 'اختبار احسب',
        ]);

    $quizResponse->assertStatus(201);
    $quizId = $quizResponse->json('id');

    $questionResponse = actingAs($this->admin, 'sanctum')
        ->postJson("/api/v1/admin/quizzes/{$quizId}/questions", [
            'question_type' => 'single_choice',
            'prompt_fr' => 'Que signifie calculer ?',
            'prompt_ar' => 'ماذا يعني احسب؟',
            'points' => 1,
            'options' => [
                ['option_text_fr' => 'Faire une opération', 'is_correct' => true],
                ['option_text_fr' => 'Dessiner', 'is_correct' => false],
                ['option_text_fr' => 'Lire', 'is_correct' => false],
            ],
        ]);

    $questionResponse->assertStatus(201)
        ->assertJsonCount(3, 'options')
        ->assertJsonPath('options.0.is_correct', true);

    $this->assertDatabaseHas('assessments', ['id' => $quizId, 'assessment_type' => 'lesson_quiz']);
    $this->assertDatabaseHas('assessment_questions', ['assessment_id' => $quizId]);
    $this->assertDatabaseHas('assessment_options', ['is_correct' => true]);
});

it('exposes the full program tree through the show endpoint', function () {
    $base = adminBasePath($this);

    actingAs($this->admin, 'sanctum')
        ->postJson($base.'/learning-items', [
            'item_type' => 'sentence',
            'french_text' => 'Démontrez que AB = CD.',
            'arabic_translation' => 'أثبت أن AB = CD.',
        ])->assertStatus(201);

    actingAs($this->admin, 'sanctum')
        ->getJson("/api/v1/admin/programs/{$this->program->id}")
        ->assertOk()
        ->assertJsonPath('weeks.0.lessons.0.learning_items.0.french_text', 'Démontrez que AB = CD.');
});

it('rejects a non-admin from creating learning items', function () {
    $parent = User::factory()->create(['status' => UserStatus::PendingActivation->value]);
    $parent->roles()->attach(Role::where('code', RoleCode::Parent->value)->first()->id);

    actingAs($parent, 'sanctum')
        ->postJson(adminBasePath($this).'/learning-items', [
            'item_type' => 'word',
            'french_text' => 'x',
            'arabic_translation' => 'y',
        ])
        ->assertForbidden();
});

it('allows updating and deleting a learning item', function () {
    $base = adminBasePath($this);

    $created = actingAs($this->admin, 'sanctum')
        ->postJson($base.'/learning-items', [
            'item_type' => 'word',
            'french_text' => 'calculer',
            'arabic_translation' => 'يحسب',
        ])->json();

    actingAs($this->admin, 'sanctum')
        ->putJson("$base/learning-items/{$created['id']}", [
            'french_text' => 'démontrer',
            'arabic_translation' => 'يبرهن',
        ])
        ->assertOk()
        ->assertJsonPath('french_text', 'démontrer');

    actingAs($this->admin, 'sanctum')
        ->deleteJson("$base/learning-items/{$created['id']}")
        ->assertOk();

    $this->assertDatabaseMissing('learning_items', ['id' => $created['id']]);
});
