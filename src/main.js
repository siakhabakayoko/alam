import './style.css';

// ==========================================================================
// ALAM Carbon Dashboard - Core Application Logic (i18n, Offline, Simulation)
// ==========================================================================

// Global Application State
const state = {
  language: 'fr',
  period: '12m', // '12m' or 'total'
  rule8020: true,
  isOnline: true,
  appliedRecommendations: {
    solar: false,
    logistics: false
  },
  chatMessages: [
    { sender: 'bot', text: 'Bonjour ! Je suis votre conseiller IA ALAM. Comment puis-je vous aider dans votre stratégie de décarbonation aujourd\'hui ?' }
  ],
  offlineActionsQueue: [],
  projects: [
    {
      id: 'solar',
      nameKey: 'rec_solar_title',
      scope: 'Scope 1',
      site: 'Site Principal, Douala',
      reduction: 120,
      budget: 8500,
      difficultyKey: 'difficulty_medium',
      timelineKey: 'timeline_solar',
      responsibleKey: 'responsible_ops',
      progress: 0,
      isRecommendation: true
    },
    {
      id: 'logistics',
      nameKey: 'rec_logistics_title',
      scope: 'Scope 3',
      site: 'Hub Logistique, Lagos',
      reduction: 45,
      budget: 4000,
      difficultyKey: 'difficulty_easy',
      timelineKey: 'timeline_logistics',
      responsibleKey: 'responsible_log',
      progress: 0,
      isRecommendation: true
    },
    {
      id: 'led',
      name: 'Remplacement éclairage LED',
      scope: 'Scope 2',
      site: 'Bureaux, Nairobi',
      reduction: 15,
      budget: 1500,
      difficultyKey: 'difficulty_easy',
      timeline: 'Terminé',
      responsible: 'Services Généraux',
      progress: 100,
      isRecommendation: false,
      statusOverride: 'completed'
    }
  ]
};

// Base Carbon Data
const baseData = {
  emissionsYTD: 1450,
  scopes: {
    scope1: 320,
    scope2: 180,
    scope3: 950
  },
  sbtiAttainment: 68, // 68%
  benchmark: {
    yours: 4.2,
    sector: 5.8,
    national: 6.1
  },
  sources: [
    { id: 'diesel', key: 'source_diesel', baseVal: 542, pct: 37, trend: 'up', icon: 'zap' },
    { id: 'logistics', key: 'source_logistics', baseVal: 310, pct: 21, trend: 'down', icon: 'truck' },
    { id: 'ac', key: 'source_ac', baseVal: 195, pct: 13, trend: 'neutral', icon: 'wind' },
    { id: 'travel', key: 'source_travel', baseVal: 120, pct: 8, trend: 'down', icon: 'plane' },
    { id: 'other', key: 'source_other', baseVal: 283, pct: 21, trend: 'neutral', icon: 'more' }
  ],
  monthlyEmissions12M: [
    { month: 'Jul', scope12: 82, scope3: 160 },
    { month: 'Aug', scope12: 78, scope3: 150 },
    { month: 'Sep', scope12: 72, scope3: 140 },
    { month: 'Oct', scope12: 68, scope3: 130 },
    { month: 'Nov', scope12: 62, scope3: 125 },
    { month: 'Dec', scope12: 58, scope3: 120 },
    { month: 'Jan', scope12: 52, scope3: 110 },
    { month: 'Feb', scope12: 48, scope3: 105 },
    { month: 'Mar', scope12: 45, scope3: 95 },
    { month: 'Apr', scope12: 42, scope3: 88 },
    { month: 'May', scope12: 38, scope3: 82 },
    { month: 'Jun', scope12: 35, scope3: 75 }
  ],
  monthlyEmissionsTotal: [
    { month: '2023', scope12: 850, scope3: 2100 },
    { month: '2024', scope12: 720, scope3: 1850 },
    { month: '2025', scope12: 580, scope3: 1450 },
    { month: '2026 YTD', scope12: 500, scope3: 950 }
  ]
};

// Detailed recommendation info for scenarios
const recsDetails = {
  solar: {
    id: 'solar',
    titleKey: 'rec_solar_title',
    reduction: 120, // tCO2e reduction
    scopeTarget: 'scope1',
    budget: '€€',
    difficultyKey: 'difficulty_medium',
    timelineKey: 'timeline_solar',
    responsibleKey: 'responsible_ops',
    descKey: 'rec_solar_desc',
    sbtiIncrease: 14, // +14%
    tempImpactKey: 'rec_solar_temp_impact'
  },
  logistics: {
    id: 'logistics',
    titleKey: 'rec_logistics_title',
    reduction: 45, // tCO2e reduction
    scopeTarget: 'scope3',
    budget: '€',
    difficultyKey: 'difficulty_easy',
    timelineKey: 'timeline_logistics',
    responsibleKey: 'responsible_log',
    descKey: 'rec_logistics_desc',
    sbtiIncrease: 3, // +3%
    tempImpactKey: 'rec_logistics_temp_impact'
  }
};

// i18n Translation Dictionary
const translations = {
  fr: {
    menu_overview: 'Vue d\'ensemble',
    menu_emissions: 'Émissions',
    menu_decarbonization: 'Décarbonation',
    menu_ai_advisor: 'AI Advisor',
    menu_settings: 'Configuration',
    btn_generate_report: 'Générer Rapport',
    status_online: 'En ligne',
    status_offline: 'Hors-ligne (Local)',
    btn_sim_offline: 'Test Réseau',
    tab_dashboard: 'Tableau de bord',
    tab_projects: 'Projets',
    tab_reports: 'Rapports',
    tab_registry: 'Registre',
    language_label: 'Langue',
    card_emissions_ytd: 'Émissions Totales (YTD)',
    card_scope_distribution: 'Répartition par Scope',
    card_sbti_objectives: 'Objectifs SBTi (2030)',
    sbti_attained: 'atteint',
    sbti_trajectory_title: 'Sur la trajectoire',
    card_monthly_evolution: 'Évolution mensuelle des émissions',
    toggle_12m: '12 Mois',
    toggle_total: 'Total',
    card_sector_benchmark: 'Benchmark Sectoriel',
    benchmark_your_performance: 'Votre Performance',
    benchmark_sector_avg: 'Moyenne Sectorielle (Afrique)',
    benchmark_national_avg: 'Moyenne Nationale',
    benchmark_feedback_text: 'Vous performez 27% mieux que la moyenne régionale de votre secteur (Agro-industrie).',
    card_priority_sources: 'Postes Émetteurs Prioritaires',
    badge_rule_8020: 'Règle 80/20',
    th_source: 'SOURCE D\'ÉMISSION',
    th_volume: 'VOLUME (TCO2E)',
    th_total_pct: '% TOTAL',
    th_trend: 'TENDANCE',
    card_ai_assistant: 'Assistant IA',
    card_ai_subtitle: 'Recommandations de décarbonation',
    rec_solar_title: 'Hybridation solaire du groupe électrogène',
    rec_logistics_title: 'Optimisation logistique dernier kilomètre',
    btn_simulate_impact: 'Simuler l\'impact',
    chat_placeholder: 'Posez une question sur vos données...',
    modal_decarbonation_scen: 'Scénario de Décarbonation',
    modal_budget: 'Budget Estimé',
    modal_difficulty: 'Difficulté',
    modal_timeline: 'Calendrier',
    modal_responsible: 'Responsable',
    modal_description_title: 'Description de l\'action',
    modal_temperature_title: 'Impact sur l\'Alignement SBTi (Température)',
    btn_cancel: 'Fermer',
    btn_apply_recommendation: 'Appliquer la recommandation',
    btn_remove_recommendation: 'Annuler la recommandation',
    difficulty_easy: 'Facile',
    difficulty_medium: 'Moyen',
    timeline_solar: '6 mois',
    timeline_logistics: '3 mois',
    responsible_ops: 'Opérations / R&D',
    responsible_log: 'Logistique & Achats',
    rec_solar_desc: 'Installation d\'un parc de panneaux photovoltaïques couplé à un système de stockage par batteries pour réduire de 60% la consommation de gasoil des générateurs du site principal.',
    rec_logistics_desc: 'Optimisation des itinéraires de livraison locaux, regroupement des expéditions et passage progressif à des véhicules électriques légers pour les livraisons locales.',
    rec_solar_temp_impact: 'Ce scénario permettrait d\'accélérer l\'atteinte de l\'objectif 2030 en évitant d\'importantes émissions Scope 1, rapprochant ALAM Africa de l\'alignement strict 1.5°C.',
    rec_logistics_temp_impact: 'Ce scénario améliore l\'efficacité du Scope 3 (Logistique) et démontre un engagement fort auprès des partenaires sur le dernier kilomètre, confortant la trajectoire 1.5°C.',
    source_diesel: 'Générateurs Diesel',
    source_logistics: 'Logistique & Transport',
    source_ac: 'Systèmes de Climatisation',
    source_travel: 'Déplacements Professionnels',
    source_other: 'Autres sources',
    // Tooltips
    total_emissions_tooltip: 'Émissions cumulées calculées depuis le 1er janvier de l\'année en cours. Exprimé en tonnes d\'équivalent CO2 (tCO2e). Conforme GHG Protocol.',
    scope1_tooltip: 'Émissions directes provenant de sources détenues ou contrôlées par l\'entité (ex: combustion de gasoil dans les groupes électrogènes).',
    scope2_tooltip: 'Émissions indirectes associées à la production d\'électricité, de chaleur ou de vapeur importée et consommée par l\'entité.',
    scope3_tooltip: 'Toutes les autres émissions indirectes qui se produisent dans la chaîne de valeur de l\'entité (achats, fret, déplacements des salariés).',
    sbti_tooltip: 'Science Based Targets initiative. Ce pourcentage mesure l\'avancement vers l\'objectif de réduction aligné sur une trajectoire de limitation du réchauffement à 1.5°C.',
    // Chatbot responses
    bot_default: 'Je peux analyser vos émissions Scope 1, 2 et 3, simuler des scénarios ou vous aider à rédiger votre rapport public de durabilité.',
    bot_scope3_question: 'Votre Scope 3 (950 tCO2e) représente 66% de vos émissions totales. Le poste le plus important est la Logistique (310 t). Je recommande d\'initier l\'optimisation logistique pour réduire le fret.',
    bot_diesel_question: 'Les générateurs diesel émettent 542 tCO2e (Scope 1). En appliquant notre recommandation d\'hybridation solaire, vous réduisez cela de 120 tCO2e, économisant ainsi du carburant et améliorant votre alignement SBTi.',
    bot_offline_response: '[Mode Hors-ligne] Votre message a été enregistré localement. Il sera synchronisé dès le retour de la connexion.',
    toast_reconnected: 'Connexion rétablie. Vos actions locales ont été synchronisées avec succès !',
    toast_disconnected: 'Mode Hors-ligne activé. Les modifications sont enregistrées localement.',
    toast_report_generating: 'Génération du rapport...',
    toast_report_success: 'Rapport d\'émissions carbone exporté avec succès !',
    projects_title: 'Projets de Décarbonation',
    projects_subtitle: 'Gérez et suivez le déploiement de vos leviers de réduction d\'émissions.',
    stat_active_projects: 'Projets Actifs',
    stat_planned_reduction: 'Réduction Globale Planifiée',
    stat_committed_budget: 'Budget Global Engagé',
    stat_sbti_attainment: 'Objectif SBTi Prévisionnel',
    modal_project_title: 'Ajouter un Nouveau Projet',
    form_project_name: 'Nom du projet',
    form_project_scope: 'Scope ciblé',
    form_project_site: 'Site d\'exploitation',
    form_project_reduction: 'Réduction (tCO2e/an)',
    form_project_budget: 'Budget (€)',
    form_project_difficulty: 'Difficulté',
    form_project_timeline: 'Durée estimée',
    form_project_responsible: 'Responsable',
    btn_new_project: '+ Nouveau Projet',
    btn_create_project: 'Créer le projet',
    difficulty_hard: 'Difficile',
    status_active: 'En cours',
    status_waiting: 'Planifié',
    status_completed: 'Terminé'
  },
  en: {
    menu_overview: 'Overview',
    menu_emissions: 'Emissions',
    menu_decarbonization: 'Decarbonization',
    menu_ai_advisor: 'AI Advisor',
    menu_settings: 'Settings',
    btn_generate_report: 'Generate Report',
    status_online: 'Online',
    status_offline: 'Offline (Local)',
    btn_sim_offline: 'Network Test',
    tab_dashboard: 'Dashboard',
    tab_projects: 'Projects',
    tab_reports: 'Reports',
    tab_registry: 'Registry',
    language_label: 'Language',
    card_emissions_ytd: 'Total Emissions (YTD)',
    card_scope_distribution: 'Scope Breakdown',
    card_sbti_objectives: 'SBTi Targets (2030)',
    sbti_attained: 'attained',
    sbti_trajectory_title: 'On track for',
    card_monthly_evolution: 'Monthly Emissions Trend',
    toggle_12m: '12 Months',
    toggle_total: 'Total',
    card_sector_benchmark: 'Sector Benchmark',
    benchmark_your_performance: 'Your Performance',
    benchmark_sector_avg: 'Sector Average (Africa)',
    benchmark_national_avg: 'National Average',
    benchmark_feedback_text: 'You perform 27% better than the regional average of your sector (Agro-industry).',
    card_priority_sources: 'Priority Emission Sources',
    badge_rule_8020: '80/20 Rule',
    th_source: 'EMISSION SOURCE',
    th_volume: 'VOLUME (TCO2E)',
    th_total_pct: '% TOTAL',
    th_trend: 'TREND',
    card_ai_assistant: 'AI Assistant',
    card_ai_subtitle: 'Decarbonization recommendations',
    rec_solar_title: 'Generator Solar Hybridization',
    rec_logistics_title: 'Last-Mile Logistics Optimization',
    btn_simulate_impact: 'Simulate Impact',
    chat_placeholder: 'Ask a question about your data...',
    modal_decarbonation_scen: 'Decarbonization Scenario',
    modal_budget: 'Estimated Budget',
    modal_difficulty: 'Difficulty',
    modal_timeline: 'Timeline',
    modal_responsible: 'Responsible',
    modal_description_title: 'Description',
    modal_temperature_title: 'SBTi Alignment (Temperature) Impact',
    btn_cancel: 'Close',
    btn_apply_recommendation: 'Apply Recommendation',
    btn_remove_recommendation: 'Remove Recommendation',
    difficulty_easy: 'Easy',
    difficulty_medium: 'Medium',
    timeline_solar: '6 months',
    timeline_logistics: '3 months',
    responsible_ops: 'Operations / R&D',
    responsible_log: 'Logistics & Procurement',
    rec_solar_desc: 'Installation of a photovoltaic panel park coupled with battery storage to reduce main generators diesel fuel usage by 60%.',
    rec_logistics_desc: 'Optimization of local delivery routes, shipment aggregation, and transitional adoption of electric delivery vans for local drop-offs.',
    rec_solar_temp_impact: 'This scenario speeds up your 2030 target attainment by avoiding significant Scope 1 emissions, aligning ALAM Africa closer to the strict 1.5°C path.',
    rec_logistics_temp_impact: 'This scenario improves Scope 3 efficiency and demonstrates clear engagement with supply partners, strengthening the 1.5°C alignment.',
    source_diesel: 'Diesel Generators',
    source_logistics: 'Logistics & Transport',
    source_ac: 'Air Conditioning Systems',
    source_travel: 'Business Travel',
    source_other: 'Other sources',
    total_emissions_tooltip: 'Cumulative emissions calculated since January 1st of the current year. Expressed in metric tons of CO2 equivalent (tCO2e). GHG Protocol compliant.',
    scope1_tooltip: 'Direct emissions from sources owned or controlled by the entity (e.g., diesel combustion in generators).',
    scope2_tooltip: 'Indirect emissions from imported electricity, heat, or steam consumed by the entity.',
    scope3_tooltip: 'All other indirect emissions occurring in the entity\'s value chain (purchased goods, freight, commuting).',
    sbti_tooltip: 'Science Based Targets initiative. This percentage measures progress toward a reduction target aligned with limiting global warming to 1.5°C.',
    bot_default: 'I can analyze Scope 1, 2, and 3 emissions, run scenario simulations, or help draft your public sustainability report.',
    bot_scope3_question: 'Your Scope 3 (950 tCO2e) represents 66% of total emissions. The largest contributor is Logistics (310 t). I recommend implementing logistics optimization to reduce freight.',
    bot_diesel_question: 'Diesel generators emit 542 tCO2e (Scope 1). By applying the solar hybridization, you reduce this by 120 tCO2e, saving fuel and improving your SBTi score.',
    bot_offline_response: '[Offline Mode] Your message has been saved locally and will sync when online.',
    toast_reconnected: 'Connection restored. Local changes synced successfully!',
    toast_disconnected: 'Offline Mode enabled. Changes saved locally.',
    toast_report_generating: 'Generating report...',
    toast_report_success: 'Carbon emissions report exported successfully!',
    projects_title: 'Decarbonization Projects',
    projects_subtitle: 'Manage and track the deployment of your emissions reduction levers.',
    stat_active_projects: 'Active Projects',
    stat_planned_reduction: 'Total Planned Reduction',
    stat_committed_budget: 'Total Committed Budget',
    stat_sbti_attainment: 'Forecasted SBTi Attainment',
    modal_project_title: 'Add New Project',
    form_project_name: 'Project Name',
    form_project_scope: 'Target Scope',
    form_project_site: 'Operating Site',
    form_project_reduction: 'Reduction (tCO2e/year)',
    form_project_budget: 'Budget (€)',
    form_project_difficulty: 'Difficulty',
    form_project_timeline: 'Estimated Timeline',
    form_project_responsible: 'Responsible',
    btn_new_project: '+ New Project',
    btn_create_project: 'Create Project',
    difficulty_hard: 'Difficult',
    status_active: 'In progress',
    status_waiting: 'Planned',
    status_completed: 'Completed'
  },
  ar: {
    menu_overview: 'نظرة عامة',
    menu_emissions: 'الانبعاثات',
    menu_decarbonization: 'إزالة الكربون',
    menu_ai_advisor: 'مستشار الذكاء الاصطناعي',
    menu_settings: 'الإعدادات',
    btn_generate_report: 'إنشاء تقرير',
    status_online: 'متصل بالشبكة',
    status_offline: 'غير متصل (محلي)',
    btn_sim_offline: 'اختبار الشبكة',
    tab_dashboard: 'لوحة التحكم',
    tab_projects: 'المشاريع',
    tab_reports: 'التقارير',
    tab_registry: 'السجل',
    language_label: 'اللغة',
    card_emissions_ytd: 'إجمالي الانبعاثات (منذ بداية العام)',
    card_scope_distribution: 'توزيع النطاق (Scope)',
    card_sbti_objectives: 'أهداف SBTi (2030)',
    sbti_attained: 'متحقق',
    sbti_trajectory_title: 'على مسار لـ',
    card_monthly_evolution: 'التطور الشهري للانبعاثات',
    toggle_12m: '١٢ شهر',
    toggle_total: 'الإجمالي',
    card_sector_benchmark: 'مقارنة القطاع',
    benchmark_your_performance: 'أداؤك الحالي',
    benchmark_sector_avg: 'متوسط القطاع (أفريقيا)',
    benchmark_national_avg: 'المعدل الوطني',
    benchmark_feedback_text: 'أداؤك أفضل بنسبة ٢٧٪ من المعدل الإقليمي لقطاعك (الصناعات الزراعية).',
    card_priority_sources: 'المصادر الأكثر انبعاثاً',
    badge_rule_8020: 'قاعدة ٨٠/٢٠',
    th_source: 'مصدر الانبعاثات',
    th_volume: 'الحجم (tCO2e)',
    th_total_pct: '٪ من الإجمالي',
    th_trend: 'الاتجاه',
    card_ai_assistant: 'مساعد الذكاء الاصطناعي',
    card_ai_subtitle: 'توصيات إزالة الكربون',
    rec_solar_title: 'الهجينة الشمسية للمولدات',
    rec_logistics_title: 'تحسين اللوجستيات للميل الأخير',
    btn_simulate_impact: 'محاكاة التأثير',
    chat_placeholder: 'اسأل سؤالاً حول بياناتك...',
    modal_decarbonation_scen: 'سيناريو إزالة الكربون',
    modal_budget: 'الميزانية التقديرية',
    modal_difficulty: 'الصعوبة',
    modal_timeline: 'الجدول الزمني',
    modal_responsible: 'المسؤول عن التنفيذ',
    modal_description_title: 'الوصف',
    modal_temperature_title: 'أثر المحاكاة على أهداف SBTi والحرارة',
    btn_cancel: 'إغلاق',
    btn_apply_recommendation: 'تطبيق التوصية',
    btn_remove_recommendation: 'إلغاء التوصية',
    difficulty_easy: 'سهل',
    difficulty_medium: 'متوسط',
    timeline_solar: '٦ أشهر',
    timeline_logistics: '٣ أشهر',
    responsible_ops: 'العمليات / البحث والتطوير',
    responsible_log: 'اللوجستيات والمشتريات',
    rec_solar_desc: 'تركيب حديقة ألواح كهروضوئية مقترنة بنظام تخزين بطاريات لتقليل استهلاك الديزل في المولدات الرئيسية بنسبة ٦٠٪.',
    rec_logistics_desc: 'تحسين مسارات التوزيع المحلية، ودمج الشحنات، والانتقال التدريجي لسيارات النقل الكهربائية الخفيفة في التوصيل المحلي.',
    rec_solar_temp_impact: 'هذا السيناريو يسرع تحقيق هدف ٢٠٣٠ من خلال تجنب انبعاثات النطاق ١، مما يقرب ALAM Africa من مسار ١.٥ درجة مئوية.',
    rec_logistics_temp_impact: 'يحسن هذا السيناريو كفاءة النطاق ٣ ويوضح التزاماً قوياً تجاه شركاء سلسلة الإمداد، مما يعزز مسار ١.٥ درجة مئوية.',
    source_diesel: 'مولدات الديزل',
    source_logistics: 'اللوجستيات والنقل',
    source_ac: 'أنظمة تكييف الهواء',
    source_travel: 'سفريات العمل',
    source_other: 'مصادر أخرى',
    total_emissions_tooltip: 'الانبعاثات التراكمية المحسوبة منذ بداية يناير من العام الحالي. مقاسة بالطن من مكافئ ثاني أكسيد الكربون (tCO2e).',
    scope1_tooltip: 'الانبعاثات المباشرة من مصادر مملوكة أو تسيطر عليها المنشأة (مثل احتراق الديزل في المولدات).',
    scope2_tooltip: 'الانبعاثات غير المباشرة المرتبطة بالكهرباء أو البخار أو الحرارة المستوردة التي تستهلكها المنشأة.',
    scope3_tooltip: 'جميع الانبعاثات غير المباشرة الأخرى التي تحدث في سلسلة قيمة المنشأة (البضائع المشتراة، الشحن، تنقل الموظفين).',
    sbti_tooltip: 'مبادرة الأهداف المستندة إلى العلم. تقيس النسبة المئوية التقدم نحو تحقيق هدف خفض الانبعاثات بما يتماشى مع حد الاحترار عند ١.٥ درجة.',
    bot_default: 'يمكنني تحليل انبعاثات النطاقات ١ و٢ و٣، ومحاكاة السيناريوهات، أو المساعدة في صياغة تقرير الاستدامة العام الخاص بك.',
    bot_scope3_question: 'يمثل النطاق ٣ (٩٥٠ طن) ٦٦٪ من إجمالي انبعاثاتك. المساهم الأكبر هو اللوجستيات (٣١٠ طن). أوصي بتحسين النقل الإقليمي.',
    bot_diesel_question: 'تطلق المولدات ٥٤٢ طناً (النطاق ١). بتطبيق الهجينة الشمسية، تقلل هذا بمقدار ١٢٠ طناً وتزيد نقاط SBTi الخاصة بك.',
    bot_offline_response: '[وضع غير متصل بالشبكة] تم حفظ رسالتك محلياً وسيتم إرسالها بمجرد الاتصال.',
    toast_reconnected: 'تم استعادة الاتصال. تم مزامنة العمليات المحلية بنجاح!',
    toast_disconnected: 'تم تشغيل وضع عدم الاتصال. يتم الحفظ محلياً.',
    toast_report_generating: 'جاري إنشاء التقرير...',
    toast_report_success: 'تم تصدير تقرير الانبعاثات بنجاح!',
    projects_title: 'مشاريع خفض الكربون',
    projects_subtitle: 'إدارة وتتبع تنفيذ خطط خفض الانبعاثات الخاصة بك.',
    stat_active_projects: 'المشاريع النشطة',
    stat_planned_reduction: 'إجمالي الخفض المخطط',
    stat_committed_budget: 'إجمالي الميزانية المخصصة',
    stat_sbti_attainment: 'نسبة SBTi المتوقعة',
    modal_project_title: 'إضافة مشروع جديد',
    form_project_name: 'اسم المشروع',
    form_project_scope: 'النطاق المستهدف',
    form_project_site: 'موقع العمل',
    form_project_reduction: 'الخفض (طن/سنة)',
    form_project_budget: 'الميزانية (€)',
    form_project_difficulty: 'الصعوبة',
    form_project_timeline: 'المدة المتوقعة',
    form_project_responsible: 'المسؤول',
    btn_new_project: '+ مشروع جديد',
    btn_create_project: 'إنشاء المشروع',
    difficulty_hard: 'صعب',
    status_active: 'قيد التنفيذ',
    status_waiting: 'مخطط له',
    status_completed: 'مكتمل'
  },
  pt: {
    menu_overview: 'Visão Geral',
    menu_emissions: 'Emissões',
    menu_decarbonization: 'Descarbonização',
    menu_ai_advisor: 'AI Advisor',
    menu_settings: 'Configuração',
    btn_generate_report: 'Gerar Relatório',
    status_online: 'Online',
    status_offline: 'Offline (Local)',
    btn_sim_offline: 'Teste Rede',
    tab_dashboard: 'Painel',
    tab_projects: 'Projetos',
    tab_reports: 'Relatórios',
    tab_registry: 'Registro',
    language_label: 'Idioma',
    card_emissions_ytd: 'Emissões Totais (YTD)',
    card_scope_distribution: 'Distribuição por Escopo',
    card_sbti_objectives: 'Objetivos SBTi (2030)',
    sbti_attained: 'alcançado',
    sbti_trajectory_title: 'Na trajetória de',
    card_monthly_evolution: 'Evolução Mensal das Emissões',
    toggle_12m: '12 Meses',
    toggle_total: 'Total',
    card_sector_benchmark: 'Benchmark Setorial',
    benchmark_your_performance: 'Seu Desempenho',
    benchmark_sector_avg: 'Média Setorial (África)',
    benchmark_national_avg: 'Média Nacional',
    benchmark_feedback_text: 'Seu desempenho é 27% superior à média regional do seu setor (Agroindústria).',
    card_priority_sources: 'Fontes Emissoras Prioritárias',
    badge_rule_8020: 'Regra 80/20',
    th_source: 'FONTE DE EMISSÃO',
    th_volume: 'VOLUME (TCO2E)',
    th_total_pct: '% TOTAL',
    th_trend: 'TENDÊNCIA',
    card_ai_assistant: 'Assistente IA',
    card_ai_subtitle: 'Recomendações de descarbonização',
    rec_solar_title: 'Hibridização Solar do Gerador',
    rec_logistics_title: 'Otimização Logística de Última Milha',
    btn_simulate_impact: 'Simular Impacto',
    chat_placeholder: 'Faça uma pergunta sobre seus dados...',
    modal_decarbonation_scen: 'Cenário de Descarbonização',
    modal_budget: 'Orçamento Estimado',
    modal_difficulty: 'Dificuldade',
    modal_timeline: 'Cronograma',
    modal_responsible: 'Responsável',
    modal_description_title: 'Descrição da Ação',
    modal_temperature_title: 'Impacto no Alinhamento SBTi (Temperatura)',
    btn_cancel: 'Fechar',
    btn_apply_recommendation: 'Aplicar Recomendação',
    btn_remove_recommendation: 'Remover Recomendações',
    difficulty_easy: 'Fácil',
    difficulty_medium: 'Médio',
    timeline_solar: '6 meses',
    timeline_logistics: '3 meses',
    responsible_ops: 'Operações / R&D',
    responsible_log: 'Logística & Suprimentos',
    rec_solar_desc: 'Instalação de painéis fotovoltaicos juntamente com baterias de armazenamento para diminuir em 60% o consumo de diesel nos geradores do site principal.',
    rec_logistics_desc: 'Otimização das rotas de entrega local, consolidação de cargas e introdução de veículos elétricos leves para entregas locais.',
    rec_solar_temp_impact: 'Este cenário aceleraria o alcance das metas de 2030, evitando emissões de Escopo 1, aproximando a ALAM Africa do alinhamento a 1.5°C.',
    rec_logistics_temp_impact: 'Este cenário melhora a eficiência de Escopo 3 (Logística) e demonstra forte engajamento junto aos parceiros comerciais, reforçando a meta de 1.5°C.',
    source_diesel: 'Geradores Diesel',
    source_logistics: 'Logística & Transporte',
    source_ac: 'Sistemas de Ar Condicionado',
    source_travel: 'Viagens de Negócios',
    source_other: 'Outras fontes',
    total_emissions_tooltip: 'Emissões acumuladas calculadas desde 1 de janeiro do ano corrente. Expresso em toneladas de CO2 equivalente (tCO2e). Conforme o Protocolo GHG.',
    scope1_tooltip: 'Emissões diretas de fontes que pertencem ou são controladas pela empresa (ex: queima de combustível nos geradores).',
    scope2_tooltip: 'Emissões indiretas associadas à geração de eletricidade, calor ou vapor importados e consumidos pela empresa.',
    scope3_tooltip: 'Todas as outras emissões indiretas geradas ao longo da cadeia de valor da empresa (bens adquiridos, transporte, viagens de funcionários).',
    sbti_tooltip: 'Iniciativa Science Based Targets. Mede o progresso em relação a uma meta de redução alinhada com a contenção do aquecimento global em 1.5°C.',
    bot_default: 'Posso analisar suas emissões de Escopo 1, 2 e 3, simular cenários ou ajudar a preparar o relatório de sustentabilidade pública.',
    bot_scope3_question: 'O Escopo 3 (950 t) representa 66% de suas emissões totais. O transporte logístico é o principal vetor (310 t). Recomendo a otimização de frota.',
    bot_diesel_question: 'Geradores geram 542 tCO2e (Escopo 1). Adotando a hibridização solar, você economiza 120 tCO2e e melhora sua pontuação SBTi.',
    bot_offline_response: '[Modo Offline] Mensagem salva localmente e enviada quando a conexão retornar.',
    toast_reconnected: 'Conexão restabelecida. Alterações locais sincronizadas!',
    toast_disconnected: 'Modo Offline ativado. Alterações salvas localmente.',
    toast_report_generating: 'Gerando relatório...',
    toast_report_success: 'Relatório de emissões exportado com sucesso!',
    projects_title: 'Projetos de Descarbonização',
    projects_subtitle: 'Gerencie e acompanhe a implementação de suas medidas de redução.',
    stat_active_projects: 'Projetos Ativos',
    stat_planned_reduction: 'Redução Total Planejada',
    stat_committed_budget: 'Orçamento Total Comprometido',
    stat_sbti_attainment: 'Alinhamento SBTi Previsto',
    modal_project_title: 'Adicionar Novo Projeto',
    form_project_name: 'Nome do Projeto',
    form_project_scope: 'Escopo Alvo',
    form_project_site: 'Instalação Alvo',
    form_project_reduction: 'Redução (tCO2e/ano)',
    form_project_budget: 'Orçamento (€)',
    form_project_difficulty: 'Dificuldade',
    form_project_timeline: 'Cronograma Estimado',
    form_project_responsible: 'Responsável',
    btn_new_project: '+ Novo Projeto',
    btn_create_project: 'Criar Projeto',
    difficulty_hard: 'Difícil',
    status_active: 'Em andamento',
    status_waiting: 'Planejado',
    status_completed: 'Concluído'
  },
  sw: {
    menu_overview: 'Muhtasari',
    menu_emissions: 'Uzalishaji',
    menu_decarbonization: 'Kupunguza Carbon',
    menu_ai_advisor: 'AI Advisor',
    menu_settings: 'Mipangilio',
    btn_generate_report: 'Tengeneza Ripoti',
    status_online: 'Iko Mtandaoni',
    status_offline: 'Nje ya Mtandao (Kienyeji)',
    btn_sim_offline: 'Jaribio la Mtandao',
    tab_dashboard: 'Dashibodi',
    tab_projects: 'Miradi',
    tab_reports: 'Ripoti',
    tab_registry: 'Sajili',
    language_label: 'Lugha',
    card_emissions_ytd: 'Jumla ya Uzalishaji (YTD)',
    card_scope_distribution: 'Mgawanyiko wa Maeneo (Scopes)',
    card_sbti_objectives: 'Malengo ya SBTi (2030)',
    sbti_attained: 'yamefikiwa',
    sbti_trajectory_title: 'Kwenye mkondo wa',
    card_monthly_evolution: 'Mwenendo wa Uzalishaji wa Kila Mwezi',
    toggle_12m: 'Miezi 12',
    toggle_total: 'Jumla',
    card_sector_benchmark: 'Kigezo cha Sekta',
    benchmark_your_performance: 'Uendeshaji Wako',
    benchmark_sector_avg: 'Wastani wa Sekta (Afrika)',
    benchmark_national_avg: 'Wastani wa Kitaifa',
    benchmark_feedback_text: 'Unafanya vizuri kwa 27% kuliko wastani wa kikanda wa sekta yako (Kilimo-viwanda).',
    card_priority_sources: 'Vyanzo Vyenye Uzalishaji Mkubwa',
    badge_rule_8020: 'Kanuni ya 80/20',
    th_source: 'CHANZO CHA UZALISHAJI',
    th_volume: 'JUZUU (TCO2E)',
    th_total_pct: '% YA JUMLA',
    th_trend: 'MWENENDO',
    card_ai_assistant: 'Msaidizi wa AI',
    card_ai_subtitle: 'Mapendekezo ya kupunguza kaboni',
    rec_solar_title: 'Kutumia Nguvu za Jua Kwenye Jenereta',
    rec_logistics_title: 'Uboreshaji wa Usafirishaji wa Mwisho',
    btn_simulate_impact: 'Kuiga Athari',
    chat_placeholder: 'Uliza swali kuhusu data yako...',
    modal_description_title: 'Maelezo ya Kazi',
    modal_temperature_title: 'Athari ya Uigaji Kwenye SBTi (Joto)',
    btn_cancel: 'Funga',
    btn_apply_recommendation: 'Tekeleza Pendekezo',
    btn_remove_recommendation: 'Ondoa Pendekezo',
    difficulty_easy: 'Rahisi',
    difficulty_medium: 'Wastani',
    timeline_solar: 'miezi 6',
    timeline_logistics: 'miezi 3',
    responsible_ops: 'Uendeshaji / R&D',
    responsible_log: 'Usafirishaji & Ununuzi',
    rec_solar_desc: 'Ufungaji wa paneli za jua pamoja na betri za kuhifadhi nishati ili kupunguza matumizi ya mafuta ya dizeli kwa 60% kwenye jenereta za kituo kikuu.',
    rec_logistics_desc: 'Kuboresha njia za usafirishaji wa bidhaa karibu, na kuanza kutumia magari mepesi ya umeme kwa usafirishaji wa mwisho.',
    rec_solar_temp_impact: 'Hii itasaidia kufikia haraka malengo ya 2030 kwa kuepuka uzalishaji wa Scope 1, ikiiweka ALAM Africa karibu na lengo la joto la 1.5°C.',
    rec_logistics_temp_impact: 'Mpango huu unaboresha ufanisi wa Scope 3 (Usafirishaji) na unaonyesha ushirikiano mzuri na washirika wetu, kuimarisha lengo la 1.5°C.',
    source_diesel: 'Majenereta ya Dizeli',
    source_logistics: 'Usafirishaji na Uchukuzi',
    source_ac: 'Mifumo ya Kiyoyozi',
    source_travel: 'Safari za Kibiashara',
    source_other: 'Vyanzo vingine',
    total_emissions_tooltip: 'Mkusanyiko wa uzalishaji tangu Januari 1 ya mwaka huu. Imeelezwa kwa tani za CO2 (tCO2e). Inatii GHG Protocol.',
    scope1_tooltip: 'Uzalishaji wa moja kwa moja kutoka vyanzo vinavyomilikiwa au kuongozwa na taasisi (mfano: kuchoma mafuta kwenye jenereta).',
    scope2_tooltip: 'Uzalishaji usio wa moja kwa moja unaotokana na umeme au mvuke ulionunuliwa na kutumiwa na taasisi.',
    scope3_tooltip: 'Uzalishaji mwingine wote usio wa moja kwa moja unaotokea kwenye mnyororo wa thamani wa taasisi (bidhaa zilizonunuliwa, usafiri wa wafanyakazi).',
    sbti_tooltip: 'Ubunifu wa Malengo ya Kisayansi. Hii inapima maendeleo kuelekea lengo lililoainishwa kulingana na kuzuia joto duniani lisizidi 1.5°C.',
    bot_default: 'Naweza kuchambua uzalishaji wako wa Scope 1, 2 na 3, kuiga mipango, au kukusaidia kuandika ripoti yako ya uendelevu.',
    bot_scope3_question: 'Scope 3 yako (tani 950) ni 66% ya uzalishaji wote. Eneo kubwa ni Usafirishaji (tani 310). Napendekeza kuboresha usafiri wako.',
    bot_diesel_question: 'Jenereta za dizeli zinatoa tani 542 (Scope 1). Ukitumia mfumo wa nguvu ya jua, utapunguza kwa tani 120 na kuongeza alama za SBTi.',
    bot_offline_response: '[Nje ya Mtandao] Ujumbe wako umehifadhiwa. Utatumwa mtandao utakapopatikana.',
    toast_reconnected: 'Mtandao umerejea. Mabadiliko yako yamesawazishwa vizuri!',
    toast_disconnected: 'Hali ya Nje ya Mtandao imewezeshwa. Mabadiliko yanahifadhiwa hapa.',
    toast_report_generating: 'Kutengeneza ripoti...',
    toast_report_success: 'Ripoti ya uzalishaji wa kaboni imetumwa vizuri!'
  }
};

// Tooltip Descriptions mapper
const tooltips = {
  total_emissions_tooltip: 'total_emissions_tooltip',
  scope1_tooltip: 'scope1_tooltip',
  scope2_tooltip: 'scope2_tooltip',
  scope3_tooltip: 'scope3_tooltip',
  sbti_tooltip: 'sbti_tooltip'
};

// Initialize Application UI
function initApp() {
  initEventListeners();
  loadStateFromLocalStorage();
  updateUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Load state from local storage (Offline-first recovery)
function loadStateFromLocalStorage() {
  const savedState = localStorage.getItem('alam_dashboard_state');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      if (parsed.language) state.language = parsed.language;
      if (parsed.appliedRecommendations) state.appliedRecommendations = parsed.appliedRecommendations;
      if (parsed.chatMessages) state.chatMessages = parsed.chatMessages;
      if (parsed.projects) state.projects = parsed.projects;
      
      // Update language select element
      const langSelect = document.getElementById('lang-select');
      if (langSelect) langSelect.value = state.language;
    } catch (e) {
      console.error('Error parsing saved state', e);
    }
  }
}

// Save current state to local storage
function saveStateToLocalStorage() {
  localStorage.setItem('alam_dashboard_state', JSON.stringify({
    language: state.language,
    appliedRecommendations: state.appliedRecommendations,
    chatMessages: state.chatMessages,
    projects: state.projects
  }));
}

// i18n Translation Helper
function t(key) {
  const dict = translations[state.language] || translations['fr'];
  return dict[key] || key;
}

// Send chat message to Gemini or simulated fallback
function sendUserMessage(userText) {
  if (!userText) return;

  // Add user message
  state.chatMessages.push({ sender: 'user', text: userText });
  renderChatHistory();
  saveStateToLocalStorage();

  // Trigger bot answer
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (apiKey && state.isOnline) {
    const systemPrompt = `Tu es l'assistant IA d'ALAM Africa, une application de gestion de l'empreinte carbone pour l'agro-industrie en Afrique.
Ton rôle est d'analyser les données de carbone de l'entreprise et de conseiller l'utilisateur sur sa stratégie de décarbonation.

Voici les données actuelles de l'entreprise :
- Émissions Totales YTD : ${baseData.emissionsYTD} tCO2e
- Répartition par Scope : Scope 1: ${baseData.scopes.scope1} tCO2e, Scope 2: ${baseData.scopes.scope2} tCO2e, Scope 3: ${baseData.scopes.scope3} tCO2e
- Taux d'atteinte de l'objectif SBTi (2030) : ${baseData.sbtiAttainment}% (Trajectoire de température : 1.5°C)
- Benchmark (Émissions par salarié) : Entreprise : ${baseData.benchmark.yours} t, Secteur : ${baseData.benchmark.sector} t, National : ${baseData.benchmark.national} t
- Sources d'émissions prioritaires :
${baseData.sources.map(s => `  * ${t(s.key) || s.id} : ${s.baseVal} tCO2e (${s.pct}%, tendance: ${s.trend})`).join('\n')}
- Projets et recommandations de décarbonation :
${state.projects.map(p => `  * ${p.name || t(p.nameKey) || p.id} (${p.scope}) : Réduction de ${p.reduction} tCO2e/an, Budget: ${p.budget} €, Avancement: ${p.progress}%`).join('\n')}

Consignes de réponse :
1. Réponds en français.
2. Sois concis, pragmatique et orienté vers l'action.
3. Utilise les données fournies pour appuyer tes conseils.
4. Si l'utilisateur pose une question sans rapport avec la décarbonation ou l'empreinte carbone, recentre gentiment la conversation sur le climat et les émissions d'ALAM.`;

    // Add loading indicator
    const loadingMessage = { sender: 'bot', text: '...' };
    state.chatMessages.push(loadingMessage);
    renderChatHistory();

    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nQuestion de l'utilisateur : ${userText}` }]
          }
        ]
      })
    })
    .then(response => {
      if (!response.ok) {
        return response.text().then(text => {
          console.error('Gemini API Error Response:', text);
          throw new Error('Erreur API Gemini: ' + text);
        });
      }
      return response.json();
    })
    .then(data => {
      let botText = "";
      try {
        botText = data.candidates[0].content.parts[0].text;
      } catch (e) {
        botText = t('bot_default');
      }
      
      loadingMessage.text = botText;
      renderChatHistory();
      saveStateToLocalStorage();
    })
    .catch(error => {
      console.error(error);
      loadingMessage.text = "Désolé, une erreur est survenue lors de la communication avec l'assistant IA.";
      renderChatHistory();
      saveStateToLocalStorage();
    });
  } else {
    // Fallback to local mock response
    setTimeout(() => {
      let botText = t('bot_default');
      
      const lowerText = userText.toLowerCase();
      if (lowerText.includes('scope 3') || lowerText.includes('scope3') || lowerText.includes('logistique') || lowerText.includes('logistics')) {
        botText = t('bot_scope3_question');
      } else if (lowerText.includes('diesel') || lowerText.includes('générateur') || lowerText.includes('generator') || lowerText.includes('solaire') || lowerText.includes('solar')) {
        botText = t('bot_diesel_question');
      }
      
      if (!state.isOnline) {
        botText = t('bot_offline_response');
        state.offlineActionsQueue.push({ type: 'chat_bot_reply', text: botText });
      }
      
      state.chatMessages.push({ sender: 'bot', text: botText });
      renderChatHistory();
      saveStateToLocalStorage();
    }, 600);
  }
}

// Bind all DOM events
function initEventListeners() {
  // Top Navigation Tabs Switcher
  const tabItems = document.querySelectorAll('.tab-item');
  tabItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      tabItems.forEach(t => t.classList.remove('active'));
      item.classList.add('active');
      
      const targetHash = item.getAttribute('href'); // e.g. '#dashboard', '#projects'
      switchView(targetHash);
    });
  });

  // Nouveau Projet Modal Trigger
  const btnAddProjectModal = document.getElementById('btn-add-project-modal');
  const modalNewProject = document.getElementById('modal-new-project');
  const btnProjectCancel = document.getElementById('btn-project-cancel');
  const modalProjectClose = document.getElementById('modal-project-close');
  const formNewProject = document.getElementById('form-new-project');

  if (btnAddProjectModal && modalNewProject) {
    btnAddProjectModal.addEventListener('click', () => {
      modalNewProject.classList.remove('hidden');
    });
  }

  const closeNewProjectModal = () => {
    if (modalNewProject) modalNewProject.classList.add('hidden');
    if (formNewProject) formNewProject.reset();
  };

  if (btnProjectCancel) btnProjectCancel.addEventListener('click', closeNewProjectModal);
  if (modalProjectClose) modalProjectClose.addEventListener('click', closeNewProjectModal);

  // Form submission for new project
  if (formNewProject) {
    formNewProject.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('project-name').value;
      const scope = document.getElementById('project-scope').value;
      const site = document.getElementById('project-site').value;
      const reduction = parseFloat(document.getElementById('project-reduction').value);
      const budget = parseFloat(document.getElementById('project-budget').value);
      const difficulty = document.getElementById('project-difficulty').value;
      const timeline = document.getElementById('project-timeline').value;
      const responsible = document.getElementById('project-responsible').value;

      // Add to projects state
      const newProj = {
        id: 'custom-' + Date.now(),
        name: name,
        scope: scope,
        site: site,
        reduction: reduction,
        budget: budget,
        difficulty: difficulty,
        timeline: timeline,
        responsible: responsible,
        progress: 0,
        isRecommendation: false,
        statusOverride: 'active'
      };

      state.projects.push(newProj);
      saveStateToLocalStorage();
      
      // Update UI and switch to projects view if needed, or close and redraw
      updateUI();
      closeNewProjectModal();
      showSyncToast(state.language === 'fr' ? 'Projet ajouté avec succès !' : 'Project added successfully!');
    });
  }

  // Language Select
  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      state.language = e.target.value;
      
      // Set document direction for Arabic RTL support
      if (state.language === 'ar') {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'ar';
      } else {
        document.documentElement.dir = 'ltr';
        document.documentElement.lang = state.language;
      }
      
      saveStateToLocalStorage();
      updateUI();
      
      // Post automatic bot welcome message on language change if history has only default greeting
      if (state.chatMessages.length === 1 && state.chatMessages[0].sender === 'bot') {
        state.chatMessages = [
          { sender: 'bot', text: t('bot_default') }
        ];
        renderChatHistory();
      }
    });
  }

  // Monthly vs Total Chart Toggle
  const btn12m = document.getElementById('btn-toggle-12m');
  const btnTotal = document.getElementById('btn-toggle-total');
  
  if (btn12m && btnTotal) {
    btn12m.addEventListener('click', () => {
      btn12m.classList.add('active');
      btnTotal.classList.remove('active');
      state.period = '12m';
      renderMonthlyChart();
    });
    
    btnTotal.addEventListener('click', () => {
      btnTotal.classList.add('active');
      btn12m.classList.remove('active');
      state.period = 'total';
      renderMonthlyChart();
    });
  }

  // 80/20 Pareto Toggle
  const btn8020 = document.getElementById('btn-toggle-8020');
  if (btn8020) {
    btn8020.addEventListener('click', () => {
      state.rule8020 = !state.rule8020;
      if (state.rule8020) {
        btn8020.classList.add('active');
        btn8020.setAttribute('aria-pressed', 'true');
      } else {
        btn8020.classList.remove('active');
        btn8020.setAttribute('aria-pressed', 'false');
      }
      renderPriorityTable();
    });
  }

  // Offline Simulation Toggle
  const btnToggleOffline = document.getElementById('btn-toggle-offline');
  if (btnToggleOffline) {
    btnToggleOffline.addEventListener('click', () => {
      state.isOnline = !state.isOnline;
      btnToggleOffline.setAttribute('aria-pressed', (!state.isOnline).toString());
      
      const connStatus = document.getElementById('connection-status');
      const connStatusText = document.getElementById('connection-status-text');
      
      if (state.isOnline) {
        connStatus.className = 'status-indicator online';
        connStatusText.setAttribute('data-i18n', 'status_online');
        connStatusText.innerText = t('status_online');
        
        // Trigger offline actions synchronisation
        showSyncToast(t('toast_reconnected'));
        syncOfflineActions();
      } else {
        connStatus.className = 'status-indicator offline';
        connStatusText.setAttribute('data-i18n', 'status_offline');
        connStatusText.innerText = t('status_offline');
        
        showSyncToast(t('toast_disconnected'));
      }
    });
  }

  // Recommendation Card Buttons "Simulate Impact"
  document.addEventListener('click', (e) => {
    if (e.target && e.target.classList.contains('btn-simulate')) {
      const recId = e.target.getAttribute('data-rec-id');
      if (recId) openSimulationModal(recId);
    }
  });

  // Modal Control
  const modal = document.getElementById('modal-simulation');
  const modalClose = document.getElementById('modal-close');
  const btnCancel = document.getElementById('btn-cancel') || document.getElementById('btn-modal-cancel');
  const btnApply = document.getElementById('btn-modal-apply');
  
  if (modalClose) modalClose.addEventListener('click', closeSimulationModal);
  if (btnCancel) btnCancel.addEventListener('click', closeSimulationModal);
  
  if (btnApply) {
    btnApply.addEventListener('click', () => {
      const recId = btnApply.getAttribute('data-rec-id');
      if (recId) {
        if (state.isOnline) {
          state.appliedRecommendations[recId] = !state.appliedRecommendations[recId];
        } else {
          // Store in offline action queue for later sync
          state.appliedRecommendations[recId] = !state.appliedRecommendations[recId];
          state.offlineActionsQueue.push({ type: 'toggle_recommendation', id: recId });
        }
        saveStateToLocalStorage();
        updateUI();
        closeSimulationModal();
      }
    });
  }

  // Chat Submission (Dashboard widget)
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const userText = chatInput.value.trim();
      if (!userText) return;
      chatInput.value = '';
      sendUserMessage(userText);
    });
  }

  // Chat Submission (Dedicated full page)
  const pageChatForm = document.getElementById('page-chat-form');
  const pageChatInput = document.getElementById('page-chat-input');
  if (pageChatForm && pageChatInput) {
    pageChatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const userText = pageChatInput.value.trim();
      if (!userText) return;
      pageChatInput.value = '';
      sendUserMessage(userText);
    });
  }

  // Suggested Topics Buttons Click Listeners
  const topicButtons = document.querySelectorAll('.btn-topic-quick');
  topicButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const promptText = btn.getAttribute('data-prompt');
      if (promptText) {
        sendUserMessage(promptText);
      }
    });
  });

  // Clear Chat History
  const btnClearChat = document.getElementById('btn-clear-chat-history');
  if (btnClearChat) {
    btnClearChat.addEventListener('click', () => {
      state.chatMessages = [
        { sender: 'bot', text: 'Bonjour ! Je suis votre conseiller IA ALAM. Comment puis-je vous aider dans votre stratégie de décarbonation aujourd\'hui ?' }
      ];
      renderChatHistory();
      saveStateToLocalStorage();
    });
  }

  // Hover Tooltips setup
  const tooltipBubble = document.getElementById('tooltip-bubble');
  document.addEventListener('mouseover', (e) => {
    if (e.target && e.target.classList.contains('info-tooltip-trigger')) {
      const tooltipKey = e.target.getAttribute('data-tooltip');
      const text = t(tooltipKey);
      
      if (tooltipBubble) {
        tooltipBubble.innerText = text;
        tooltipBubble.classList.remove('hidden');
        
        // Position relative to trigger
        const rect = e.target.getBoundingClientRect();
        tooltipBubble.style.left = `${rect.left + window.scrollX + rect.width/2 - tooltipBubble.offsetWidth/2}px`;
        tooltipBubble.style.top = `${rect.top + window.scrollY - tooltipBubble.offsetHeight - 8}px`;
      }
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target && e.target.classList.contains('info-tooltip-trigger')) {
      if (tooltipBubble) {
        tooltipBubble.classList.add('hidden');
      }
    }
  });

  // Sidebar Menu active states toggle & Navigation
  const menuItems = document.querySelectorAll('.menu-item');
  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      menuItems.forEach(m => m.classList.remove('active'));
      item.classList.add('active');
      
      const targetHash = item.getAttribute('href'); // e.g. '#overview', '#ai-advisor'
      
      // Synchronize top nav tabs selection if applicable
      const tabItems = document.querySelectorAll('.tab-item');
      tabItems.forEach(tItem => {
        if (tItem.getAttribute('href') === targetHash || (targetHash === '#overview' && tItem.getAttribute('href') === '#dashboard')) {
          tItem.classList.add('active');
        } else {
          tItem.classList.remove('active');
        }
      });
      
      switchView(targetHash);
    });
  });

  // Generate Report CTA
  const btnReport = document.getElementById('btn-generate-report');
  if (btnReport) {
    btnReport.addEventListener('click', () => {
      // Disable button and show loading state
      btnReport.disabled = true;
      const originalText = btnReport.querySelector('span').innerText;
      btnReport.querySelector('span').innerText = t('toast_report_generating');
      
      showSyncToast(t('toast_report_generating'));

      setTimeout(() => {
        if (window.jspdf) {
          generatePDFReport();
        } else {
          generateReportFile();
        }
        btnReport.disabled = false;
        btnReport.querySelector('span').innerText = originalText;
        showSyncToast(t('toast_report_success'));
      }, 1500);
    });
  }
}

// Synchronize action queue when network returns online
function syncOfflineActions() {
  if (state.offlineActionsQueue.length === 0) return;
  
  console.log('Synchronizing offline actions queue:', state.offlineActionsQueue);
  // Clear offline queue
  state.offlineActionsQueue = [];
}

// Display visual toast notification for Offline-First sync
function showSyncToast(message) {
  const toast = document.getElementById('sync-toast');
  const toastText = document.getElementById('sync-toast-text');
  if (toast && toastText) {
    toastText.innerText = message;
    toast.classList.remove('hidden');
    
    // Hide after 3 seconds
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }
}

// Open Scenarios simulation modal
function openSimulationModal(recId) {
  const modal = document.getElementById('modal-simulation');
  const rec = recsDetails[recId];
  if (!modal || !rec) return;

  const title = document.getElementById('modal-sim-title');
  const reduction = document.getElementById('modal-sim-reduction');
  const budget = document.getElementById('modal-sim-budget');
  const difficulty = document.getElementById('modal-sim-difficulty');
  const timeline = document.getElementById('modal-sim-timeline');
  const responsible = document.getElementById('modal-sim-responsible');
  const desc = document.getElementById('modal-sim-desc');
  const tempImpact = document.getElementById('modal-sim-temp-impact');
  const btnApply = document.getElementById('modal-sim-apply') || document.getElementById('btn-modal-apply');
  
  if (title) title.innerText = t(rec.titleKey);
  if (reduction) reduction.innerText = `-${rec.reduction} tCO2e`;
  if (budget) budget.innerText = rec.budget;
  if (difficulty) {
    difficulty.setAttribute('data-i18n', rec.difficultyKey);
    difficulty.innerText = t(rec.difficultyKey);
  }
  if (timeline) {
    timeline.setAttribute('data-i18n', rec.timelineKey);
    timeline.innerText = t(rec.timelineKey);
  }
  if (responsible) {
    responsible.setAttribute('data-i18n', rec.responsibleKey);
    responsible.innerText = t(rec.responsibleKey);
  }
  if (desc) {
    desc.setAttribute('data-i18n', rec.descKey);
    desc.innerText = t(rec.descKey);
  }
  if (tempImpact) {
    tempImpact.setAttribute('data-i18n', rec.tempImpactKey);
    tempImpact.innerText = t(rec.tempImpactKey);
  }

  // Adjust temperature bar visuals in modal
  const currentSbti = baseData.sbtiAttainment;
  let simulatedSbti = currentSbti;
  
  // Calculate simulated SBTi
  if (recId === 'solar') {
    simulatedSbti = currentSbti + (state.appliedRecommendations.solar ? 0 : recsDetails.solar.sbtiIncrease);
  } else if (recId === 'logistics') {
    simulatedSbti = currentSbti + (state.appliedRecommendations.logistics ? 0 : recsDetails.logistics.sbtiIncrease);
  }
  
  const currentLevel = modal.querySelector('.current-level');
  const simulatedLevel = modal.querySelector('.simulated-level');
  
  if (currentLevel) currentLevel.style.left = `${currentSbti}%`;
  if (simulatedLevel) simulatedLevel.style.left = `${simulatedSbti}%`;

  if (btnApply) {
    btnApply.setAttribute('data-rec-id', recId);
    
    // Customize button text depending on applied state
    const isApplied = state.appliedRecommendations[recId];
    if (isApplied) {
      btnApply.setAttribute('data-i18n', 'btn_remove_recommendation');
      btnApply.innerText = t('btn_remove_recommendation');
      btnApply.style.backgroundColor = '#991b1b'; // Red for cancel recommendation
    } else {
      btnApply.setAttribute('data-i18n', 'btn_apply_recommendation');
      btnApply.innerText = t('btn_apply_recommendation');
      btnApply.style.backgroundColor = ''; // Reverts to forest green from CSS
    }
  }

  modal.classList.remove('hidden');
}

function closeSimulationModal() {
  const modal = document.getElementById('modal-simulation');
  if (modal) modal.classList.add('hidden');
}

// Central Redraw function mapping translations & recalculations
function updateUI() {
  // 1. Translate statically marked elements
  const i18nElements = document.querySelectorAll('[data-i18n]');
  i18nElements.forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.innerText = t(key);
  });

  // Translate placeholders
  const i18nPlaceholders = document.querySelectorAll('[data-i18n-placeholder]');
  i18nPlaceholders.forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t(key));
  });

  // 2. Perform dynamic carbon calculations based on simulated actions
  let totalEmissions = baseData.emissionsYTD;
  let scope1 = baseData.scopes.scope1;
  let scope2 = baseData.scopes.scope2;
  let scope3 = baseData.scopes.scope3;
  let sbtiVal = baseData.sbtiAttainment;
  let yoursBench = baseData.benchmark.yours;

  // Apply Solar Scenario impact
  if (state.appliedRecommendations.solar) {
    scope1 -= recsDetails.solar.reduction;
    totalEmissions -= recsDetails.solar.reduction;
    sbtiVal += recsDetails.solar.sbtiIncrease;
  }
  
  // Apply Logistics Scenario impact
  if (state.appliedRecommendations.logistics) {
    scope3 -= recsDetails.logistics.reduction;
    totalEmissions -= recsDetails.logistics.reduction;
    sbtiVal += recsDetails.logistics.sbtiIncrease;
  }

  // Update YTD emissions card metrics
  const metricTotal = document.getElementById('metric-total-emissions');
  if (metricTotal) metricTotal.innerText = totalEmissions.toLocaleString();

  // Update scopes cards numeric displays and visual track percentage fills
  const elScope1 = document.getElementById('val-scope1');
  const elScope2 = document.getElementById('val-scope2');
  const elScope3 = document.getElementById('val-scope3');
  
  if (elScope1) elScope1.innerText = scope1;
  if (elScope2) elScope2.innerText = scope2;
  if (elScope3) elScope3.innerText = scope3;

  const barScope1 = document.querySelector('.scope1-fill');
  const barScope2 = document.querySelector('.scope2-fill');
  const barScope3 = document.querySelector('.scope3-fill');
  
  if (barScope1) barScope1.style.width = `${(scope1 / totalEmissions) * 100}%`;
  if (barScope2) barScope2.style.width = `${(scope2 / totalEmissions) * 100}%`;
  if (barScope3) barScope3.style.width = `${(scope3 / totalEmissions) * 100}%`;

  // Update SBTi attainment percentage and circular SVG gauge dash offset
  const sbtiText = document.getElementById('sbti-attainment-val');
  if (sbtiText) sbtiText.innerText = `${sbtiVal}%`;
  
  const gaugeFill = document.querySelector('.gauge-fill');
  if (gaugeFill) {
    // Total circumference is 2 * PI * r = 2 * 3.14159 * 40 = 251.2
    const totalCirc = 251.2;
    const offset = totalCirc - (sbtiVal / 100) * totalCirc;
    gaugeFill.style.strokeDashoffset = offset;
  }

  // Update Benchmark numbers: scale relative to baseline emissions YTD
  const benchYours = document.getElementById('bench-val-yours');
  if (benchYours) {
    // scale performance metric proportionately to total emissions drop
    const scaledYours = (totalEmissions / baseData.emissionsYTD) * baseData.benchmark.yours;
    benchYours.innerText = scaledYours.toFixed(1);
    
    const barYours = document.querySelector('.yours-fill');
    if (barYours) barYours.style.width = `${(scaledYours / 8) * 100}%`;
    
    // Dynamically adjust quote block percentage
    const diffPct = Math.round(((baseData.benchmark.sector - scaledYours) / baseData.benchmark.sector) * 100);
    const quoteText = document.getElementById('benchmark-feedback');
    if (quoteText) {
      if (state.language === 'fr') {
        quoteText.innerText = `Vous performez ${diffPct}% mieux que la moyenne régionale de votre secteur (Agro-industrie).`;
      } else if (state.language === 'en') {
        quoteText.innerText = `You perform ${diffPct}% better than the regional average of your sector (Agro-industry).`;
      } else if (state.language === 'ar') {
        quoteText.innerText = `أداؤك أفضل بنسبة ${diffPct}% من المعدل الإقليمي لقطاعك (الصناعات الزراعية).`;
      } else if (state.language === 'pt') {
        quoteText.innerText = `Seu desempenho é ${diffPct}% superior à média regional do seu setor (Agroindústria).`;
      } else if (state.language === 'sw') {
        quoteText.innerText = `Unafanya vizuri kwa ${diffPct}% kuliko wastani wa kikanda wa sekta yako (Kilimo-viwanda).`;
      }
    }
  }

  // 3. Redraw modular components
  renderMonthlyChart();
  renderPriorityTable();
  renderRecommendations();
  renderChatHistory();
  renderProjectsView();
}

// Generate Stacked Bar Chart elements dynamically
function renderMonthlyChart() {
  const barsAnchor = document.getElementById('monthly-bars-anchor');
  if (!barsAnchor) return;
  
  barsAnchor.innerHTML = '';
  
  const is12M = state.period === '12m';
  const dataList = is12M ? baseData.monthlyEmissions12M : baseData.monthlyEmissionsTotal;
  
  // Calculate max monthly value to scale graph properly
  let maxVal = 0;
  dataList.forEach(d => {
    let s12 = d.scope12;
    let s3 = d.scope3;
    
    // Apply simulated scenario changes on the month graph proportion
    if (state.appliedRecommendations.solar && is12M) {
      // distribute solar reduction (120 t) across the 12 months (10 t per month)
      s12 = Math.max(0, s12 - 10);
    }
    if (state.appliedRecommendations.logistics && is12M) {
      // distribute logistics reduction (45 t) across 12 months (approx 3.7 t per month)
      s3 = Math.max(0, s3 - 3.7);
    }
    
    const sum = s12 + s3;
    if (sum > maxVal) maxVal = sum;
  });
  
  // Scale buffer
  maxVal = maxVal * 1.15;
  
  dataList.forEach(d => {
    let s12 = d.scope12;
    let s3 = d.scope3;
    
    if (state.appliedRecommendations.solar && is12M) {
      s12 = Math.max(0, s12 - 10);
    }
    if (state.appliedRecommendations.logistics && is12M) {
      s3 = Math.max(0, s3 - 3.7);
    }
    
    const pct12 = (s12 / maxVal) * 100;
    const pct3 = (s3 / maxVal) * 100;
    
    const barWrapper = document.createElement('div');
    barWrapper.className = 'chart-bar-wrapper';
    
    barWrapper.innerHTML = `
      <div class="bar-stacked-track" title="Scope 1 & 2: ${s12.toFixed(1)} t | Scope 3: ${s3.toFixed(1)} t">
        <div class="bar-segment scope3" style="height: ${pct3}%"></div>
        <div class="bar-segment scope12" style="height: ${pct12}%"></div>
      </div>
      <span class="bar-label">${d.month}</span>
    `;
    
    barsAnchor.appendChild(barWrapper);
  });
}

// Generate Priority Emission Table with sorting and cumulative 80/20 highlighting
function renderPriorityTable() {
  const tbody = document.getElementById('priority-sources-tbody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  // 1. Calculate active values considering recommendations
  let sources = baseData.sources.map(s => {
    let val = s.baseVal;
    if (s.id === 'diesel' && state.appliedRecommendations.solar) {
      val -= recsDetails.solar.reduction;
    }
    if (s.id === 'logistics' && state.appliedRecommendations.logistics) {
      val -= recsDetails.logistics.reduction;
    }
    return { ...s, val };
  });

  // Sort descending by value
  sources.sort((a, b) => b.val - a.val);

  // Recalculate total sum and percentages
  const sumVal = sources.reduce((acc, curr) => acc + curr.val, 0);
  sources = sources.map(s => {
    const pct = Math.round((s.val / sumVal) * 100);
    return { ...s, pct };
  });

  // Calculate cumulative Pareto sum
  let cumulative = 0;
  
  sources.forEach(s => {
    cumulative += s.val;
    const isParetoTarget = (cumulative - s.val) / sumVal < 0.8; // within 80% boundary
    
    const tr = document.createElement('tr');
    
    // Apply fade-out or muted styles for items outside Pareto 80% if toggle is active
    if (state.rule8020 && !isParetoTarget) {
      tr.className = 'filtered-out';
    }
    
    // Select Trend SVG
    let trendSvg = '';
    if (s.trend === 'up') {
      trendSvg = `
        <svg class="trend-icon up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="7" y1="17" x2="17" y2="7"></line>
          <polyline points="7 7 17 7 17 17"></polyline>
        </svg>
      `;
    } else if (s.trend === 'down') {
      trendSvg = `
        <svg class="trend-icon down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="7" y1="7" x2="17" y2="17"></line>
          <polyline points="17 7 17 17 7 17"></polyline>
        </svg>
      `;
    } else {
      trendSvg = `
        <svg class="trend-icon neutral" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      `;
    }

    // Select Source icon SVG
    let iconSvg = '';
    if (s.icon === 'zap') {
      iconSvg = '<svg class="source-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
    } else if (s.icon === 'truck') {
      iconSvg = '<svg class="source-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>';
    } else if (s.icon === 'wind') {
      iconSvg = '<svg class="source-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59-2.41A2 2 0 1 1 14 8H2m12.59 5.41A2 2 0 1 1 16 17H2"/></svg>';
    } else if (s.icon === 'plane') {
      iconSvg = '<svg class="source-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
    } else {
      iconSvg = '<svg class="source-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>';
    }

    tr.innerHTML = `
      <td>
        <div class="source-cell-content">
          ${iconSvg}
          <span data-i18n="${s.key}">${t(s.key)}</span>
        </div>
      </td>
      <td class="text-right volume-cell">${s.val}</td>
      <td class="text-right pct-cell">${s.pct}%</td>
      <td class="text-center">
        <div class="trend-icon-wrapper">${trendSvg}</div>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
}

// Update recommendations interactive cards layout
function renderRecommendations() {
  const recSolar = document.getElementById('rec-solar');
  const recLogistics = document.getElementById('rec-logistics');

  if (recSolar) {
    const isApplied = state.appliedRecommendations.solar;
    const btn = recSolar.querySelector('.btn-simulate');
    if (btn) {
      btn.innerText = isApplied ? (state.language === 'fr' ? 'Appliqué' : 'Applied') : t('btn_simulate_impact');
      btn.style.backgroundColor = isApplied ? '#053b29' : '';
    }
  }

  if (recLogistics) {
    const isApplied = state.appliedRecommendations.logistics;
    const btn = recLogistics.querySelector('.btn-simulate');
    if (btn) {
      btn.innerText = isApplied ? (state.language === 'fr' ? 'Appliqué' : 'Applied') : t('btn_simulate_impact');
      btn.style.backgroundColor = isApplied ? '#053b29' : '';
    }
  }
}

// Safe HTML escape to prevent XSS
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Basic markdown parser for safe display
function parseMarkdown(text) {
  let html = escapeHTML(text);
  
  // Bold **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Lists
  html = html.replace(/^(?:-|\*)\s+(.+)$/gm, '<li>$1</li>');
  
  // Newlines to <br>
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

// Render bot chatbot messages list
function renderChatHistory() {
  // Render Dashboard Card Chat
  const messagesAnchor = document.getElementById('chat-messages-container');
  const overlay = document.getElementById('chat-overlay');
  if (messagesAnchor) {
    messagesAnchor.innerHTML = '';
    state.chatMessages.forEach(msg => {
      const bubble = document.createElement('div');
      bubble.className = `chat-bubble ${msg.sender}`;
      if (msg.sender === 'bot' && msg.text !== '...') {
        bubble.innerHTML = parseMarkdown(msg.text);
      } else {
        bubble.innerText = msg.text;
      }
      messagesAnchor.appendChild(bubble);
    });
    if (overlay) overlay.scrollTop = overlay.scrollHeight;
  }

  // Render Full Page Advisor Chat
  const pageMessagesAnchor = document.getElementById('page-chat-messages-container');
  const pageOverlay = document.getElementById('page-chat-messages-container');
  if (pageMessagesAnchor) {
    pageMessagesAnchor.innerHTML = '';
    state.chatMessages.forEach(msg => {
      const bubble = document.createElement('div');
      bubble.className = `chat-bubble ${msg.sender}`;
      if (msg.sender === 'bot' && msg.text !== '...') {
        bubble.innerHTML = parseMarkdown(msg.text);
      } else {
        bubble.innerText = msg.text;
      }
      pageMessagesAnchor.appendChild(bubble);
    });
    if (pageOverlay) pageOverlay.scrollTop = pageOverlay.scrollHeight;
  }
}

// Generate dynamic text report file representing current dashboard metrics and triggers a browser download
function generateReportFile() {
  let totalEmissions = baseData.emissionsYTD;
  let scope1 = baseData.scopes.scope1;
  let scope2 = baseData.scopes.scope2;
  let scope3 = baseData.scopes.scope3;
  let sbtiVal = baseData.sbtiAttainment;

  if (state.appliedRecommendations.solar) {
    scope1 -= recsDetails.solar.reduction;
    totalEmissions -= recsDetails.solar.reduction;
    sbtiVal += recsDetails.solar.sbtiIncrease;
  }
  if (state.appliedRecommendations.logistics) {
    scope3 -= recsDetails.logistics.reduction;
    totalEmissions -= recsDetails.logistics.reduction;
    sbtiVal += recsDetails.logistics.sbtiIncrease;
  }

  const dateStr = new Date().toLocaleDateString(state.language === 'fr' ? 'fr-FR' : 'en-US');

  let content = '';
  if (state.language === 'fr') {
    content = `==================================================
RAPPORT D'ÉMISSIONS CARBONE - ALAM AFRICA
Généré le : ${dateStr}
==================================================

1. BILAN DES ÉMISSIONS GLOBALES (YTD)
--------------------------------------------------
Émissions Totales : ${totalEmissions} tCO2e
- Scope 1 : ${scope1} t
- Scope 2 : ${scope2} t
- Scope 3 : ${scope3} t

2. ALIGNEMENT OBJECTIFS SBTi (2030)
--------------------------------------------------
Niveau d'atteinte : ${sbtiVal}%
Trajectoire de température : 1.5°C

3. SCÉNARIOS ET LEVIERS APPLIQUÉS
--------------------------------------------------
- Hybridation Solaire (Générateurs) : ${state.appliedRecommendations.solar ? 'APPLIQUÉ (-120 tCO2e)' : 'NON APPLIQUÉ'}
- Optimisation Logistique (Dernier Kilomètre) : ${state.appliedRecommendations.logistics ? 'APPLIQUÉ (-45 tCO2e)' : 'NON APPLIQUÉ'}

4. BENCHMARK SECTORIEL
--------------------------------------------------
Votre intensité carbone : ${(totalEmissions / baseData.emissionsYTD * baseData.benchmark.yours).toFixed(2)} t/salarié
Moyenne Sectorielle (Afrique) : ${baseData.benchmark.sector} t/salarié
Moyenne Nationale : ${baseData.benchmark.national} t/salarié

Rapport certifié conforme aux standards GHG Protocol.
==================================================`;
  } else {
    content = `==================================================
CARBON EMISSIONS REPORT - ALAM AFRICA
Generated on: ${dateStr}
==================================================

1. GLOBAL EMISSIONS SUMMARY (YTD)
--------------------------------------------------
Total Emissions: ${totalEmissions} tCO2e
- Scope 1: ${scope1} t
- Scope 2: ${scope2} t
- Scope 3: ${scope3} t

2. SBTI OBJECTIVES ALIGNMENT (2030)
--------------------------------------------------
Attainment Score: ${sbtiVal}%
Temperature Trajectory: 1.5°C

3. APPLIED RECOMMENDATIONS & SCENARIOS
--------------------------------------------------
- Generator Solar Hybridization: ${state.appliedRecommendations.solar ? 'APPLIED (-120 tCO2e)' : 'NOT APPLIED'}
- Last-Mile Logistics Optimization: ${state.appliedRecommendations.logistics ? 'APPLIED (-45 tCO2e)' : 'NOT APPLIED'}

4. SECTOR BENCHMARK
--------------------------------------------------
Your carbon intensity: ${(totalEmissions / baseData.emissionsYTD * baseData.benchmark.yours).toFixed(2)} t/employee
Sector Average (Africa): ${baseData.benchmark.sector} t/employee
National Average: ${baseData.benchmark.national} t/employee

Report certified compliant with GHG Protocol standards.
==================================================`;
  }

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ALAM_Carbon_Report_${state.language.toUpperCase()}_YTD.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Generate premium formatted PDF Carbon Report using jsPDF
function generatePDFReport() {
  if (!window.jspdf) return;
  
  const doc = new window.jspdf.jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  let totalEmissions = baseData.emissionsYTD;
  let scope1 = baseData.scopes.scope1;
  let scope2 = baseData.scopes.scope2;
  let scope3 = baseData.scopes.scope3;
  let sbtiVal = baseData.sbtiAttainment;

  if (state.appliedRecommendations.solar) {
    scope1 -= recsDetails.solar.reduction;
    totalEmissions -= recsDetails.solar.reduction;
    sbtiVal += recsDetails.solar.sbtiIncrease;
  }
  if (state.appliedRecommendations.logistics) {
    scope3 -= recsDetails.logistics.reduction;
    totalEmissions -= recsDetails.logistics.reduction;
    sbtiVal += recsDetails.logistics.sbtiIncrease;
  }

  const dateStr = new Date().toLocaleDateString(state.language === 'fr' ? 'fr-FR' : 'en-US');

  // Color palette definition
  const primaryColor = [5, 59, 41];       // #053b29 (Deep Forest Green)
  const secondaryColor = [13, 93, 66];    // #0d5d42
  const textColor = [17, 24, 39];         // #111827 (Charcoal)
  const mutedTextColor = [107, 114, 128]; // #6b7280 (Muted grey)
  const lightBgColor = [244, 247, 246];   // #f4f7f6 (Grey-green)
  const alertBgColor = [255, 247, 237];   // #fff7ed (Peach alert)
  const alertTextColor = [194, 65, 12];   // #c2410c (Dark orange text)

  // Header green bar
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 38, 'F');

  // Brand Titles
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("ALAM Africa", 20, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Carbon Management Platform - Bilan Carbone", 20, 26);

  // Date and Meta info
  doc.setFontSize(9);
  doc.text(`Date: ${dateStr}`, 150, 16);
  doc.text(`Langue: ${state.language.toUpperCase()}`, 150, 22);
  doc.text(`Status: ${state.isOnline ? "ONLINE" : "OFFLINE"}`, 150, 28);

  // Section 1: Executive Summary
  doc.setTextColor(...primaryColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(state.language === 'fr' ? "1. Bilan des Émissions Globales (YTD)" : "1. Global Emissions Summary (YTD)", 20, 52);
  
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.3);
  doc.line(20, 55, 190, 55);

  // Dashboard emissions total background block
  doc.setFillColor(...lightBgColor);
  doc.roundedRect(20, 60, 170, 26, 2, 2, 'F');

  doc.setTextColor(...textColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(state.language === 'fr' ? "Émissions Totales Cumulative YTD" : "Total YTD Cumulative Emissions", 25, 70);
  doc.setFontSize(16);
  doc.setTextColor(...primaryColor);
  doc.text(`${totalEmissions.toLocaleString()} tCO2e`, 25, 78);

  // Scopes columns in the same card
  doc.setTextColor(...textColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Scope 1 (Direct)", 95, 68);
  doc.setFont("helvetica", "normal");
  doc.text(`${scope1} t`, 95, 76);

  doc.setFont("helvetica", "bold");
  doc.text("Scope 2 (Indirect)", 128, 68);
  doc.setFont("helvetica", "normal");
  doc.text(`${scope2} t`, 128, 76);

  doc.setFont("helvetica", "bold");
  doc.text("Scope 3 (Chaîne)", 162, 68);
  doc.setFont("helvetica", "normal");
  doc.text(`${scope3} t`, 162, 76);

  // Section 2: SBTi Targets
  doc.setTextColor(...primaryColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(state.language === 'fr' ? "2. Alignement Objectifs SBTi (2030)" : "2. SBTi Objectives Alignment (2030)", 20, 102);
  doc.line(20, 105, 190, 105);

  doc.setTextColor(...textColor);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(state.language === 'fr' ? `Niveau d'atteinte : ${sbtiVal}% de l'objectif global` : `Attainment Score: ${sbtiVal}% of global target`, 20, 114);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...secondaryColor);
  doc.text(state.language === 'fr' ? "Trajectoire cible de réchauffement : 1.5°C" : "Target Warmup Trajectory: 1.5°C", 20, 120);

  // Section 3: Scenarios applied
  doc.setTextColor(...primaryColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(state.language === 'fr' ? "3. Scénarios et Réductions Appliquées" : "3. Applied Scenarios & Reductions", 20, 136);
  doc.line(20, 139, 190, 139);

  // Solar Recommendation Details
  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(t('rec_solar_title'), 20, 149);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...(state.appliedRecommendations.solar ? secondaryColor : mutedTextColor));
  doc.text(state.appliedRecommendations.solar ? 
    (state.language === 'fr' ? "STATUT : APPLIQUÉ (-120 tCO2e) | Budget: €€ | Difficulté: Moyen | Timeline: 6 mois" : "STATUS: APPLIED (-120 tCO2e) | Budget: €€ | Difficulty: Medium | Timeline: 6 months") : 
    (state.language === 'fr' ? "STATUT : SIMULÉ NON APPLIQUÉ" : "STATUS: SIMULATED NOT APPLIED"), 20, 155);

  // Logistics Recommendation Details
  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(t('rec_logistics_title'), 20, 168);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...(state.appliedRecommendations.logistics ? secondaryColor : mutedTextColor));
  doc.text(state.appliedRecommendations.logistics ? 
    (state.language === 'fr' ? "STATUT : APPLIQUÉ (-45 tCO2e) | Budget: € | Difficulté: Facile | Timeline: 3 mois" : "STATUS: APPLIED (-45 tCO2e) | Budget: € | Difficulty: Easy | Timeline: 3 months") : 
    (state.language === 'fr' ? "STATUT : SIMULÉ NON APPLIQUÉ" : "STATUS: SIMULATED NOT APPLIED"), 20, 174);

  // Section 4: Benchmark
  doc.setTextColor(...primaryColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(state.language === 'fr' ? "4. Diagnostic Comparatif et Benchmark" : "4. Comparative Diagnostic & Benchmark", 20, 192);
  doc.line(20, 195, 190, 195);

  doc.setTextColor(...textColor);
  doc.setFontSize(10);
  const yoursBenchScaled = (totalEmissions / baseData.emissionsYTD * baseData.benchmark.yours);
  
  doc.setFont("helvetica", "bold");
  doc.text(state.language === 'fr' ? "Votre Performance :" : "Your Performance:", 20, 204);
  doc.setFont("helvetica", "normal");
  doc.text(`${yoursBenchScaled.toFixed(1)} t/salarié`, 62, 204);

  doc.setFont("helvetica", "bold");
  doc.text(state.language === 'fr' ? "Moyenne Sectorielle (Afrique) :" : "Sector Average (Africa):", 20, 210);
  doc.setFont("helvetica", "normal");
  doc.text(`${baseData.benchmark.sector} t/salarié`, 82, 210);

  doc.setFont("helvetica", "bold");
  doc.text(state.language === 'fr' ? "Moyenne Nationale :" : "National Average:", 20, 216);
  doc.setFont("helvetica", "normal");
  doc.text(`${baseData.benchmark.national} t/salarié`, 62, 216);

  // Benchmark Alert Box (Peach block)
  doc.setFillColor(...alertBgColor);
  doc.roundedRect(20, 224, 170, 16, 2, 2, 'F');
  doc.setTextColor(...alertTextColor);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "oblique");
  const diffPct = Math.round(((baseData.benchmark.sector - yoursBenchScaled) / baseData.benchmark.sector) * 100);
  const alertStr = state.language === 'fr' ? 
    `"Vous performez ${diffPct}% mieux que la moyenne régionale de votre secteur (Agro-industrie)."` : 
    `"You perform ${diffPct}% better than the regional average of your sector (Agro-industry)."`;
  doc.text(alertStr, 25, 234);

  // Footer green bar
  doc.setFillColor(...primaryColor);
  doc.rect(0, 275, 210, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const certStr = state.language === 'fr' ? 
    "Bilan carbone certifié conforme aux standards SBTi et GHG Protocol - ALAM Africa." : 
    "Carbon assessment certified compliant with SBTi and GHG Protocol standards - ALAM Africa.";
  doc.text(certStr, 20, 287);

  doc.save(`ALAM_Carbon_Report_${state.language.toUpperCase()}_YTD.pdf`);
}

// Switch views in Single Page Application
function switchView(hash) {
  const panels = document.querySelectorAll('.tab-content');
  panels.forEach(p => p.classList.add('hidden'));

  let targetId = 'tab-dashboard';
  if (hash === '#projects') targetId = 'tab-projects';
  else if (hash === '#ai-advisor') targetId = 'tab-ai-advisor';
  
  const activePanel = document.getElementById(targetId);
  if (activePanel) activePanel.classList.remove('hidden');

  if (hash === '#projects') {
    renderProjectsView();
  } else if (hash === '#ai-advisor') {
    renderChatHistory();
  }
}

// Render the Projects tab view dynamically
function renderProjectsView() {
  const container = document.getElementById('projects-list-container');
  if (!container) return;

  container.innerHTML = '';

  // Calculate stats dynamically
  let activeCount = 0;
  let plannedReduction = 0;
  let committedBudget = 0;
  let sbtiVal = baseData.sbtiAttainment;

  // Recalculate stats based on applied recommendations and custom projects
  state.projects.forEach(p => {
    let isProjectActive = false;
    let reductionVal = p.reduction;
    let budgetVal = p.budget;

    if (p.isRecommendation) {
      const isApplied = state.appliedRecommendations[p.id];
      isProjectActive = isApplied;
      p.progress = isApplied ? (p.id === 'solar' ? 40 : 20) : 0;
      p.statusOverride = isApplied ? 'active' : 'waiting';
    } else {
      isProjectActive = p.statusOverride === 'active' || p.statusOverride === 'completed';
    }

    if (isProjectActive) {
      activeCount++;
      committedBudget += budgetVal;
    }
    
    // Total planned reduction represents all projects in progress or planned
    plannedReduction += reductionVal;
  });

  // Calculate previsional SBTi attainment (same logic as dashboard)
  if (state.appliedRecommendations.solar) sbtiVal += recsDetails.solar.sbtiIncrease;
  if (state.appliedRecommendations.logistics) sbtiVal += recsDetails.logistics.sbtiIncrease;

  // Render stats cards
  const elActiveCount = document.getElementById('stat-active-count');
  const elTotalReduction = document.getElementById('stat-total-reduction');
  const elTotalBudget = document.getElementById('stat-total-budget');
  const elSbtiAttainment = document.getElementById('stat-sbti-attainment');

  if (elActiveCount) elActiveCount.innerText = activeCount;
  if (elTotalReduction) elTotalReduction.innerText = plannedReduction.toLocaleString();
  if (elTotalBudget) elTotalBudget.innerText = committedBudget.toLocaleString() + " €";
  if (elSbtiAttainment) elSbtiAttainment.innerText = `${sbtiVal}%`;

  // Render projects cards list
  state.projects.forEach(p => {
    const card = document.createElement('div');
    card.className = 'project-card';

    // Status Badge classes and labels
    let statusClass = 'status-waiting';
    let statusKey = 'status_waiting';
    
    if (p.statusOverride === 'active') {
      statusClass = 'status-active';
      statusKey = 'status_active';
    } else if (p.statusOverride === 'completed') {
      statusClass = 'status-completed';
      statusKey = 'status_completed';
    }

    // Determine category icon based on scope
    let scopeClass = 'scope1';
    let scopeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
    
    if (p.scope === 'Scope 2') {
      scopeClass = 'scope2';
      scopeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
    } else if (p.scope === 'Scope 3') {
      scopeClass = 'scope3';
      scopeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>';
    }

    const title = p.isRecommendation ? t(p.nameKey) : p.name;
    const difficultyText = p.difficultyKey ? t(p.difficultyKey) : p.difficulty;
    const timelineText = p.timelineKey ? t(p.timelineKey) : p.timeline;
    const responsibleText = p.responsibleKey ? t(p.responsibleKey) : p.responsible;

    card.innerHTML = `
      <div class="project-info-block">
        <div class="project-icon-box ${scopeClass}">
          ${scopeIcon}
        </div>
        <div class="project-text-details">
          <h3 class="project-card-title">${title}</h3>
          <span class="project-card-meta">${p.site} | ${p.scope}</span>
        </div>
      </div>
      
      <div class="project-metric-block">
        <span class="project-metric-lbl" data-i18n="th_volume">Réduction</span>
        <span class="project-metric-val text-reduction">-${p.reduction} tCO2e</span>
      </div>

      <div class="project-metric-block">
        <span class="project-metric-lbl" data-i18n="modal_budget">Budget</span>
        <span class="project-metric-val">${p.budget.toLocaleString()} €</span>
      </div>

      <div class="project-metric-block">
        <span class="project-metric-lbl" data-i18n="modal_difficulty">Difficulté</span>
        <span class="project-metric-val">${difficultyText}</span>
      </div>

      <div class="project-timeline-block">
        <span class="project-metric-lbl">${state.language === 'fr' ? 'Progression' : 'Progress'} (${p.progress}%)</span>
        <div class="timeline-progress-track">
          <div class="timeline-progress-fill" style="width: ${p.progress}%"></div>
        </div>
        <span class="project-card-meta">${state.language === 'fr' ? 'Délai : ' : 'Timeline: '}${timelineText}</span>
      </div>

      <span class="project-status-badge ${statusClass}" data-i18n="${statusKey}">${t(statusKey)}</span>
    `;

    container.appendChild(card);
  });
}
