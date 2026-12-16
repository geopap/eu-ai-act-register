// The EU AI Act rules this skill applies, as data. Every entry cites its article.
// Wording is our own summary of Regulation (EU) 2024/1689 as amended by Regulation (EU) 2026/1744.
// Indicative screening, not legal advice.

export const LEGAL_BASIS = {
  act: 'Regulation (EU) 2024/1689 (AI Act)',
  amendedBy: 'Regulation (EU) 2026/1744 (Digital Omnibus on AI), OJ L of 24 July 2026',
  checked: '2026-11-28',
  rulesVersion: '1.0.0',
};

// Article 5(1): prohibited practices. `from` = date the prohibition applies.
export const PROHIBITED = [
  { key: 'manipulation', ref: 'Art. 5(1)(a)', from: '2025-02-02', label: 'subliminal, manipulative or deceptive techniques that materially distort behaviour and are likely to cause significant harm' },
  { key: 'vulnerability', ref: 'Art. 5(1)(b)', from: '2025-02-02', label: 'exploiting vulnerabilities due to age, disability or a specific social or economic situation' },
  { key: 'intimate-imagery', ref: 'Art. 5(1)(ba)', from: '2026-12-02', label: 'generating or manipulating realistic intimate or sexually explicit material of an identifiable person without their explicit consent' },
  { key: 'csam', ref: 'Art. 5(1)(bb)', from: '2026-12-02', label: 'generating or manipulating child sexual abuse material' },
  { key: 'social-scoring', ref: 'Art. 5(1)(c)', from: '2025-02-02', label: 'scoring people on social behaviour or personal traits, leading to detrimental or unjustified treatment' },
  { key: 'crime-prediction', ref: 'Art. 5(1)(d)', from: '2025-02-02', label: 'predicting the risk of a person committing a crime based solely on profiling or personality traits' },
  { key: 'face-scraping', ref: 'Art. 5(1)(e)', from: '2025-02-02', label: 'building facial-recognition databases by untargeted scraping of facial images from the internet or CCTV' },
  { key: 'emotion-workplace', ref: 'Art. 5(1)(f)', from: '2025-02-02', label: 'inferring emotions of people in the workplace or in education, except for medical or safety reasons' },
  { key: 'biometric-categorisation', ref: 'Art. 5(1)(g)', from: '2025-02-02', label: 'categorising people by biometric data to infer race, political opinions, trade-union membership, religion, sex life or sexual orientation' },
  { key: 'realtime-rbi', ref: 'Art. 5(1)(h)', from: '2025-02-02', label: 'real-time remote biometric identification in publicly accessible spaces for law enforcement' },
];

// Annex III: high-risk use cases (Art. 6(2)).
export const ANNEX_III = [
  { key: 'biometric', ref: 'Annex III(1)', area: 'Biometrics', label: 'remote biometric identification, biometric categorisation or emotion recognition (where not prohibited)' },
  { key: 'critical-infra', ref: 'Annex III(2)', area: 'Critical infrastructure', label: 'a safety component in managing critical digital infrastructure, road traffic, or the supply of water, gas, heating or electricity' },
  { key: 'education', ref: 'Annex III(3)', area: 'Education', label: 'admission, evaluating learning outcomes, steering learning, or monitoring students during tests' },
  { key: 'recruitment', ref: 'Annex III(4)(a)', area: 'Employment', label: 'recruitment or selection: targeted job ads, filtering applications, evaluating candidates' },
  { key: 'workforce', ref: 'Annex III(4)(b)', area: 'Employment', label: 'decisions on promotion or termination, task allocation based on behaviour or traits, or monitoring and evaluating performance' },
  { key: 'public-benefits', ref: 'Annex III(5)(a)', area: 'Essential services', label: 'eligibility for public assistance benefits and services' },
  { key: 'credit', ref: 'Annex III(5)(b)', area: 'Essential services', label: 'creditworthiness assessment or credit scoring of natural persons (fraud detection is excluded)' },
  { key: 'insurance', ref: 'Annex III(5)(c)', area: 'Essential services', label: 'risk assessment and pricing for life or health insurance' },
  { key: 'emergency', ref: 'Annex III(5)(d)', area: 'Essential services', label: 'evaluating or triaging emergency calls and dispatching emergency services' },
  { key: 'law-enforcement', ref: 'Annex III(6)', area: 'Law enforcement', label: 'uses by or on behalf of law-enforcement authorities' },
  { key: 'migration', ref: 'Annex III(7)', area: 'Migration and border control', label: 'uses in migration, asylum or border-control management' },
  { key: 'justice', ref: 'Annex III(8)', area: 'Justice and democracy', label: 'assisting judicial decisions, or influencing elections or voting behaviour' },
];

// Article 6(3): an Annex III system is not high-risk if it poses no significant risk and meets one
// of these conditions. Never available when the system profiles natural persons.
export const DEROGATIONS = [
  { key: 'narrow-task', ref: 'Art. 6(3)(a)', label: 'performs a narrow procedural task' },
  { key: 'improves-human', ref: 'Art. 6(3)(b)', label: 'improves the result of a previously completed human activity' },
  { key: 'detects-patterns', ref: 'Art. 6(3)(c)', label: 'detects decision patterns or deviations without replacing or influencing the human assessment without proper review' },
  { key: 'preparatory', ref: 'Art. 6(3)(d)', label: 'performs a preparatory task to an assessment' },
];

// Article 50: transparency. `duty` says who carries it.
export const TRANSPARENCY = [
  { key: 'interaction', ref: 'Art. 50(1)', duty: 'provider', label: 'people interact with it directly (chatbot, voice assistant, agent)', obligation: 'Design it so that people are told they are interacting with an AI system, unless that is obvious from the context.' },
  { key: 'synthetic', ref: 'Art. 50(2)', duty: 'provider', label: 'it generates synthetic audio, image, video or text', obligation: 'Mark the outputs in a machine-readable format so they can be detected as artificially generated or manipulated.' },
  { key: 'emotion', ref: 'Art. 50(3)', duty: 'deployer', label: 'it recognises emotions or categorises people biometrically (where not prohibited)', obligation: 'Inform the people exposed to it that the system is in operation.' },
  { key: 'deepfake', ref: 'Art. 50(4)', duty: 'deployer', label: 'it produces deep fakes (realistic content resembling real people, places or events)', obligation: 'Disclose that the content has been artificially generated or manipulated.' },
  { key: 'public-text', ref: 'Art. 50(4)', duty: 'deployer', label: 'it generates text published to inform the public on matters of public interest', obligation: 'Disclose that the text was AI-generated, unless it has undergone human review and a person holds editorial responsibility.' },
];

export const DATES = {
  prohibitionsOriginal: '2025-02-02',
  literacy: '2025-02-02',
  literacyAmended: '2026-07-27',
  gpai: '2025-08-02',
  general: '2026-08-02',
  newProhibitions: '2026-12-02',
  art50_2Legacy: '2026-12-02',
  highRiskAnnexIII: '2027-12-02',
  highRiskAnnexI: '2028-08-02',
  publicAuthorities: '2030-08-02',
};

export const TIMELINE = [
  { date: DATES.prohibitionsOriginal, what: 'Prohibited practices, Art. 5(1)(a)–(h), and AI literacy, Art. 4' },
  { date: DATES.gpai, what: 'Obligations for providers of general-purpose AI models (Chapter V)' },
  { date: DATES.literacyAmended, what: 'Amended AI literacy duty: take measures to support AI literacy; no specific level must be guaranteed' },
  { date: DATES.general, what: 'General application, including transparency duties (Art. 50); national authorities supervise and enforce' },
  { date: DATES.newProhibitions, what: 'New prohibitions, Art. 5(1)(ba) and (bb); Art. 50(2) marking for generative systems already on the market' },
  { date: DATES.highRiskAnnexIII, what: 'High-risk obligations for Annex III systems' },
  { date: DATES.highRiskAnnexI, what: 'High-risk obligations for systems in products covered by Annex I' },
  { date: DATES.publicAuthorities, what: 'High-risk systems used by public authorities, already on the market: full compliance' },
];

// Obligations by role and class. Each item cites its article.
export const OBLIGATIONS = {
  prohibited: [
    { text: 'Do not place on the market, put into service or use it for this purpose. Stop, or redesign it so that it no longer falls under the prohibition.', ref: 'Art. 5' },
    { text: 'Fines for prohibited practices go up to €35 million or 7% of worldwide annual turnover, whichever is higher.', ref: 'Art. 99(3)' },
  ],
  highProvider: [
    { text: 'Risk management system across the life cycle', ref: 'Art. 9' },
    { text: 'Data governance for training, validation and test data, including bias examination', ref: 'Art. 10' },
    { text: 'Technical documentation, and automatic logging', ref: 'Art. 11, 12' },
    { text: 'Instructions for use for deployers, and design for effective human oversight', ref: 'Art. 13, 14' },
    { text: 'Accuracy, robustness and cybersecurity', ref: 'Art. 15' },
    { text: 'Quality management system', ref: 'Art. 17' },
    { text: 'Conformity assessment, EU declaration of conformity and CE marking before placing on the market or putting into service', ref: 'Art. 43, 47, 48' },
    { text: 'Registration in the EU database', ref: 'Art. 49(1)' },
    { text: 'Post-market monitoring and serious-incident reporting', ref: 'Art. 72, 73' },
  ],
  highDeployer: [
    { text: 'Use it in line with the provider’s instructions for use', ref: 'Art. 26(1)' },
    { text: 'Assign human oversight to people with the necessary competence, training and authority', ref: 'Art. 26(2)' },
    { text: 'Make sure the input data you control is relevant and sufficiently representative', ref: 'Art. 26(4)' },
    { text: 'Monitor operation, inform the provider of risks, and suspend use if needed', ref: 'Art. 26(5)' },
    { text: 'Keep the logs under your control for at least six months', ref: 'Art. 26(6)' },
    { text: 'Inform the people affected that a high-risk AI system is used to make or support decisions about them', ref: 'Art. 26(11)' },
    { text: 'Give affected people an explanation of the AI system’s role in decisions that significantly affect them, on request', ref: 'Art. 86' },
  ],
  highDeployerWorkplace: { text: 'Before using it at work, inform workers’ representatives and the affected workers', ref: 'Art. 26(7)' },
  highDeployerFria: { text: 'Carry out a fundamental rights impact assessment before first use', ref: 'Art. 27' },
  highDeployerPublic: { text: 'Public-authority deployers: register the use in the EU database', ref: 'Art. 26(8), 49(3)' },
  derogation: [
    { text: 'Document why the system is not high-risk before placing it on the market or putting it into service, and provide that assessment to authorities on request', ref: 'Art. 6(4)' },
    { text: 'Register the system in the EU database (content simplified by Regulation (EU) 2026/1744)', ref: 'Art. 49(2)' },
  ],
  literacy: { text: 'Take measures to support the AI literacy of staff and others operating or using it on your behalf, suited to their role and the context. No certificate or specific level is required; keep an internal record.', ref: 'Art. 4' },
};

export const TIER_LABEL = {
  'out-of-scope': 'Out of scope',
  prohibited: 'Prohibited',
  high: 'High-risk',
  limited: 'Transparency duties',
  minimal: 'Minimal risk',
};

// Review triggers that apply to every system, whatever its class.
export const GENERAL_TRIGGERS = [
  'A new purpose, or a new group of users',
  'New kinds of data, especially personal or sensitive data',
  'More autonomy: from suggesting to deciding, or less human review of its results',
  'A new vendor, model or major version, or a change to how you modified it',
  'Use in new countries, especially the first use of its output in the EU',
  'An incident, a complaint, or a wrong result that affected someone',
];

// Where AI tools that are missing from the list usually are (the "thirteenth tool").
export const DISCOVERY = [
  'Spend: expense reports, company cards and purchase orders for AI subscriptions',
  'AI features switched on inside software you already use: CRM, HR and recruiting, helpdesk, office suite, analytics, ERP (check admin settings and vendor release notes)',
  'Browser extensions and plug-ins: writing assistants, translators, summarisers',
  'Meeting recorders and note-takers that join calls',
  'Single sign-on and app logs: new apps connected with company accounts',
  'IT and data teams: scripts, models, API keys and cloud bills for AI services',
  'Suppliers and agencies that use AI on your behalf, for example to screen applicants or answer customers',
  'Ask each team: "Which tools help you write, analyse, decide or talk to customers, including free ones?"',
];
