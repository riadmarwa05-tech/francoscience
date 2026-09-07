"use client";

import { useSyncExternalStore } from "react";

export type Lang = "fr" | "ar";

const STORAGE_KEY = "francoscience_lang";

let currentLang: Lang = "fr";
let initialized = false;
const listeners = new Set<() => void>();

function applyDocument(lang: Lang): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

function readLang(): Lang {
  if (typeof window === "undefined") return "fr";
  if (!initialized) {
    currentLang = window.localStorage.getItem(STORAGE_KEY) === "ar" ? "ar" : "fr";
    initialized = true;
    applyDocument(currentLang);
  }
  return currentLang;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function emit(): void {
  listeners.forEach((callback) => callback());
}

export function setLang(lang: Lang): void {
  currentLang = lang;
  window.localStorage.setItem(STORAGE_KEY, lang);
  applyDocument(lang);
  emit();
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, readLang, () => "fr");
}

/* ── Dictionaries ─────────────────────────────────────────────────────── */

const fr = {
  // Header
  nav_method: "Méthode",
  nav_features: "Fonctionnalités",
  nav_subjects: "Matières",
  login: "Connexion",

  // Hero
  hero_badge: "Nouveau au Maroc",
  hero_title_1: "Maîtrisez le",
  hero_title_fr: "français",
  hero_title_2: "pour briller en",
  hero_title_sci: "sciences",
  hero_desc:
    "FrancoScience aide les collégiens et lycéens marocains à comprendre le vocabulaire scientifique, les consignes et les verbes d'action du français pour briller en Maths, Physique-Chimie et SVT.",
  hero_cta: "Passer le test gratuit",
  hero_cta_secondary: "Découvrir la méthode",
  hero_note: "Gratuit · 2 minutes · sans inscription",
  hero_test_badge: "Test de positionnement",
  hero_q_label: "Question",
  hero_q1: "Que signifie « déduire » ?",
  hero_q1_opt1: "Calculer une différence",
  hero_q1_opt2: "Tirer une conclusion logique",
  hero_result: "Résultat",
  hero_excellent: "Excellent",
  hero_level: "Niveau recommandé :",
  hero_audio: "Audio inclus",
  hero_audio_sub: "Écoute et prononciation",
  hero_parents: "Suivi parents",
  hero_parents_sub: "Progression en temps réel",

  // Stats
  stat_subjects: "Matières scientifiques",
  stat_levels: "Niveaux scolaires",
  stat_french: "En français",

  // Method
  method_badge: "Comment ça marche",
  method_title: "Trois étapes vers la réussite",
  method_desc:
    "Un parcours simple, conçu pour aller vite à l'essentiel : comprendre le français utilisé dans vos examens.",
  step_label: "Étape",
  step1_title: "Passez le test",
  step1_desc:
    "Un test de positionnement gratuit en français scientifique selon votre niveau scolaire.",
  step2_title: "Obtenez votre résultat",
  step2_desc:
    "Score immédiat de chaque matière pour choisir le bon parcours.",
  step3_title: "Créez votre compte",
  step3_desc:
    "Enregistrez les coordonnées de l'élève et des parents : un conseiller pédagogique vous contacte.",

  // Features
  features_badge: "Fonctionnalités",
  features_title: "Une méthode conçue pour la réussite",
  features_desc:
    "Nous ne vous apprenons pas le français du quotidien, mais le langage exact utilisé dans vos manuels et vos examens.",
  f1_title: "Vocabulaire en Contexte",
  f1_desc:
    "Apprenez les mots et les verbes d'action (« déduire », « justifier ») directement dans des phrases issues de vrais exercices.",
  f2_title: "Prononciation Audio",
  f2_desc:
    "Écoutez la prononciation exacte des termes scientifiques pour participer avec confiance en classe.",
  f3_title: "Test de Positionnement",
  f3_desc:
    "Un test court et gratuit pour identifier le niveau réel de votre enfant et lui proposer le bon programme.",
  f4_title: "Programmes par Niveau",
  f4_desc:
    "Des parcours adaptés de la 1AC au 2BAC, alignés sur le programme marocain et vos manuels scolaires.",
  f5_title: "Suivi Parents",
  f5_desc:
    "Un tableau de bord dédié pour suivre la progression, l'assiduité et les points à renforcer de votre enfant.",
  f6_title: "Maîtrise & Progression",
  f6_desc:
    "Chaque notion est suivie jusqu'à la maîtrise : l'application identifie les révisions nécessaires.",

  // Subjects
  subjects_badge: "Matières couvertes",
  subjects_title: "Le français qui fait la différence",
  subjects_desc:
    "Les verbes d'action que vos professeurs utilisent, expliqués dans leur contexte scientifique exact.",
  subjects_verbs: "Verbes d'action travaillés :",
  subjects_levels: "Niveaux : 1AC · 2AC · 3AC · TCS · 1BAC · 2BAC",

  // CTA
  cta_title: "Prêt à maîtriser le français des sciences ?",
  cta_desc:
    "2 minutes suffisent pour connaître le niveau de votre enfant et obtenir un accompagnement personnalisé.",

  // Footer
  footer_desc:
    "La première plateforme marocaine dédiée à l'apprentissage du français scientifique pour l'excellence académique.",
  footer_product: "Produit",
  footer_test: "Test de niveau",
  footer_method: "La méthode",
  footer_legal: "Légal & Contact",
  footer_cgu: "Conditions d'utilisation",
  footer_privacy: "Confidentialité",
  footer_rights: "© {year} FrancoScience. Tous droits réservés.",

  // Login
  login_title: "Connexion",
  login_sub: "Accédez à votre espace FrancoScience (parent, élève ou administration).",
  login_identifier: "E-mail ou téléphone",
  login_password: "Mot de passe",
  login_btn: "Se connecter",
  login_loading: "Connexion en cours…",
  login_back: "Retour à l'accueil",
  login_error: "Identifiants incorrects",
  welcome_title: "Bienvenue, {name} !",
  welcome_desc:
    "Vous êtes connecté(e). Votre espace personnel (suivi de l'élève, progression et programmes) sera disponible très prochainement. Un conseiller pédagogique pourra vous contacter pour activer votre accompagnement.",
  back_home: "Retour à l'accueil",

  // Register orientation
  register_orient_title: "Passez d'abord le test",
  register_orient_desc:
    "Pour créer votre espace parent, commencez par le test de positionnement. Vous enregistrerez ensuite les résultats de votre enfant en quelques secondes.",
  register_orient_cta: "Faire le test",

  // Thank-you
  thanks_title: "Félicitations !",
  thanks_desc:
    "Votre inscription a été enregistrée avec succès. Nos équipes pédagogiques ont bien reçu les résultats du test de positionnement de votre enfant.",
  thanks_next: "Et maintenant ?",
  thanks_next_desc:
    "Un de nos conseillers pédagogiques FrancoScience va vous contacter très prochainement par téléphone pour vous proposer un programme adapté au niveau de votre enfant et finaliser son inscription.",

  // Test
  loading_test: "Chargement du test…",
  error_title: "Test indisponible",
  error_default: "Le test n'est pas disponible.",
  error_load: "Impossible de charger le test pour le moment.",
  error_submit: "Une erreur est survenue lors du calcul du résultat.",
  questions_badge: "{count} questions · 2 minutes",
  intro_title: "Test de positionnement",
  intro_desc_1: "Ce test rapide évalue la compréhension du",
  intro_desc_strong: "français scientifique",
  intro_desc_2:
    "de votre enfant. Le résultat nous permet de proposer le programme le plus adapté.",
  intro_cta: "Commencer le test",
  question_label: "Question {current} / {total}",
  prev: "Précédent",
  next: "Suivant",
  finish: "Terminer",
  computing: "Calcul en cours…",
  result_done: "Test terminé",
  result_title: "Votre résultat",
  result_sub: "Test de positionnement · Français scientifique",
  result_level: "Niveau {label}",
  result_save:
    "Pour sauvegarder ce résultat et recevoir un programme adapté, créez l'espace parent ci-dessous.",
  result_register_cta: "Créer mon espace Parent",
  result_retry: "Recommencer",
  register_finalize: "Finaliser l'inscription",
  register_score: "Score : {score}%",
  register_desc:
    "Un conseiller pédagogique vous contactera pour activer votre programme.",
  register_parent: "Informations du parent",
  register_contact: "Contact (au moins un moyen)",
  register_student: "Élève ayant passé le test",
  first_name: "Prénom *",
  last_name: "Nom",
  phone: "Téléphone",
  email: "E-mail",
  password: "Mot de passe *",
  confirm: "Confirmer *",
  submit_register: "Valider mon inscription",
  submitting: "Enregistrement…",
  privacy:
    "Vos informations restent confidentielles et servent uniquement à vous recontacter.",
  err_first_name: "Prénom du parent requis.",
  err_contact: "Fournissez un e-mail ou un téléphone.",
  err_email: "Adresse e-mail invalide.",
  err_password_min: "8 caractères minimum.",
  err_password_mismatch: "Les mots de passe ne correspondent pas.",
  err_student_name: "Prénom de l'élève requis.",
  err_generic: "Une erreur est survenue.",

  // Activation
  activate_invalid_token: "Lien d'activation invalide ou expiré.",
  activate_invalid_title: "Lien invalide",
  activate_invalid_desc: "Ce lien d'activation est invalide ou a expiré. Veuillez demander une nouvelle invitation.",
  activate_title: "Activer mon compte",
  activate_desc: "Définissez votre mot de passe pour accéder à votre espace parent.",
  password_min: "8 caractères minimum.",
  confirm_password: "Confirmer le mot de passe",
  activating: "Activation en cours…",
  activate_submit: "Activer",
  activate_back_to_login: "Déjà un compte ? ",

  // Levels
  lvl_1: "Débutant",
  lvl_2: "Intermédiaire",
  lvl_3: "Avancé",
  lvl_1_desc: "L'élève a besoin de consolider les bases du vocabulaire scientifique.",
  lvl_2_desc: "L'élève maîtrise des notions mais gagnerait à renforcer sa compréhension.",
  lvl_3_desc: "L'élève a un bon niveau. Le programme renforcera sa précision et sa rapidité.",

  // Test — level chooser & per-subject results
  level_choose_title: "Choisissez le niveau scolaire",
  level_choose_desc: "Sélectionnez le niveau de votre enfant : le test s'adaptera à son niveau scolaire.",
  level_badge: "Niveau scolaire",
  choose_level: "Commencer",
  test_subjects_badge: "{count} matières",
  question_subject: "Matière : {subject}",
  result_title_per_subject: "Vos résultats par matière",
  result_per_desc: "Voici le détail de vos résultats pour chaque matière.",
  result_subject_score: "Score : {score}%",
  register_score_per: "Moyenne : {score}%",

  // Admin layout
  admin_brand_sub: "Espace Administration",
  admin_contenu: "Contenu",
  admin_utilisateurs: "Utilisateurs",
  admin_offres: "Offres",
  admin_dashboard: "Tableau de Bord",
  admin_prospects: "Prospects / CRM",
  admin_programs: "Programmes",
  admin_assessments: "Tests",
  admin_resultats: "Résultats",
  admin_invitations: "Invitations",
  admin_plans: "Plans",
  admin_profile: "Profil",
  logout: "Déconnexion",

  // Admin header & sub-navigation
  admin_sub_contenu: "Gestion de contenu",
  admin_sub_utilisateurs: "Gestion d'utilisateur",
  admin_sub_offres: "Gestion des offres",
  admin_nav_test_positionnement: "Test de positionnement",
  admin_nav_inscriptions: "Inscriptions",
  admin_nav_invitations: "Invitations",
  admin_nav_abonnements: "Abonnements",
  admin_nav_deroulement: "Déroulement",
  admin_nav_plans: "Plans d'abonnement",
  admin_menu_title: "Accès rapide",
  admin_role_admin: "Administrateur",
};

type FrDict = typeof fr;

const ar: FrDict = {
  // Header
  nav_method: "المنهجية",
  nav_features: "المميزات",
  nav_subjects: "المواد",
  login: "تسجيل الدخول",

  // Hero
  hero_badge: "جديد في المغرب",
  hero_title_1: "أتقن",
  hero_title_fr: "الفرنسية",
  hero_title_2: "لتتألق في",
  hero_title_sci: "العلوم",
  hero_desc:
    "تساعد فرانكو ساينس تلاميذ وتلميذات الإعدادي والثانوي في المغرب على فهم المفردات العلمية والتعليمات وأفعال العمل بالفرنسية للتألق في الرياضيات والفيزياء-الكيمياء وعلوم الحياة والأرض.",
  hero_cta: "أجرِ الاختبار مجانًا",
  hero_cta_secondary: "اكتشف المنهجية",
  hero_note: "مجاني · دقيقتان · بدون تسجيل",
  hero_test_badge: "اختبار تحديد المستوى",
  hero_q_label: "سؤال",
  hero_q1: "ما معنى «يستنتج»؟",
  hero_q1_opt1: "حساب الفرق",
  hero_q1_opt2: "استخلاص نتيجة منطقية",
  hero_result: "النتيجة",
  hero_excellent: "ممتاز",
  hero_level: "المستوى الموصى به :",
  hero_audio: "الصوت مدمج",
  hero_audio_sub: "الاستماع والنطق",
  hero_parents: "متابعة أولياء الأمور",
  hero_parents_sub: "التقدم في الوقت الفعلي",

  // Stats
  stat_subjects: "مواد علمية",
  stat_levels: "مستويات دراسية",
  stat_french: "بالفرنسية",

  // Method
  method_badge: "كيف يعمل",
  method_title: "ثلاث خطوات نحو النجاح",
  method_desc:
    "مسار بسيط مصمم للوصول سريعًا إلى الجوهر : فهم اللغة الفرنسية المستخدمة في امتحاناتكم.",
  step_label: "الخطوة",
  step1_title: "أجرِ الاختبار",
  step1_desc:
    "اختبار تحديد مستوى مجاني في الفرنسية العلمية حسب مستواك الدراسي.",
  step2_title: "احصل على نتيجتك",
  step2_desc:
    "نتيجة فورية لكل مادة لاختيار المسار المناسب.",
  step3_title: "أنشئ حسابك",
  step3_desc:
    "سجّل بيانات التلميذ وأولياء الأمور : سيتواصل معكم مستشار تربوي.",

  // Features
  features_badge: "المميزات",
  features_title: "منهجية مصممة للنجاح",
  features_desc:
    "نحن لا نعلمكم الفرنسية اليومية، بل اللغة الدقيقة المستخدمة في كتبكم وامتحاناتكم.",
  f1_title: "مفردات في السياق",
  f1_desc:
    "تعلّموا الكلمات وأفعال العمل («يستنتج»، «يبرر») مباشرة في جمل مستوحاة من تمارين حقيقية.",
  f2_title: "النطق الصوتي",
  f2_desc:
    "استمعوا إلى النطق الدقيق للمصطلحات العلمية لتشاركوا بثقة في القسم.",
  f3_title: "اختبار تحديد المستوى",
  f3_desc:
    "اختبار قصير ومجاني لتحديد المستوى الحقيقي لطفلكم واقتراح البرنامج المناسب.",
  f4_title: "برامج حسب المستوى",
  f4_desc:
    "مسارات مكيفة من 1AC إلى 2BAC، متوافقة مع المنهاج المغربي وكتبكم المدرسية.",
  f5_title: "متابعة أولياء الأمور",
  f5_desc:
    "لوحة قيادة مخصصة لمتابعة التقدم والمواظبة والنقط التي تحتاج إلى تقوية عند طفلكم.",
  f6_title: "الإتقان والتقدم",
  f6_desc:
    "كل مفهوم تتم متابعته حتى الإتقان : التطبيق يحدد المراجعات اللازمة.",

  // Subjects
  subjects_badge: "المواد المغطاة",
  subjects_title: "الفرنسية التي تصنع الفرق",
  subjects_desc:
    "أفعال العمل التي يستعملها أساتذتكم، مشروحة في سياقها العلمي الدقيق.",
  subjects_verbs: "أفعال العمل المدروسة :",
  subjects_levels: "المستويات : 1AC · 2AC · 3AC · TCS · 1BAC · 2BAC",

  // CTA
  cta_title: "هل أنت مستعد لإتقان الفرنسية العلمية؟",
  cta_desc:
    "دقيقتان تكفيان لمعرفة مستوى طفلكم والحصول على مرافقة شخصية.",

  // Footer
  footer_desc:
    "أول منصة مغربية مخصصة لتعلم الفرنسية العلمية من أجل التفوق الدراسي.",
  footer_product: "المنتج",
  footer_test: "اختبار المستوى",
  footer_method: "المنهجية",
  footer_legal: "القانوني والتواصل",
  footer_cgu: "شروط الاستخدام",
  footer_privacy: "الخصوصية",
  footer_rights: "© {year} فرانكو ساينس. جميع الحقوق محفوظة.",

  // Login
  login_title: "تسجيل الدخول",
  login_sub: "الوصول إلى فضاء فرانكو ساينس (ولي أمر، تلميذ أو إدارة).",
  login_identifier: "البريد الإلكتروني أو الهاتف",
  login_password: "كلمة المرور",
  login_btn: "تسجيل الدخول",
  login_loading: "جارٍ تسجيل الدخول…",
  login_back: "العودة إلى الرئيسية",
  login_error: "بيانات الدخول غير صحيحة",
  welcome_title: "مرحبًا، {name}!",
  welcome_desc:
    "تم تسجيل دخولكم. سيكون فضاءكم الشخصي (متابعة التلميذ، التقدم والبرامج) متاحًا قريبًا جدًا. قد يتواصل معكم مستشار تربوي لتفعيل مرافقتكم.",
  back_home: "العودة إلى الرئيسية",

  // Register orientation
  register_orient_title: "أجرِ الاختبار أولًا",
  register_orient_desc:
    "لإنشاء فضاء ولي الأمر، ابدأوا باختبار تحديد المستوى. ثم ستسجلون نتائج طفلكم في ثوانٍ.",
  register_orient_cta: "أجرِ الاختبار",

  // Thank-you
  thanks_title: "مبروك!",
  thanks_desc:
    "تم تسجيل تسجيلكم بنجاح. لقد استلمت فرقنا التربوية نتائج اختبار تحديد مستوى طفلكم.",
  thanks_next: "وماذا بعد؟",
  thanks_next_desc:
    "سيتواصل معكم أحد مستشاري فرانكو ساينس التربويين قريبًا جدًا عبر الهاتف لاقتراح برنامج مناسب لمستوى طفلكم وإتمام تسجيله.",

  // Test
  loading_test: "جارٍ تحميل الاختبار…",
  error_title: "الاختبار غير متاح",
  error_default: "الاختبار غير متاح.",
  error_load: "تعذر تحميل الاختبار حاليًا.",
  error_submit: "حدث خطأ أثناء حساب النتيجة.",
  questions_badge: "{count} أسئلة · دقيقتان",
  intro_title: "اختبار تحديد المستوى",
  intro_desc_1: "يقيم هذا الاختبار السريع فهم",
  intro_desc_strong: "الفرنسية العلمية",
  intro_desc_2: "عند طفلكم. تسمح لنا النتيجة باقتراح البرنامج الأنسب.",
  intro_cta: "ابدأ الاختبار",
  question_label: "سؤال {current} / {total}",
  prev: "السابق",
  next: "التالي",
  finish: "إنهاء",
  computing: "جارٍ الحساب…",
  result_done: "انتهى الاختبار",
  result_title: "نتيجتك",
  result_sub: "اختبار تحديد المستوى · الفرنسية العلمية",
  result_level: "المستوى {label}",
  result_save:
    "لحفظ هذه النتيجة والحصول على برنامج مكيف، أنشئوا فضاء ولي الأمر أدناه.",
  result_register_cta: "أنشئ فضاء ولي الأمر",
  result_retry: "إعادة",
  register_finalize: "إتمام التسجيل",
  register_score: "النتيجة : {score}%",
  register_desc:
    "سيتواصل معكم مستشار تربوي لتفعيل برنامجكم.",
  register_parent: "معلومات ولي الأمر",
  register_contact: "التواصل (وسيلة واحدة على الأقل)",
  register_student: "التلميذ(ة) الذي أجرى الاختبار",
  first_name: "الاسم الأول *",
  last_name: "الاسم العائلي",
  phone: "الهاتف",
  email: "البريد الإلكتروني",
  password: "كلمة المرور *",
  confirm: "التأكيد *",
  submit_register: "تأكيد التسجيل",
  submitting: "جارٍ التسجيل…",
  privacy:
    "تبقى معلوماتكم سرية وتُستعمل فقط للتواصل معكم.",
  err_first_name: "الاسم الأول لولي الأمر مطلوب.",
  err_contact: "أدخلوا بريدًا إلكترونيًا أو رقم هاتف.",
  err_email: "عنوان بريد إلكتروني غير صالح.",
  err_password_min: "8 أحرف على الأقل.",
  err_password_mismatch: "كلمتا المرور غير متطابقتين.",
  err_student_name: "الاسم الأول للتلميذ مطلوب.",
  err_generic: "حدث خطأ.",

  // Activation
  activate_invalid_token: "رابط التفعيل غير صالح أو منتهي الصلاحية.",
  activate_invalid_title: "رابط غير صالح",
  activate_invalid_desc: "رابط التفعيل هذا غير صالح أو منتهي الصلاحية. يرجى طلب دعوة جديدة.",
  activate_title: "تفعيل الحساب",
  activate_desc: "اضبط كلمة المرور الخاصة بك للوصول إلى مساحة ولي الأمر.",
  password_min: "8 أحرف على الأقل.",
  confirm_password: "تأكيد كلمة المرور",
  activating: "جاري التفعيل…",
  activate_submit: "تفعيل",
  activate_back_to_login: "لديك حساب بالفعل؟ ",

  // Levels
  lvl_1: "مبتدئ",
  lvl_2: "متوسط",
  lvl_3: "متقدم",
  lvl_1_desc: "يحتاج التلميذ إلى تقوية أساسيات المفردات العلمية.",
  lvl_2_desc: "يتقن التلميذ بعض المفاهيم لكنه بحاجة إلى تعزيز الفهم.",
  lvl_3_desc: "مستوى التلميذ جيد. سيعزز البرنامج دقته وسرعته.",

  // Test — level chooser & per-subject results
  level_choose_title: "اختر المستوى الدراسي",
  level_choose_desc: "حدد مستوى طفلكم : سيتكيف الاختبار مع مستواه الدراسي.",
  level_badge: "المستوى الدراسي",
  choose_level: "ابدأ",
  test_subjects_badge: "{count} مواد",
  question_subject: "المادة : {subject}",
  result_title_per_subject: "نتائجكم حسب المادة",
  result_per_desc: "فيما يلي تفاصيل نتائجكم في كل مادة.",
  result_subject_score: "النتيجة : {score}%",
  register_score_per: "المعدل : {score}%",

  // Admin layout
  admin_brand_sub: "فضاء الإدارة",
  admin_contenu: "المحتوى",
  admin_utilisateurs: "المستخدمون",
  admin_offres: "العروض",
  admin_dashboard: "لوحة القيادة",
  admin_prospects: "العملاء المحتملون / CRM",
  admin_programs: "البرامج",
  admin_assessments: "الاختبارات",
  admin_resultats: "النتائج",
  admin_invitations: "الدعوات",
  admin_plans: "الخطط",
  admin_profile: "حساب تعريفي",
  logout: "تسجيل الخروج",

  // Admin header & sub-navigation
  admin_sub_contenu: "إدارة المحتوى",
  admin_sub_utilisateurs: "إدارة المستخدم",
  admin_sub_offres: "إدارة العروض",
  admin_nav_test_positionnement: "اختبار تحديد المستوى",
  admin_nav_inscriptions: "التسجيلات",
  admin_nav_invitations: "الدعوات",
  admin_nav_abonnements: "الاشتراكات",
  admin_nav_deroulement: "سير التعلم",
  admin_nav_plans: "خطط الاشتراك",
  admin_menu_title: "وصول سريع",
  admin_role_admin: "مسؤول",
};

export type TKey = keyof FrDict;

export interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
}

export function useI18n(): I18n {
  const lang = useLang();
  const dict = lang === "ar" ? ar : fr;

  const t = (key: TKey, vars?: Record<string, string | number>): string => {
    let text = dict[key];
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    return text;
  };

  return { lang, setLang, t };
}

/* ── Language toggle (FR / AR pill switch) ────────────────────────────── */

export function LangToggle() {
  const { lang, setLang } = useI18n();
  const base =
    "px-3 py-1.5 rounded-full text-xs font-bold transition-colors";
  const active = "bg-gradient-premium text-white shadow-sm";
  const inactive = "text-slate-500 hover:text-slate-800";

  return (
    <div className="flex items-center rounded-full border border-slate-200 bg-white p-0.5 shadow-sm">
      <button
        onClick={() => setLang("fr")}
        className={`${base} ${lang === "fr" ? active : inactive}`}
        aria-label="Français"
      >
        FR
      </button>
      <button
        onClick={() => setLang("ar")}
        className={`${base} ${lang === "ar" ? active : inactive}`}
        aria-label="العربية"
      >
        AR
      </button>
    </div>
  );
}