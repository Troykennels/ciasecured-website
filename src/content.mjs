// Website copy. Plain British English: specific nouns, short sentences,
// no slogans, no invented clients, numbers or claims.

export const SITE = {
  email: 'client_support@ciasecuredgrc.com',
  portal: 'https://hub.ciasecuredgrc.com/',
};

// The five stages used on every CIASecured project.
export const STAGES = [
  {
    name: 'Scope',
    we: 'Agree what is in and out: which services, locations, systems and suppliers. Write down what you already have so nobody repeats it.',
    you: 'Someone who knows the business, and a couple of hours with the people who run your systems.',
    leave: 'A scope statement everyone has signed off.',
  },
  {
    name: 'Assess',
    we: 'Go through each requirement, record whether it is met, partly met or missing, and attach the evidence that already exists.',
    you: 'Answers to our questions, and access to the documents and settings we need to see.',
    leave: 'A gap assessment with a result for every requirement.',
  },
  {
    name: 'Treat',
    we: 'Turn the gaps into a plan. Each action gets an owner, a date and a reason it matters. Then we work through it with you.',
    you: 'Decisions on risk, and time from the people making the changes.',
    leave: 'A risk treatment plan your leadership has approved.',
  },
  {
    name: 'Document',
    we: 'Write or rework policies and procedures so they describe how you actually work, rather than a template.',
    you: 'Read the drafts, tell us what is wrong, and approve them.',
    leave: 'Approved documents that match day-to-day practice.',
  },
  {
    name: 'Verify',
    we: 'Check the evidence the way an auditor would and write down, plainly, what is ready and what is not.',
    you: 'Close the last actions, then take it forward with a clear handover.',
    leave: 'A readiness review and a handover note for your team.',
  },
];

export const NOT_INCLUDED = 'Certification or attestation by an independent body, legal advice, technical work by your own suppliers and third-party fees are only included if we agree them in writing.';

export const SERVICES = [
  {
    slug: 'audit-compliance',
    photo: 'analyst-monitors',
    title: 'Audit & compliance',
    short: 'From a gap assessment to evidence an auditor can follow.',
    h1: 'Get ready for an audit, and know where you stand before it starts',
    lead: 'We assess you against the framework you need, help you close the gaps and organise the evidence so the auditor can follow it. This works for ISO/IEC 27001, SOC 2, PCI DSS and most of the frameworks we list.',
    when: [
      'A certification or attestation date has been set.',
      'A customer or tender asks for a named standard.',
      'A previous audit raised findings that are still open.',
    ],
    steps: [
      ['Agree the scope', 'Which services, locations and systems the audit will cover, and which framework edition applies.'],
      ['Assess every requirement', 'A result for each one (met, partly met or missing) with the evidence that supports it.'],
      ['Close the gaps', 'A prioritised plan with named owners. We work through the actions with your team rather than handing over a list.'],
      ['Check readiness', 'Before the external audit, we review the evidence as the auditor would and tell you honestly what is still weak.'],
    ],
    outputs: [
      ['Gap assessment', 'A result and an owner for every requirement in scope.'],
      ['Remediation plan', 'Actions in priority order, with dates and the people responsible.'],
      ['Policies and procedures', 'Written or reworked so they match how you operate.'],
      ['Evidence register', 'Each piece of evidence linked to the requirement it supports.'],
      ['Readiness review', 'A short, plain account of what is ready and what is not.'],
    ],
  },
  {
    slug: 'third-party-risk-management',
    photo: 'agreement',
    title: 'Third-party risk management',
    short: 'Know which suppliers matter and what to check with each.',
    h1: 'Know which suppliers you depend on, and what could go wrong with each',
    lead: 'Most security questionnaires now ask how you manage your own suppliers. We help you list them, decide which ones matter, review them in proportion to the risk and keep that review going.',
    when: [
      'A customer questionnaire asks how you assess your suppliers.',
      'Cloud or outsourced services hold your data or run your operations.',
      'A framework you are adopting has supplier requirements, such as ISO/IEC 27001 controls 5.19 to 5.22.',
    ],
    steps: [
      ['List suppliers and services', 'Who you rely on, what they do for you, what information they can reach and who owns each relationship.'],
      ['Decide which ones matter', 'Simple tiers based on the data and services involved, so the effort goes where the risk is.'],
      ['Review in proportion', 'Contract terms, certificates and reports, or a questionnaire, depending on the tier.'],
      ['Record decisions and repeat', 'What you accepted, what you asked the supplier to fix and when you will look again.'],
    ],
    outputs: [
      ['Supplier inventory', 'Suppliers, services, data access and an owner for each.'],
      ['Risk tiers', 'Agreed criteria and the tier each supplier sits in.'],
      ['Due-diligence records', 'What was reviewed, what was found and what was decided.'],
      ['Contract checklist', 'The security and privacy terms to look for in supplier agreements.'],
      ['Review schedule', 'When each supplier is due to be looked at again.'],
    ],
  },
  {
    slug: 'governance-risk',
    photo: 'team-review',
    title: 'Governance & risk',
    short: 'Scope, a way to measure risk, and who decides what.',
    h1: 'Decide what is in scope, what the risks are and who owns them',
    lead: 'Before any controls are built, someone has to agree the boundaries, how risk will be measured and who signs things off. We help you set that up so later decisions are quicker and easier to defend.',
    when: [
      'You are starting a programme and need a scope everyone agrees on.',
      'Risks are talked about but not recorded, scored or owned.',
      'Leadership needs a clear picture before approving decisions.',
    ],
    steps: [
      ['Set the boundaries', 'The activities, systems, locations and people the programme covers, and the reasons for anything left out.'],
      ['Agree a risk method', 'How likelihood and impact are scored, and what level of risk the organisation will accept.'],
      ['Assess and decide', 'Identify the risks, score them and record a treatment decision with an owner for each.'],
      ['Assign responsibilities', 'Who implements, who reviews and who approves, written down where everyone can see it.'],
    ],
    outputs: [
      ['Scope statement', 'The activities, systems and outcomes the programme covers.'],
      ['Risk method', 'Scoring criteria and the agreed level of acceptable risk.'],
      ['Risk register', 'Each risk with its score, owner and treatment decision.'],
      ['Responsibilities', 'A clear record of who implements, reviews and approves.'],
      ['Delivery plan', 'Actions in priority order, with dependencies and review points.'],
    ],
  },
  {
    slug: 'security-implementation',
    photo: 'datacentre-engineer',
    title: 'Security implementation',
    short: 'Controls and procedures your team can keep running.',
    h1: 'Put the right controls in place, in a way your team can keep running',
    lead: 'We turn requirements into practical changes: access reviews, change management, backups, logging and incident handling. We plan them with your team, help carry them out and write the procedures around how your systems really work.',
    when: [
      'The gap assessment is done and the actions now need doing.',
      'Policies exist, but day-to-day practice does not match them.',
      'You need evidence that controls operate, not only that they are written down.',
    ],
    steps: [
      ['Plan the changes', 'Each control linked to the requirement it meets, the system it affects and the person who will run it.'],
      ['Work through them together', 'We help your team make the changes in a sensible order, starting with the ones that matter most.'],
      ['Write the procedures', 'Short, specific instructions based on your tools and your people.'],
      ['Collect the evidence', 'Records that show each control running, gathered as you go rather than at the end.'],
    ],
    outputs: [
      ['Control implementation plan', 'Actions linked to requirements and to the people responsible.'],
      ['Working procedures', 'Written around the systems and processes your team operates.'],
      ['Implementation record', 'Evidence, review notes and decisions for the work completed.'],
      ['Operational handover', 'What is finished, what is outstanding and who owns it next.'],
    ],
  },
  {
    slug: 'privacy-programmes',
    photo: 'laptop-collaboration',
    title: 'Privacy programmes',
    short: 'GDPR, UK GDPR and other privacy laws, put into practice.',
    h1: 'Handle personal data properly, in every country you operate in',
    lead: 'We map what personal data you hold, where it goes and why, then put in place the records, notices and procedures that GDPR, UK GDPR and similar laws expect. We are not a law firm; where you need legal advice, we will say so.',
    when: [
      'You are expanding into a new country or region.',
      'A customer contract includes data protection terms you now have to meet.',
      'A rights request or an incident has shown up gaps.',
    ],
    steps: [
      ['Map the data', 'What personal data you hold, where it comes from, where it goes and which laws apply in each place.'],
      ['Assign owners', 'A named owner and a clear purpose for each processing activity.'],
      ['Write the procedures', 'Rights requests, retention, incidents and supplier terms, written for the people who will use them.'],
      ['Review and follow up', 'Check the procedures work in practice and record what still needs attention.'],
    ],
    outputs: [
      ['Record of processing', 'What you process, where, why and on what basis.'],
      ['Operational owners', 'Named owners and decision points for each activity in scope.'],
      ['Policies and procedures', 'Covering rights requests, retention and breach handling.'],
      ['Follow-up record', 'Work completed and the next actions that need attention.'],
    ],
  },
  {
    slug: 'assurance-preparation',
    photo: 'compliance-meeting',
    title: 'Assurance preparation',
    short: 'Evidence organised before the auditor arrives.',
    h1: 'Organise the evidence before the auditor asks for it',
    lead: 'If most of the work is done but the proof is scattered, we gather it, check it against each requirement and tell you plainly what is ready and what is not.',
    when: [
      'An audit window is a few weeks away.',
      'Evidence lives in email threads, shared drives and people\'s heads.',
      'You want an honest view of readiness before paying for an external audit.',
    ],
    steps: [
      ['Agree the review scope', 'Which requirements, systems and period the auditor will look at.'],
      ['Gather and organise', 'Collect the evidence and file it against the requirement it supports.'],
      ['Find the gaps', 'Missing evidence, weak evidence and open questions, each with an owner.'],
      ['Review readiness', 'Walk through it as the auditor would and agree what to fix first.'],
    ],
    outputs: [
      ['Evidence structure', 'Records organised around the requirements and scope.'],
      ['Gap and action record', 'Missing evidence and open work, each with an owner.'],
      ['Readiness review', 'An honest summary of what is ready and what is not.'],
      ['Handover note', 'What has been done and what still needs to happen.'],
    ],
  },
];

// What each framework is, in plain terms, and who usually needs it.
export const FRAMEWORK_COPY = {
  'iso27001-2022': {
    about: 'ISO/IEC 27001 asks you to run an information security management system: a defined scope, a repeatable way of assessing risk, a Statement of Applicability covering the 93 Annex A controls, and evidence that the system is reviewed and improved. Certification is carried out by an accredited certification body.',
    who: 'Often asked for by enterprise customers, public-sector buyers and partners outside the US.',
  },
  'checkpoint-ccpa': {
    about: 'The California Consumer Privacy Act, as amended by the CPRA, gives California residents rights over their personal information: to know what is collected, to delete or correct it, and to opt out of its sale or sharing. It applies to for-profit businesses that meet certain revenue or data-volume thresholds.',
    who: 'Relevant if you sell to, or hold data about, people in California.',
  },
  'checkpoint-cis-v8': {
    about: 'The CIS Critical Security Controls are 18 prioritised groups of safeguards, from keeping an inventory of your assets to responding to incidents. Three Implementation Groups let you start with essential protections and build up from there.',
    who: 'A practical starting point if you have no formal standard yet, and a common reference in insurance and customer questionnaires.',
  },
  'checkpoint-dpdpa': {
    about: 'India\'s Digital Personal Data Protection Act 2023 sets duties for organisations that process the digital personal data of people in India: notice and consent, limits on purpose, security safeguards, breach reporting and rights for individuals. The detailed rules set out how and when each obligation applies.',
    who: 'Relevant if you process personal data of people in India.',
  },
  'cyber-essentials-plus': {
    about: 'Cyber Essentials Plus is the higher level of the UK government-backed Cyber Essentials scheme, run by IASME for the National Cyber Security Centre. It covers the same five technical controls as Cyber Essentials: firewalls, secure configuration, security update management, user access control and malware protection. The difference is the evidence: instead of relying on a self-assessment, an assessor tests a sample of your devices and accounts in a hands-on technical audit. You need Cyber Essentials first, and the Plus audit must be completed within three months of it. Certificates are usually renewed every year.',
    who: 'Asked for in UK public sector and defence supply chains, and by customers and insurers who want independent testing rather than a self-assessment alone.',
  },
  'checkpoint-gdpr': {
    about: 'The GDPR applies to organisations that process personal data of people in the EU, including many based outside it. In practice it means knowing what data you hold and why, having a lawful basis, keeping records of processing, handling rights requests and reporting certain breaches within 72 hours.',
    who: 'Relevant if you have customers, staff or users in the EU.',
  },
  'checkpoint-hipaa': {
    about: 'HIPAA protects health information in the United States. Covered entities and their business associates must meet the Privacy, Security and Breach Notification Rules. The Security Rule expects a documented risk analysis and administrative, physical and technical safeguards.',
    who: 'Healthcare providers, health plans and suppliers that handle US patient data.',
  },
  'checkpoint-ndpr': {
    about: 'The Nigeria Data Protection Regulation 2019 set out how organisations must collect and process the personal data of people in Nigeria. It has since been followed by the Nigeria Data Protection Act 2023, overseen by the Nigeria Data Protection Commission, so we start by confirming which obligations apply to you.',
    who: 'Relevant if you process personal data of people in Nigeria.',
  },
  'checkpoint-pcidss': {
    about: 'PCI DSS sets security requirements for anyone who stores, processes or transmits payment card data. Version 4 has 12 principal requirements. How you show compliance depends on your role and volume: a self-assessment questionnaire, or an assessment by a Qualified Security Assessor.',
    who: 'Merchants and service providers that handle card payments.',
  },
  'checkpoint-popia': {
    about: 'South Africa\'s Protection of Personal Information Act sets eight conditions for processing personal information lawfully, requires an Information Officer and is enforced by the Information Regulator.',
    who: 'Relevant if you process personal information in South Africa.',
  },
  'checkpoint-sama-csf': {
    about: 'The Saudi Central Bank\'s Cyber Security Framework applies to the organisations it regulates, such as banks, insurers and finance companies. It covers leadership and governance, risk management and compliance, operations and technology, and third parties, measured against maturity levels.',
    who: 'SAMA-regulated organisations in Saudi Arabia, and the suppliers they depend on.',
  },
  'checkpoint-soc2': {
    about: 'A SOC 2 report is an independent opinion, issued by a licensed CPA firm, on your controls against the AICPA Trust Services Criteria. Security is always in scope; availability, processing integrity, confidentiality and privacy are optional. A Type II report covers how the controls operated over a period, usually several months.',
    who: 'Usually requested by US customers of software and service providers.',
  },
  'checkpoint-sox': {
    about: 'For companies listed in the US, the Sarbanes-Oxley Act requires effective internal control over financial reporting. IT general controls are the part that covers the systems behind the numbers: user access, change management and IT operations.',
    who: 'US-listed companies, their subsidiaries and the service organisations that support them.',
  },
  'checkpoint-uae-pdpl': {
    about: 'The UAE\'s Federal Decree-Law No. 45 of 2021 sets the rules for processing personal data in the UAE. Some free zones, such as DIFC and ADGM, have their own data protection laws, so the first job is working out which regime applies.',
    who: 'Organisations processing personal data in the United Arab Emirates.',
  },
  'checkpoint-uk-gdpr': {
    about: 'UK GDPR, read with the Data Protection Act 2018, is the UK\'s version of the GDPR and is regulated by the Information Commissioner\'s Office. The core duties are close to the EU GDPR, but there are differences, especially around international transfers.',
    who: 'Any organisation processing personal data of people in the UK.',
  },
  'iso22301-2019': {
    about: 'ISO 22301 sets out a business continuity management system: work out which activities matter most through a business impact analysis, plan how to keep them going or recover them, and test those plans regularly.',
    who: 'Organisations whose customers or regulators expect proof that critical services survive disruption.',
  },
  'iso27701-2025': {
    about: 'ISO/IEC 27701 covers privacy information management: how an organisation governs the personal data it handles as a controller or a processor. It is often used alongside ISO/IEC 27001 and can help show how you meet privacy laws such as the GDPR.',
    who: 'Organisations with an ISO/IEC 27001 programme that also need to show how they manage privacy.',
  },
  'iso42001-2023': {
    about: 'ISO/IEC 42001 is the management system standard for artificial intelligence. It asks you to set an AI policy, assess the risks and impacts of the AI systems you build or use, and apply controls across their life cycle.',
    who: 'Organisations that develop, provide or rely heavily on AI systems.',
  },
  'iso9001-2026': {
    about: 'ISO 9001 is the quality management standard: understand what your customers require, control the processes that deliver it and improve based on what you measure. Our library follows the 2026 edition.',
    who: 'Organisations whose customers or tenders ask for a certified quality system.',
  },
  'nist-csf-2': {
    about: 'The NIST Cybersecurity Framework 2.0 groups security outcomes under six functions: Govern, Identify, Protect, Detect, Respond and Recover. It is voluntary and flexible, which makes it useful for setting a target and measuring progress towards it.',
    who: 'Any sector. Often used to report security to boards and to US partners.',
  },
  'nist-ssdf-1.1': {
    about: 'The Secure Software Development Framework (NIST SP 800-218) describes practices for building secure software in four groups: prepare the organisation, protect the software, produce well-secured software, and respond to vulnerabilities.',
    who: 'Software producers, especially those selling to the US federal government.',
  },
  'nist800171-r3': {
    about: 'NIST SP 800-171 sets requirements for protecting Controlled Unclassified Information held in non-federal systems. Revision 3 aligns its requirements more closely with NIST SP 800-53.',
    who: 'US government and defence suppliers that handle Controlled Unclassified Information.',
  },
  'nist80053-r5': {
    about: 'NIST SP 800-53 Revision 5 is a large catalogue of security and privacy controls in 20 families. Organisations select and tailor the controls they need, often starting from the baselines in SP 800-53B.',
    who: 'US federal systems and their contractors, and anyone who wants a detailed control catalogue.',
  },
  'owasp-asvs-5': {
    about: 'The OWASP Application Security Verification Standard lists security requirements for web applications and APIs at three levels of depth, so you can set a clear, testable bar for an application. Our library uses version 5.0.0.',
    who: 'Teams building or buying web applications that need a testable security standard.',
  },
};

// How each kind of library coverage is described, everywhere on the site.
export const COVERAGE = {
  'clause-guidance': { tag: 'In-depth guidance', text: 'We use our own clause-by-clause guidance to structure the work. You will still need the official standard for the authoritative requirements.' },
  'full-source': { tag: 'Source catalogue', text: 'We work from the framework\'s published catalogue. The version, scope and evidence still need to be agreed for each project.' },
  'checkpoint': { tag: 'Practitioner checklist', text: 'A shorter set of our own checkpoints, used to scope and focus the work. It is not the full official or legal text, so applicable requirements are confirmed for each project.' },
};

export const HOME_FAQ = [
  ['We have already started. Can you pick it up from where we are?', 'Yes, and that is common. We look at what is already done first, so you do not pay for it twice, then agree what is left.'],
  ['We do not know which framework we need. Is that a problem?', 'No. Tell us what is driving it: a customer contract, a tender, a regulator or a new market. We will explain the options and what each involves before you commit to anything.'],
  ['Do you issue the certificate?', 'No. Certification and attestation are done by independent bodies, such as an accredited certification body for ISO/IEC 27001 or a CPA firm for SOC 2. We get you ready for them. Their fees are separate unless we have agreed otherwise in writing.'],
  ['How much does it cost?', 'It depends on the scope: how many services and locations are involved, what already exists and how much of the work your team wants to do itself. After a first conversation we send a written proposal with a fixed scope. <a href="pricing.html">How we price</a>'],
  ['What happens when I send an enquiry?', 'Your message is sent to CIASecured, a confirmation appears on screen and we email you a short confirmation. We reply by email to talk through the requirement and whether we are the right fit.'],
];

export const PRICING_FAQ = [
  ['Why is there no price list?', 'Two projects for the same framework can need very different amounts of work. A fixed package would mean either paying for things you already have or finding gaps after you have signed. We would rather scope it properly.'],
  ['Can we ask for help with just one part?', 'Yes. Tell us the gap or task. A first conversation sets the boundaries and how it fits with what you already have.'],
  ['Are the auditor\'s or certification body\'s fees included?', 'No. External assessment and certification fees are separate unless the proposal says otherwise.'],
  ['What happens after we send the form?', 'We reply by email to talk through the requirement, clarify the scope and agree whether a proposal makes sense. Sending the form does not book a meeting or commit you to anything.'],
];
