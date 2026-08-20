<?php

use App\Enums\RoleCode;
use App\Enums\UserStatus;
use App\Models\Assessment;
use App\Models\AssessmentOption;
use App\Models\AssessmentQuestion;
use App\Models\GradeLevel;
use App\Models\Role;
use App\Models\Subject;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\getJson;
use function Pest\Laravel\postJson;

beforeEach(function () {
    Role::firstOrCreate(['code' => RoleCode::Parent->value], ['name' => 'Parent']);
    Role::firstOrCreate(['code' => RoleCode::Admin->value], ['name' => 'Admin']);

    $this->gradeLevel = GradeLevel::create([
        'code' => '1AC',
        'name_ar' => 'الأولى إعدادي',
        'name_fr' => '1ère année collège',
        'sort_order' => 10,
    ]);

    $this->subject = Subject::create([
        'code' => 'MATH',
        'name_ar' => 'الرياضيات',
        'name_fr' => 'Mathématiques',
        'sort_order' => 10,
    ]);
});

function makePlacementAssessment(GradeLevel $gradeLevel, Subject $subject): Assessment
{
    $assessment = Assessment::create([
        'title_fr' => 'Test de positionnement — Mathématiques',
        'title_ar' => 'اختبار تحديد المستوى — الرياضيات',
        'assessment_type' => 'placement',
        'grade_level_id' => $gradeLevel->id,
        'subject_id' => $subject->id,
        'is_published' => true,
    ]);

    $question = AssessmentQuestion::create([
        'assessment_id' => $assessment->id,
        'question_type' => 'single_choice',
        'prompt_fr' => 'Q1',
        'points' => 1,
        'display_order' => 1,
    ]);

    AssessmentOption::create(['question_id' => $question->id, 'option_text_fr' => 'Correct', 'is_correct' => true, 'display_order' => 1]);
    AssessmentOption::create(['question_id' => $question->id, 'option_text_fr' => 'Faux', 'is_correct' => false, 'display_order' => 2]);

    return $assessment->load('questions.options');
}

it('lists the active grade levels for the placement test', function () {
    getJson('/api/public/grade-levels')
        ->assertOk()
        ->assertJsonPath('data.0.id', $this->gradeLevel->id)
        ->assertJsonPath('data.0.code', '1AC');
});

it('exposes the placement test for a level without the answer key', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();

    $response = getJson("/api/public/placement/{$this->gradeLevel->id}");

    $response->assertOk()
        ->assertJsonPath('data.grade_level.code', '1AC')
        ->assertJsonPath('data.assessments.0.assessment_id', $assessment->id)
        ->assertJsonPath('data.assessments.0.questions.0.id', $question->id)
        ->assertJsonMissingPath('data.assessments.0.questions.0.options.0.is_correct');
});

it('evaluates per subject without persisting anything', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);

    postJson("/api/public/placement/{$this->gradeLevel->id}/evaluate", [
        'results' => [
            [
                'assessment_id' => $assessment->id,
                'answers' => [$question->id => $correctOption->id],
            ],
        ],
    ])->assertOk()
        ->assertJsonPath('data.results.0.score_percent', 100)
        ->assertJsonPath('data.results.0.result_level', 'level_3');
});

it('lets a visitor register and records one graded attempt per subject', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);

    $response = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'last_name' => 'Benali',
        'email' => 'karim@example.com',
        'phone' => '0660000000',
        'password' => 'secret123',
        'password_confirmation' => 'secret123',
        'student_first_name' => 'Yassine',
        'student_last_name' => 'Benali',
        'grade_level_id' => $this->gradeLevel->id,
        'results' => [
            [
                'assessment_id' => $assessment->id,
                'answers' => [$question->id => $correctOption->id],
            ],
        ],
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('user.status', UserStatus::PendingActivation->value);

    $this->assertDatabaseHas('assessment_attempts', [
        'assessment_id' => $assessment->id,
        'score_percent' => 100,
    ]);
});

it('shows the prospect in the admin CRM with its attempt', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);

    postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'last_name' => 'Benali',
        'email' => 'karim@example.com',
        'phone' => '0660000000',
        'password' => 'secret123',
        'password_confirmation' => 'secret123',
        'student_first_name' => 'Yassine',
        'student_last_name' => 'Benali',
        'grade_level_id' => $this->gradeLevel->id,
        'results' => [
            [
                'assessment_id' => $assessment->id,
                'answers' => [$question->id => $correctOption->id],
            ],
        ],
    ])->assertStatus(201);

    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->getJson('/api/v1/admin/prospects')
        ->assertOk()
        ->assertJsonPath('data.0.parent_name', 'Karim Benali')
        ->assertJsonPath('data.0.score_percent', 100);
});

it('rejects a non-admin on the CRM', function () {
    $parent = User::factory()->create(['status' => UserStatus::PendingActivation->value]);
    $parent->roles()->attach(Role::where('code', RoleCode::Parent->value)->first()->id);

    actingAs($parent, 'sanctum')
        ->getJson('/api/v1/admin/prospects')
        ->assertForbidden();
});

it('lets the admin author a placement test for a level and subject', function () {
    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    $create = actingAs($admin, 'sanctum')
        ->postJson('/api/v1/admin/assessments', [
            'grade_level_id' => $this->gradeLevel->id,
            'subject_id' => $this->subject->id,
        ])
        ->assertStatus(201);

    $assessmentId = $create->json('assessment.id');

    actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/assessments/{$assessmentId}/questions", [
            'question_type' => 'true_false',
            'prompt_fr' => 'Une unité est une référence de mesure.',
            'is_true' => true,
            'points' => 1,
        ])
        ->assertStatus(201)
        ->assertJsonCount(2, 'question.options')
        ->assertJsonPath('question.options.0.option_text_fr', 'Vrai')
        ->assertJsonPath('question.options.0.is_correct', true);
});

it('exposes the full attempt detail of a prospect per subject', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);

    $registered = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'last_name' => 'Benali',
        'email' => 'karim@example.com',
        'phone' => '0660000000',
        'password' => 'secret123',
        'password_confirmation' => 'secret123',
        'student_first_name' => 'Yassine',
        'student_last_name' => 'Benali',
        'grade_level_id' => $this->gradeLevel->id,
        'results' => [
            [
                'assessment_id' => $assessment->id,
                'answers' => [$question->id => $correctOption->id],
            ],
        ],
    ])->assertStatus(201);

    $userId = $registered->json('user.id');

    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->getJson("/api/v1/admin/prospects/{$userId}/attempts")
        ->assertOk()
        ->assertJsonPath('data.parent_name', 'Karim Benali')
        ->assertJsonPath('data.student_name', 'Yassine Benali')
        ->assertJsonPath('data.attempts.0.subject.code', 'MATH')
        ->assertJsonPath('data.attempts.0.score_percent', 100)
        ->assertJsonPath('data.attempts.0.questions.0.prompt_fr', 'Q1')
        ->assertJsonPath('data.attempts.0.questions.0.is_correct', true)
        ->assertJsonPath('data.attempts.0.questions.0.options.0.option_text_fr', 'Correct');
});

it('lists the enrollments for the déroulement page', function () {
    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->getJson('/api/v1/admin/enrollments')
        ->assertOk()
        ->assertJsonStructure(['data', 'meta']);
});
