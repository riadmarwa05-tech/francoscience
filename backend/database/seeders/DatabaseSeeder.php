<?php

namespace Database\Seeders;

use App\Enums\AssessmentType;
use App\Enums\ParentProfileStatus;
use App\Enums\RoleCode;
use App\Enums\UserStatus;
use App\Models\Assessment;
use App\Models\AssessmentOption;
use App\Models\GradeLevel;
use App\Models\InvitationTemplate;
use App\Models\LearningItem;
use App\Models\ParentProfile;
use App\Models\Program;
use App\Models\ProspectCall;
use App\Models\Role;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedRoles();
        $this->seedAdmin();
        $this->seedCatalog();
        $this->seedPlacementTests();
        $this->seedDemoProgram();
        $this->seedInvitationTemplates();
        $this->seedDemoProspects();
    }

    private function seedRoles(): void
    {
        $roles = [
            RoleCode::SuperAdmin->value => 'Super Administrator',
            RoleCode::Admin->value => 'Administrator',
            RoleCode::ContentEditor->value => 'Content Editor',
            RoleCode::Parent->value => 'Parent',
            RoleCode::Student->value => 'Student',
        ];

        foreach ($roles as $code => $name) {
            Role::firstOrCreate(['code' => $code], ['name' => $name]);
        }
    }

    private function seedAdmin(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@francoscience.ma'],
            [
                'first_name' => 'Admin',
                'last_name' => 'FrancoScience',
                'phone' => null,
                'password' => 'password123',
                'status' => UserStatus::Active->value,
            ]
        );

        $adminRoles = Role::whereIn('code', [RoleCode::Admin->value, RoleCode::SuperAdmin->value])->pluck('id');
        $admin->roles()->syncWithoutDetaching($adminRoles);
    }

    private function seedCatalog(): void
    {
        $grades = [
            ['1AC', 'الأولى إعدادي', '1ère année collège', 10],
            ['2AC', 'الثانية إعدادي', '2ème année collège', 20],
            ['3AC', 'الثالثة إعدادي', '3ème année collège', 30],
            ['TCS', 'الجذع المشترك العلمي', 'Tronc Commun Sciences', 40],
            ['1BAC', 'الأولى باكالوريا', '1ère année baccalauréat', 50],
            ['2BAC', 'الثانية باكالوريا', '2ème année baccalauréat', 60],
        ];

        foreach ($grades as [$code, $nameAr, $nameFr, $sort]) {
            GradeLevel::firstOrCreate(
                ['code' => $code],
                ['name_ar' => $nameAr, 'name_fr' => $nameFr, 'sort_order' => $sort]
            );
        }

        $subjects = [
            ['MATH', 'الرياضيات', 'Mathématiques', 10],
            ['PC', 'الفيزياء والكيمياء', 'Physique-Chimie', 20],
            ['SVT', 'علوم الحياة والأرض', 'Sciences de la Vie et de la Terre', 30],
        ];

        foreach ($subjects as [$code, $nameAr, $nameFr, $sort]) {
            Subject::firstOrCreate(
                ['code' => $code],
                ['name_ar' => $nameAr, 'name_fr' => $nameFr, 'sort_order' => $sort]
            );
        }
    }

    private function seedPlacementTests(): void
    {
        $questionsByLevel = [
            '1AC' => [
                'MATH' => [
                    ...$this->qcm('Que signifie le verbe "mesurer" ?', 'ماذا يعني الفعل "mesurer"؟', [
                        ['Déterminer une valeur avec un instrument', true],
                        ['Deviner approximativement', false],
                        ['Dessiner un graphique', false],
                    ]),
                    ...$this->qcm('Le verbe "calculer" signifie :', 'الفعل "calculer" signifie :', [
                        ['Effectuer les opérations demandées', true],
                        ['Dessiner une figure', false],
                        ['Réciter la leçon', false],
                    ]),
                    ...$this->qcm('Dans la consigne "Démontrez que AB = CD", que faut-il faire ?', 'في التعليمات "Démontrez que AB = CD"، ماذا يجب أن نفعل؟', [
                        ['Mesurer avec la règle', false],
                        ['Prouver l\'égalité par un raisonnement logique', true],
                        ['Recopier l\'énoncé', false],
                    ]),
                    ...$this->qcm('Comparer deux grandeurs signifie :', 'مقارنة مقدارين تعني :', [
                        ['Les additionner', false],
                        ['Les diviser entre eux', false],
                        ['Mettre en évidence ce qui est semblable et différent', true],
                    ]),
                    ...$this->qcm('Le verbe "ordonner" signifie :', 'الفعل "ordonner" signifie :', [
                        ['Classer selon un ordre précis', true],
                        ['Additionner des nombres', false],
                        ['Barrer des informations', false],
                    ]),
                    ...$this->qcm('En géométrie, "tracer" un cercle signifie :', 'في الهندسة، "رسم" دائرة يعني :', [
                        ['Le dessiner précisément avec un compas', true],
                        ['Le calculer mentalement', false],
                        ['Le mesurer sans dessiner', false],
                    ]),
                    ...$this->qcm('En sciences, qu\'est-ce qu\'une "unité" ?', 'في العلوم، ما هي "الوحدة" ؟', [
                        ['La référence de mesure (m, s, kg)', true],
                        ['Le titre du chapitre', false],
                        ['La question de l\'exercice', false],
                    ]),
                    ...$this->qcm('Un "graphique en bâtons" est :', '« المبيان بالأعمدة » هو :', [
                        ['Des colonnes représentant des valeurs', true],
                        ['Une courbe continue', false],
                        ['Un diagramme circulaire', false],
                    ]),
                    ...$this->qcm('"Déterminer" une valeur signifie :', '« تحديد » قيمة يعني :', [
                        ['La trouver par calcul ou par mesure', true],
                        ['La deviner au hasard', false],
                        ['L\'oublier volontairement', false],
                    ]),
                    ...$this->qcm('Comment traduit-on "La vitesse constante" en arabe ?', 'كيف تُترجم "La vitesse constante" إلى العربية؟', [
                        ['la vitesse moyenne', false],
                        ['la vitesse constante', true],
                        ['l\'accélération', false],
                    ]),
                ],
                'PC' => [
                    ...$this->qcm('Qu\'est-ce qu\'une "expérience" en sciences ?', 'ما هي "التجربة" في العلوم؟', [
                        ['Une observation organisée pour tester une hypothèse', true],
                        ['Une leçon à apprendre', false],
                        ['Un exercice de calcul', false],
                    ]),
                    ...$this->qcm('En sciences, qu\'est-ce qu\'une "donnée" ?', 'في العلوم، ما هي "المعطيات" ؟', [
                        ['Une information fournie pour résoudre le problème', true],
                        ['Le résultat final', false],
                        ['Le titre de l\'exercice', false],
                    ]),
                    ...$this->qcm('Qu\'est-ce qu\'une "variable" ?', 'ما هو "المتغير" ؟', [
                        ['Une grandeur qui peut changer au cours de l\'expérience', true],
                        ['Une constante numérique', false],
                        ['Un résultat fixe', false],
                    ]),
                    ...$this->qcm('Un "graphique" est :', '« المبيان » هو :', [
                        ['Une représentation visuelle des données', true],
                        ['Un tableau de calcul', false],
                        ['Un texte explicatif', false],
                    ]),
                    ...$this->qcm('Le verbe "vérifier" signifie :', 'الفعل "vérifier" signifie :', [
                        ['Contrôler l\'exactitude de quelque chose', true],
                        ['Inventer une valeur', false],
                        ['Supprimer une mesure', false],
                    ]),
                    ...$this->qcm('Que signifie le verbe "mesurer" ?', 'ماذا يعني الفعل "mesurer"؟', [
                        ['Déterminer une valeur (longueur, masse, temps) avec un instrument', true],
                        ['Deviner approximativement', false],
                        ['Dessiner un graphique', false],
                    ]),
                    ...$this->qcm('Que signifie "convertir" une unité ?', 'ماذا يعني "تحويل" وحدة ؟', [
                        ['Changer une valeur dans une autre unité de mesure', true],
                        ['Effacer le résultat', false],
                        ['Additionner les unités', false],
                    ]),
                    ...$this->qcm('Qu\'est-ce qu\'une "courbe" ?', 'ما هو "المنحنى" ؟', [
                        ['La représentation continue d\'une évolution', true],
                        ['Un tableau de nombres', false],
                        ['Une figure géométrique fermée', false],
                    ]),
                    ...$this->qcm('Avec quel instrument mesure-t-on une température ?', 'بأي أداة نقيس درجة الحرارة؟', [
                        ['Le thermomètre', true],
                        ['La règle graduée', false],
                        ['La balance', false],
                    ]),
                    ...$this->qcm('« Relever une information » signifie :', '« استخراج معلومة » تعني :', [
                        ['Prélever une donnée dans le document', true],
                        ['La cacher dans le texte', false],
                        ['L\'oublier après lecture', false],
                    ]),
                ],
                'SVT' => [
                    ...$this->qcm('Que signifie le verbe "déduire" dans un exercice de SVT ?', 'ماذا يعني الفعل "déduire" في تمرين علوم الحياة والأرض؟', [
                        ['Tirer une conclusion logique à partir de données', true],
                        ['Calculer une différence', false],
                        ['Faire un résumé du texte', false],
                    ]),
                    ...$this->qcm('Dans la consigne "Justifiez votre réponse", que doit faire l\'élève ?', 'في التعليمات "Justifiez votre réponse"، ماذا يجب أن يفعل التلميذ؟', [
                        ['Donner son résultat sans explication', false],
                        ['Expliquer avec des arguments le pourquoi de la réponse', true],
                        ['Refaire le calcul au brouillon', false],
                    ]),
                    ...$this->qcm('Analyser un document, c\'est :', 'تحليل وثيقة يعني :', [
                        ['La recopier entièrement', false],
                        ['L\'étudier en détail pour en extraire les informations', true],
                        ['La mémoriser sans réfléchir', false],
                    ]),
                    ...$this->qcm('Qu\'est-ce qu\'une "hypothèse" ?', 'ما هي "الفرضية" ؟', [
                        ['Un résultat certain', false],
                        ['Une proposition à vérifier par l\'expérience', true],
                        ['Une conclusion définitive', false],
                    ]),
                    ...$this->qcm('La "conclusion" d\'une expérience est :', '« الاستنتاج » من تجربة هو :', [
                        ['Ce qu\'on affirme à partir des résultats', true],
                        ['La question posée au début', false],
                        ['Le matériel utilisé', false],
                    ]),
                    ...$this->qcm('Qu\'est-ce qu\'une "consigne" ?', 'ما هي "التعليمات" ؟', [
                        ['L\'instruction qu\'il faut suivre', true],
                        ['Le résultat obtenu', false],
                        ['La note de l\'élève', false],
                    ]),
                    ...$this->qcm('« Illustrer » une idée, c\'est :', '« توضيح » فكرة يعني :', [
                        ['Donner un exemple concret', true],
                        ['Effacer l\'idée', false],
                        ['La recopier sans la comprendre', false],
                    ]),
                    ...$this->qcm('« Relever une information » signifie :', '« استخراج معلومة » تعني :', [
                        ['Prélever une donnée dans le document', true],
                        ['La cacher dans le texte', false],
                        ['L\'oublier après lecture', false],
                    ]),
                    ...$this->qcm('« Interpréter un résultat » signifie :', '« تفسير نتيجة » تعني :', [
                        ['Donner du sens aux résultats obtenus', true],
                        ['Le recopier sans réfléchir', false],
                        ['L\'effacer de la copie', false],
                    ]),
                    ...$this->qcm('Que signifie "observer" en sciences ?', 'ماذا يعني "الملاحظة" في العلوم؟', [
                        ['Regarder attentivement pour décrire un phénomène', true],
                        ['Deviner sans regarder', false],
                        ['Réciter le cours', false],
                    ]),
                ],
            ],
            'TCS' => [
                'MATH' => [
                    ...$this->qcm('Que signifie "démontrer" en mathématiques ?', 'ماذا يعني "البرهان" في الرياضيات؟', [
                        ['Prouver par un raisonnement logique', true],
                        ['Dessiner une figure', false],
                        ['Recopier la leçon', false],
                    ]),
                    ...$this->qcm('"Simplifier" une fraction signifie :', '« تبسيط » كسر يعني :', [
                        ['Écrire la fraction avec des nombres plus petits sans changer sa valeur', true],
                        ['L\'additionner à une autre', false],
                        ['La multiplier par deux', false],
                    ]),
                    ...$this->qcm('Un "repère orthonormé" sert à :', '« معلم متعامد ومتجانس » يستعمل من أجل :', [
                        ['Placer et lire des points sur un plan', true],
                        ['Mesurer un angle uniquement', false],
                        ['Tracer un cercle', false],
                    ]),
                    ...$this->vf('Un triangle est toujours isocèle lorsque ses trois côtés sont égaux.', 'المثلث يكون دائماً متساوي الساقين عندما تكون أضلاعه الثلاثة متساوية.', false),
                ],
                'PC' => [
                    ...$this->qcm('Qu\'est-ce qu\'un "corps pur" ?', 'ما هو "الجسم النقي" ؟', [
                        ['Une substance formée d\'une seule espèce chimique', true],
                        ['Un mélange de plusieurs espèces', false],
                        ['Un liquide coloré', false],
                    ]),
                    ...$this->qcm('Une "réaction chimique" est :', '« التفاعل الكيميائي » هو :', [
                        ['Une transformation où des espèces disparaissent et d\'autres apparaissent', true],
                        ['Un simple changement de forme', false],
                        ['Une dissolution sans changement', false],
                    ]),
                    ...$this->qcm('La "masse volumique" est :', '« الكتلة الحجمية » هي :', [
                        ['Le rapport de la masse sur le volume', true],
                        ['Le rapport du volume sur la masse', false],
                        ['La somme de la masse et du volume', false],
                    ]),
                    ...$this->vf('Lors d\'une dissolution, le solide disparaît car il est détruit chimiquement.', 'أثناء الذوبان، يختفي الجسم الصلب لأنه يتحول كيميائياً.', false),
                ],
                'SVT' => [
                    ...$this->qcm('Qu\'est-ce que la "respiration" ?', 'ما هو "التنفس" ؟', [
                        ['Un échange de gaz entre l\'organisme et le milieu', true],
                        ['La seule circulation du sang', false],
                        ['La digestion des aliments', false],
                    ]),
                    ...$this->qcm('La "cellule" est :', 'ما هي "الخلية" ؟', [
                        ['L\'unité de base du vivant', true],
                        ['Un organe du corps', false],
                        ['Un tissu musculaire', false],
                    ]),
                    ...$this->qcm('La "photosynthèse" a lieu dans :', 'تتم "التركيب الضوئي" في :', [
                        ['Les cellules chlorophylliennes des végétaux', true],
                        ['Les cellules nerveuses', false],
                        ['Les globules rouges', false],
                    ]),
                    ...$this->vf('Une hypothèse est une affirmation définitivement prouvée.', 'الفرضية هي تأكيد مثبت بشكل نهائي.', false),
                ],
            ],
        ];

        foreach ($questionsByLevel as $levelCode => $subjects) {
            $gradeLevel = GradeLevel::where('code', $levelCode)->first();

            foreach ($subjects as $subjectCode => $questions) {
                $subject = Subject::where('code', $subjectCode)->first();

                if ($gradeLevel === null || $subject === null) {
                    continue;
                }

                $assessment = Assessment::firstOrCreate(
                    [
                        'assessment_type' => AssessmentType::Placement->value,
                        'grade_level_id' => $gradeLevel->id,
                        'subject_id' => $subject->id,
                    ],
                    [
                        'title_fr' => "Test de positionnement - {$gradeLevel->name_fr} - {$subject->name_fr}",
                        'title_ar' => "اختبار تحديد المستوى - {$gradeLevel->name_ar} - {$subject->name_ar}",
                        'is_published' => true,
                    ]
                );

                if ($assessment->questions()->exists()) {
                    continue;
                }

                foreach ($questions as $index => $questionData) {
                    $question = $assessment->questions()->create([
                        'question_type' => $questionData['question_type'],
                        'prompt_fr' => $questionData['prompt_fr'],
                        'prompt_ar' => $questionData['prompt_ar'],
                        'points' => 1,
                        'display_order' => $index + 1,
                    ]);

                    foreach ($questionData['options'] as $order => [$text, $isCorrect]) {
                        AssessmentOption::create([
                            'question_id' => $question->id,
                            'option_text_fr' => $text,
                            'is_correct' => $isCorrect,
                            'display_order' => $order + 1,
                        ]);
                    }
                }
            }
        }
    }

    private function seedDemoProgram(): void
    {
        $gradeLevel = GradeLevel::where('code', '1AC')->first();
        $subject = Subject::where('code', 'MATH')->first();

        if ($gradeLevel === null || $subject === null) {
            return;
        }

        $program = Program::firstOrCreate(
            ['code' => 'MATH-1AC-2026'],
            [
                'grade_level_id' => $gradeLevel->id,
                'subject_id' => $subject->id,
                'name_fr' => 'Français scientifique — Mathématiques 1AC',
                'name_ar' => 'الفرنسية العلمية — الرياضيات الأولى إعدادي',
                'description_fr' => 'Apprendre à comprendre les consignes et le vocabulaire des exercices de mathématiques.',
                'description_ar' => 'تعلم فهم التعليمات والمفردات المستخدمة في تمارين الرياضيات.',
                'duration_weeks' => 5,
                'status' => 'published',
            ]
        );

        if ($program->weeks()->exists()) {
            return;
        }

        $week = $program->weeks()->create([
            'week_number' => 1,
            'title_fr' => 'Les verbes des consignes',
            'title_ar' => 'أفعال التعليمات',
            'learning_objectives_fr' => 'Comprendre les verbes calculer, démontrer et justifier.',
            'learning_objectives_ar' => 'فهم أفعال: احسب، أثبت وعلل.',
            'status' => 'published',
        ]);

        $lesson = $week->lessons()->create([
            'lesson_number' => 1,
            'title_fr' => 'Calculer et mesurer',
            'title_ar' => 'احسب وقس',
            'estimated_minutes' => 15,
            'status' => 'published',
        ]);

        $wordItems = [
            [
                'french_text' => 'calculer',
                'arabic_translation' => 'يحسب',
                'arabic_explanation' => 'إنجاز العمليات الحسابية المطلوبة للحصول على نتيجة.',
                'example_sentence_fr' => 'Calculez le périmètre du rectangle.',
                'example_sentence_ar' => 'احسب محيط المستطيل.',
                'exercise_context_fr' => 'Dans un exercice, "calculer" demande d\'effectuer une opération précise.',
                'exercise_context_ar' => 'في تمرين، "احسب" يطلب إنجاز عملية حسابية محددة.',
            ],
            [
                'french_text' => 'mesurer',
                'arabic_translation' => 'يقيس',
                'arabic_explanation' => 'تحديد قيمة مقدار باستعمال أداة قياس.',
                'example_sentence_fr' => 'Mesurez la longueur du segment AB.',
                'example_sentence_ar' => 'قم بقياس طول القطعة AB.',
                'exercise_context_fr' => 'La mesure donne une valeur exprimée avec une unité (cm, s, kg).',
                'exercise_context_ar' => 'القياس يعطي قيمة معبر عنها بوحدة (سم، ثانية، كغ).',
            ],
        ];

        foreach ($wordItems as $index => $itemData) {
            $item = LearningItem::create([
                ...$itemData,
                'item_type' => 'word',
                'status' => 'published',
            ]);

            $lesson->learningItems()->attach($item->id, [
                'display_order' => $index + 1,
                'is_required' => true,
            ]);
        }

        $sentenceItem = LearningItem::create([
            'item_type' => 'sentence',
            'french_text' => 'Démontrez que le triangle ABC est isocèle.',
            'arabic_translation' => 'أثبت أن المثلث ABC متساوي الساقين.',
            'arabic_explanation' => 'تتطلب هذه الجملة برهانًا منطقيًا خطوة بخطوة.',
            'example_sentence_fr' => null,
            'example_sentence_ar' => null,
            'exercise_context_fr' => 'Ce type de phrase est fréquent dans les exercices de géométrie.',
            'exercise_context_ar' => 'هذا النوع من الجمل شائع في تمارين الهندسة.',
            'status' => 'published',
        ]);

        $lesson->learningItems()->attach($sentenceItem->id, [
            'display_order' => 3,
            'is_required' => true,
        ]);

        $quiz = Assessment::create([
            'lesson_id' => $lesson->id,
            'assessment_type' => AssessmentType::LessonQuiz->value,
            'title_fr' => 'Quiz — Calculer et mesurer',
            'title_ar' => 'اختبار — احسب وقس',
            'is_published' => true,
        ]);

        $question1 = $quiz->questions()->create([
            'question_type' => 'single_choice',
            'prompt_fr' => 'Que demande-t-on avec le verbe "calculer" ?',
            'prompt_ar' => 'ماذا يطلب منك بالفعل "calculer" ؟',
            'points' => 1,
            'display_order' => 1,
        ]);

        foreach ([['Effectuer les opérations demandées', true], ['Dessiner une figure', false], ['Recopier la consigne', false]] as $order => [$text, $isCorrect]) {
            AssessmentOption::create([
                'question_id' => $question1->id,
                'option_text_fr' => $text,
                'is_correct' => $isCorrect,
                'display_order' => $order + 1,
            ]);
        }

        $question2 = $quiz->questions()->create([
            'question_type' => 'true_false',
            'prompt_fr' => '« Mesurer une longueur » revient à la deviner sans instrument.',
            'prompt_ar' => '« قياس طول » يعني تخمينه دون أداة قياس.',
            'points' => 1,
            'display_order' => 2,
        ]);

        foreach ([['Vrai', false], ['Faux', true]] as $order => [$text, $isCorrect]) {
            AssessmentOption::create([
                'question_id' => $question2->id,
                'option_text_fr' => $text,
                'is_correct' => $isCorrect,
                'display_order' => $order + 1,
            ]);
        }
    }

    private function qcm(string $promptFr, string $promptAr, array $options): array
    {
        return [[
            'question_type' => 'single_choice',
            'prompt_fr' => $promptFr,
            'prompt_ar' => $promptAr,
            'options' => $options,
        ]];
    }

    private function vf(string $promptFr, string $promptAr, bool $isTrue): array
    {
        return [[
            'question_type' => 'true_false',
            'prompt_fr' => $promptFr,
            'prompt_ar' => $promptAr,
            'options' => [
                ['Vrai', $isTrue],
                ['Faux', ! $isTrue],
            ],
        ]];
    }

    private function seedInvitationTemplates(): void
    {
        InvitationTemplate::firstOrCreate(
            ['name' => "Invitation d'inscription (Défaut)"],
            [
                'subject' => 'Votre invitation FrancoScience - Activez votre compte',
                'body' => "Bonjour {prenom},\n\nUn conseiller pédagogique FrancoScience vous a invité à créer votre espace parent.\n\nCliquez sur le lien ci-dessous pour définir votre mot de passe et accéder à votre tableau de bord :\n{lien}\n\nCe lien expire dans 7 jours.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.\n\nL'équipe FrancoScience",
            ],
        );
    }

    private function seedDemoProspects(): void
    {
        $parentRole = Role::where('code', RoleCode::Parent->value)->firstOrFail();

        $prospects = [
            [
                'email' => 'demo.to-contact@francoscience.test',
                'first_name' => 'Nadia',
                'last_name' => 'Amrani',
                'phone' => '+212600000101',
                'student_first_name' => 'Yasmine',
                'status' => ParentProfileStatus::ToContact,
            ],
            [
                'email' => 'demo.callback@francoscience.test',
                'first_name' => 'Omar',
                'last_name' => 'Bennani',
                'phone' => '+212600000102',
                'student_first_name' => 'Adam',
                'status' => ParentProfileStatus::ToContact,
            ],
            [
                'email' => 'demo-no-answer@francoscience.test',
                'first_name' => 'Salma',
                'last_name' => 'Idrissi',
                'phone' => '+212600000103',
                'student_first_name' => 'Rayane',
                'status' => ParentProfileStatus::ToContact,
            ],
            [
                'email' => 'demo-invited@francoscience.test',
                'first_name' => 'Hicham',
                'last_name' => 'Tazi',
                'phone' => '+212600000104',
                'student_first_name' => 'Lina',
                'status' => ParentProfileStatus::ToContact,
            ],
            [
                'email' => 'demo-archived@francoscience.test',
                'first_name' => 'Imane',
                'last_name' => 'El Fassi',
                'phone' => '+212600000105',
                'student_first_name' => 'Mehdi',
                'status' => ParentProfileStatus::ToContact,
            ],
            [
                'email' => 'demo-inbound@francoscience.test',
                'first_name' => 'Youssef',
                'last_name' => 'Berrada',
                'phone' => '+212600000106',
                'student_first_name' => 'Aya',
                'status' => ParentProfileStatus::ToContact,
            ],
        ];

        foreach ($prospects as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'first_name' => $data['first_name'],
                    'last_name' => $data['last_name'],
                    'phone' => $data['phone'],
                    'password' => 'password123',
                    'status' => $data['status'] === ParentProfileStatus::Active
                        ? UserStatus::Active->value
                        : UserStatus::Pending->value,
                ],
            );
            $user->roles()->syncWithoutDetaching([$parentRole->id]);

            $parent = ParentProfile::updateOrCreate(
                ['user_id' => $user->id],
                ['status' => $data['status']->value],
            );

            ProspectCall::where('parent_profile_id', $parent->id)->delete();
            $user->invitations()->delete();

            StudentProfile::firstOrCreate(
                ['parent_profile_id' => $parent->id],
                [
                    'first_name' => $data['student_first_name'],
                    'last_name' => $data['last_name'],
                    'status' => 'active',
                ],
            );

        }
    }
}
