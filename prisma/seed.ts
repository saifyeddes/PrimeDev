/**
 * Seeds the Academic Support catalogue, packages, pricing settings and the
 * first admin account. Safe to run several times: existing rows are kept
 * (so prices edited in the admin are never overwritten).
 *
 *   npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";
import { copyOldDatabase } from "./copy-old-database";

const prisma = new PrismaClient();

type Item = [key: string, fr: string, en: string, ar: string];

const catalogue: Record<string, Item[]> = {
  INTERNSHIP: [
    ["internship_introductory", "Rapport de stage d'initiation", "Introductory internship report", "تقرير تربص التكوين الأولي"],
    ["internship_observation", "Rapport de stage d'observation", "Observation internship report", "تقرير تربص الملاحظة"],
    ["internship_technical", "Rapport de stage technique", "Technical internship report", "تقرير التربص التقني"],
    ["internship_summer", "Rapport de stage d'été", "Summer internship report", "تقرير التربص الصيفي"],
    ["internship_professional", "Rapport de stage professionnel", "Professional internship report", "تقرير التربص المهني"],
    ["internship_engineering", "Rapport de stage ingénieur", "Engineering internship report", "تقرير تربص الهندسة"],
    ["internship_bachelor", "Rapport de stage de licence", "Bachelor's internship report", "تقرير تربص الإجازة"],
    ["internship_master", "Rapport de stage de master", "Master's internship report", "تقرير تربص الماجستير"],
  ],
  PFE: [
    ["pfe_engineering", "PFE ingénieur", "Engineering PFE report", "مشروع ختم دروس الهندسة"],
    ["pfe_bachelor", "PFE de licence", "Bachelor's final-year project", "مشروع ختم دروس الإجازة"],
    ["pfe_master", "Mémoire de master", "Master's dissertation", "مذكرة الماجستير"],
    ["pfe_computer_science", "PFE en informatique", "Computer Science PFE", "مشروع ختم دروس في الإعلامية"],
    ["pfe_software_engineering", "PFE en génie logiciel", "Software Engineering PFE", "مشروع ختم دروس في هندسة البرمجيات"],
    ["pfe_ai_data", "Projets IA et data science", "AI and Data Science projects", "مشاريع الذكاء الاصطناعي وعلوم البيانات"],
    ["pfe_cybersecurity", "Projets en cybersécurité", "Cybersecurity projects", "مشاريع الأمن السيبراني"],
    ["pfe_embedded", "Projets en systèmes embarqués", "Embedded Systems projects", "مشاريع الأنظمة المدمجة"],
    ["pfe_business", "Projets en gestion et management", "Business and Management projects", "مشاريع التصرّف والإدارة"],
    ["pfe_economics", "Projets en économie et comptabilité", "Economics and Accounting projects", "مشاريع الاقتصاد والمحاسبة"],
  ],
  WRITING: [
    ["writing_structure", "Structure et organisation du rapport", "Report structure and organization", "هيكلة التقرير وتنظيمه"],
    ["writing_guidance", "Conseils en rédaction académique", "Academic writing guidance", "التوجيه في التحرير الأكاديمي"],
    ["writing_grammar", "Correction grammaticale et orthographique", "Grammar and spelling correction", "التصحيح اللغوي والإملائي"],
    ["writing_formatting", "Mise en forme et mise en page", "Formatting and page layout", "التنسيق والإخراج"],
    ["writing_word", "Mise en forme professionnelle sous Word", "Professional Word document formatting", "تنسيق احترافي لوثائق Word"],
    ["writing_latex", "Modèles et mise en forme LaTeX", "LaTeX report templates and formatting", "نماذج LaTeX وتنسيق التقارير"],
    ["writing_bibliography", "Bibliographie et citations", "Bibliography and citation formatting", "تنسيق المراجع والاستشهادات"],
    ["writing_figures", "Tableaux, schémas et illustrations", "Tables, diagrams, and illustrations", "الجداول والرسوم والأشكال"],
    ["writing_techdoc", "Documentation technique", "Technical documentation", "التوثيق التقني"],
    ["writing_uml", "Diagrammes UML", "UML diagrams", "مخططات UML"],
    ["writing_proofreading", "Relecture et contrôle qualité", "Proofreading and quality review", "التدقيق ومراجعة الجودة"],
    ["writing_presentation", "Préparation de la présentation PowerPoint", "Presentation and PowerPoint preparation", "إعداد العرض التقديمي PowerPoint"],
    ["writing_defense", "Préparation à la soutenance", "Oral defense preparation", "التحضير للمناقشة الشفهية"],
    ["writing_coaching", "Coaching technique", "Technical coaching", "التأطير التقني"],
  ],
  TECHNICAL: [
    ["tech_architecture", "Documentation d'architecture", "Architecture documentation", "توثيق البنية المعمارية"],
    ["tech_uml", "Diagrammes UML", "UML diagrams", "مخططات UML"],
    ["tech_database", "Modélisation de base de données", "Database modeling", "نمذجة قواعد البيانات"],
    ["tech_documentation", "Documentation technique", "Technical documentation", "التوثيق التقني"],
    ["tech_api", "Documentation d'API", "API documentation", "توثيق واجهات API"],
    ["tech_presentation", "Présentation du projet", "Project presentation", "تقديم المشروع"],
    ["tech_code_review", "Explication et revue de code", "Code explanation and review", "شرح الشيفرة ومراجعتها"],
    ["tech_testing", "Documentation des tests", "Testing documentation", "توثيق الاختبارات"],
    ["tech_deployment", "Documentation de déploiement", "Deployment documentation", "توثيق النشر"],
  ],
};

const packages = [
  {
    key: "basic",
    nameFr: "Basique",
    nameEn: "Basic",
    nameAr: "الأساسية",
    descriptionFr: "Relecture complète de votre document avec correction de l'orthographe et de la grammaire.",
    descriptionEn: "Full proofreading of your document with spelling and grammar correction.",
    descriptionAr: "تدقيق شامل لوثيقتك مع تصحيح الأخطاء الإملائية والنحوية.",
    inclusionsFr: "Relecture complète\nCorrection orthographique\nCorrection grammaticale\nSuggestions de reformulation",
    inclusionsEn: "Full proofreading\nSpelling correction\nGrammar correction\nRephrasing suggestions",
    inclusionsAr: "تدقيق شامل\nتصحيح إملائي\nتصحيح نحوي\nاقتراحات لإعادة الصياغة",
    sortOrder: 1,
  },
  {
    key: "standard",
    nameFr: "Standard",
    nameEn: "Standard",
    nameAr: "القياسية",
    descriptionFr: "Mise en forme, structuration et révision de votre document.",
    descriptionEn: "Formatting, structure and review of your document.",
    descriptionAr: "تنسيق وثيقتك وهيكلتها ومراجعتها.",
    inclusionsFr:
      "Tout le contenu de la formule Basique\nStructure et plan du rapport\nMise en forme Word ou LaTeX\nTable des matières, figures et bibliographie\nRévision globale du document",
    inclusionsEn:
      "Everything in Basic\nReport structure and outline\nWord or LaTeX formatting\nTable of contents, figures and bibliography\nOverall document review",
    inclusionsAr:
      "كل محتوى الباقة الأساسية\nهيكلة التقرير ومخطّطه\nتنسيق Word أو LaTeX\nفهرس المحتويات والأشكال والمراجع\nمراجعة شاملة للوثيقة",
    highlighted: true,
    sortOrder: 2,
  },
  {
    key: "premium",
    nameFr: "Premium",
    nameEn: "Premium",
    nameAr: "المتميّزة",
    descriptionFr: "Accompagnement académique complet, revue technique et coaching pour la présentation.",
    descriptionEn: "Comprehensive academic guidance, technical review and presentation coaching.",
    descriptionAr: "مرافقة أكاديمية شاملة ومراجعة تقنية وتدريب على التقديم.",
    inclusionsFr:
      "Tout le contenu de la formule Standard\nAccompagnement académique complet\nRevue technique par un spécialiste\nPréparation des diapositives\nCoaching pour la soutenance",
    inclusionsEn:
      "Everything in Standard\nComprehensive academic guidance\nTechnical review by a specialist\nSlide preparation\nDefense coaching",
    inclusionsAr:
      "كل محتوى الباقة القياسية\nمرافقة أكاديمية شاملة\nمراجعة تقنية من مختصّ\nإعداد الشرائح\nتدريب على المناقشة",
    sortOrder: 3,
  },
];

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

/** First internship offers; edited afterwards in the admin. */
const internships = [
  {
    slug: "stagiaire-ia",
    titleFr: "Stagiaire IA", titleEn: "AI intern", titleAr: "متربّص في الذكاء الاصطناعي",
    descriptionFr: "Donnez vie à l'intelligence artificielle : passez de la théorie à de vrais modèles qui fonctionnent.\n- Préparer les données\n- Entraîner et tester des modèles\n- Intégrer l'IA dans une application",
    descriptionEn: "Bring artificial intelligence to life: go from theory to real models that work.\n- Prepare the data\n- Train and test models\n- Integrate AI into an application",
    descriptionAr: "اجعل الذكاء الاصطناعي واقعًا: انتقل من النظري إلى نماذج حقيقية تعمل.\n- إعداد البيانات\n- تدريب النماذج واختبارها\n- دمج الذكاء الاصطناعي في تطبيق",
    skills: "Python, Machine Learning, Deep Learning, NLP",
  },
  {
    slug: "stagiaire-data",
    titleFr: "Stagiaire Data", titleEn: "Data intern", titleAr: "متربّص في البيانات",
    descriptionFr: "Faites parler les données : transformez des chiffres bruts en réponses claires et utiles.\n- Collecter et nettoyer les données\n- Analyser et trouver les tendances\n- Créer des tableaux de bord clairs",
    descriptionEn: "Make data speak: turn raw numbers into clear, useful answers.\n- Collect and clean the data\n- Analyse it and find the trends\n- Build clear dashboards",
    descriptionAr: "اجعل البيانات تتكلّم: حوّل الأرقام الخام إلى إجابات واضحة ومفيدة.\n- جمع البيانات وتنظيفها\n- تحليلها واكتشاف الاتجاهات\n- إنشاء لوحات قيادة واضحة",
    skills: "Python, SQL, Power BI, Excel",
  },
  {
    slug: "stagiaire-developpement-web",
    titleFr: "Stagiaire développement web", titleEn: "Web development intern", titleAr: "متربّص في تطوير الويب",
    descriptionFr: "Créez des sites et des applications que l'on a envie d'utiliser, de la première ligne de code à la mise en ligne.\n- Créer des pages modernes et rapides\n- Développer de nouvelles fonctionnalités\n- Tester, corriger et mettre en ligne",
    descriptionEn: "Build websites and apps people enjoy using, from the first line of code to going live.\n- Build modern, fast pages\n- Develop new features\n- Test, fix and put online",
    descriptionAr: "أنشئ مواقع وتطبيقات يستمتع الناس باستعمالها، من أول سطر برمجي إلى النشر.\n- إنشاء صفحات حديثة وسريعة\n- تطوير وظائف جديدة\n- الاختبار والتصحيح والنشر",
    skills: "HTML, CSS, JavaScript, React, Git",
  },
];

/** French texts published on 17 December 2026, in the order of the offers above. */
const firstDescriptions = [
  "Vous participez à la création de solutions d'intelligence artificielle : préparer les données, entraîner et tester des modèles, puis les intégrer dans une application.",
  "Vous participez à des projets de données : collecter et nettoyer les données, les analyser, puis présenter les résultats dans des tableaux de bord clairs.",
  "Vous participez au développement de sites et d'applications web : créer les pages, développer les fonctionnalités, tester et corriger.",
];

async function main() {
  await copyOldDatabase(prisma);

  // Only when there are none: a deleted offer does not come back at the next deploy.
  if ((await prisma.internshipOffer.count()) === 0) {
    await prisma.internshipOffer.createMany({ data: internships.map((o, i) => ({ ...o, sortOrder: i + 1 })) });
  }
  // Replaces the very first descriptions, unless they were edited in the admin.
  for (const [i, { slug, descriptionFr, descriptionEn, descriptionAr }] of internships.entries()) {
    await prisma.internshipOffer.updateMany({
      where: { slug, descriptionFr: firstDescriptions[i] },
      data: { descriptionFr, descriptionEn, descriptionAr },
    });
  }

  let order = 0;
  for (const [category, items] of Object.entries(catalogue)) {
    for (const [key, nameFr, nameEn, nameAr] of items) {
      order += 1;
      await prisma.serviceItem.upsert({
        where: { key },
        update: {},
        create: { key, category, nameFr, nameEn, nameAr, sortOrder: order },
      });
    }
  }

  for (const p of packages) {
    await prisma.package.upsert({ where: { key: p.key }, update: {}, create: p });
  }

  const plans: [number, number, boolean][] = [
    [1, 200, false],
    [2, 300, false],
    [4, 450, true],
    [6, 600, false],
  ];
  for (const [months, price, highlighted] of plans) {
    await prisma.supportPlan.upsert({
      where: { months },
      update: {},
      create: { months, price, highlighted, sortOrder: months },
    });
  }


  await prisma.pricingSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });

  const email = (process.env.ADMIN_EMAIL || "admin@primedev.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (!existing) {
    if (!password) {
      console.warn("ADMIN_PASSWORD is not set: no admin account created.");
    } else {
      await prisma.adminUser.create({
        data: { email, name: process.env.ADMIN_NAME || "Admin PrimeDev", passwordHash: hashPassword(password) },
      });
      console.log(`Admin account created: ${email}`);
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
