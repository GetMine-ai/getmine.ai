export const betaAllowance = 'The beta includes a free allowance of Mina credits.';
export const betaUsage = `${betaAllowance} Credits are deducted based on your usage.`;
export const betaTopUp = 'If you run out, you can top up.';
export const betaCredits = `${betaUsage} ${betaTopUp}`;

// Approved website wording and displayed dates for Privacy, Trust and Open Beta Terms.
// Keep the regulatory pack in sync with this module. See docs/regulatory-changes.md.
// Date decisions are per document. Keep the original publication date separate.
export const updatedLabel = 'Last updated:';
export const privacyLink = { label: 'privacy policy', url: '/privacy' } as const;

export const visitCounting = {
  url: '/privacy?count=off#visit-counting',
  action: 'Turn this off for this browser',
  status: 'Visit counting is off for this browser. Turn it back on.',
} as const;

export const privacyPolicy = {
  pageTitle: 'Privacy policy | GetMine.ai',
  description: 'The GetMine privacy policy for the desktop app, getmine.ai website and Mina on WhatsApp.',
  contentsLabel: 'Privacy policy sections',
  summaryLabel: 'In short:',
  title: 'Privacy policy',
  eyebrow: 'Privacy',
  navigation: { mina: 'Mina and AI', whatsapp: 'WhatsApp', leaving: 'Leaving', providers: 'Providers' },
  organisation: 'GetMine Ltd',
  version: 'Version 2.1',
  published: '27 July 2026',
  reviewStatus: '',
  scope: 'This policy covers the GetMine app, the getmine.ai website and Mina on WhatsApp.',
  summary:
    'your encrypted Health Vault stays on your computer. We keep no central copy of your vault, and we train no AI model on your health records. If you choose to use Mina on WhatsApp, the messages and files you exchange also pass through WhatsApp, as explained below. We hold only what we need to run the beta.',
  beta: {
    heading: 'The beta, plainly',
    paragraphs: [
      'GetMine is early software for adults (18 and over). Mina helps you organise your health information. She is not a doctor and does not diagnose, so check anything important with a clinician. Keep your own copies of anything you can’t afford to lose.',
    ],
  },
  vault: {
    heading: 'Your Health Vault: yours, on your computer',
    paragraphs: [
      'Everything you add or connect is kept in your encrypted vault on your computer. GetMine keeps no central copy of your vault. When you connect a service, use Mina or exchange messages on WhatsApp, the information needed for that task passes through GetMine’s server.',
      'Your vault is encrypted, so only you can open it, with your password or the twelve recovery words you get when you create it. Keep those words somewhere safe.',
      'If you delete GetMine, your health records stay on your computer’s hard disk. Only the GetMine app and Mina go.',
    ],
  },
  mina: {
    heading: 'When Mina helps you',
    paragraphs: [
      'You give permission in the app before Mina uses Anthropic’s AI service to answer your questions or read what you add.',
      'Our server relays only what Anthropic needs for the task. This can include your question, what Mina remembers about you, relevant parts of your records and what you add. We never send your whole vault or your passwords. Anthropic normally deletes requests and replies within 30 days, with exceptions for certain services, agreements and legal or safety requirements.',
      'GetMine keeps no central copy of your health records and does not use them to train AI models.',
    ],
  },
  whatsapp: {
    heading: 'Using Mina on WhatsApp',
    paragraphs: [
      'When you use Mina on WhatsApp, GetMine acts as a relay, passing messages and files between WhatsApp and your computer. Their contents are handled temporarily in server memory for delivery and are not retained as records on our servers.',
      'WhatsApp is optional. When you use it, Meta’s WhatsApp Business Platform carries messages and files between you and your vault. WhatsApp’s privacy and retention policies apply to what you send and receive, including any health information.',
      'To help keep your health information private on your phone, we strongly recommend turning on WhatsApp’s Chat Lock for your conversation with Mina.',
      'Disconnecting WhatsApp from GetMine stops future exchanges but does not erase messages already delivered to your chat or saved in backups.',
    ],
    policyIntro: 'WhatsApp’s own processing and retention are described in its ',
    policyLabel: 'Privacy Policy',
    policyUrl: 'https://www.whatsapp.com/legal/privacy-policy',
  },
  sources: {
    heading: 'Connected health and care records',
    paragraphs: [
      'You can sync records from our partner Patients Know Best to your vault, including records from participating hospitals and clinics. Currently, GP records are available only from practices in England. We keep a secure key while you’re connected to Patients Know Best and a record of when you connect and disconnect. Disconnecting in GetMine removes the link to your Patients Know Best account.',
    ],
  },
  holdings: {
    heading: 'What we hold',
    paragraphs: [
      'We hold only what we need to run the beta: your account details, such as your email address and your consent; where your GetMine installer came from, to administer referrals; how much you use Mina, and any credit you buy; and your feedback, if you send it.',
      'To improve GetMine, we collect basic demographic information and track how you use the app. This never includes the contents of your records, your questions or Mina’s answers. Please keep health details out of your feedback.',
    ],
    website: 'On our website, we count how many people visit and what they read, as daily totals only: no cookies, and nothing that identifies you.',
    whatsapp: 'If you set up GetMine through WhatsApp, we collect the same setup details through that conversation, together with your WhatsApp number. If you connect WhatsApp, we keep your number to manage your WhatsApp connection. We delete it when you leave GetMine.',
  },
  leaving: {
    heading: 'When you leave the beta',
    body: 'We delete this from active records when you leave the beta. Copies may remain until backups expire or are replaced. We keep technical logs for up to 30 days, proof of your consent for 6 years after you leave and billing records including payment references for 7 years. Card details go to our payment provider, Stripe, never to us.',
  },
  providers: {
    heading: 'Who we share information with',
    body: 'A few third-party providers help us run the beta: Stripe for payments, an email provider for our emails, hosting providers for our website and server, and Meta for WhatsApp exchanges. The “When Mina helps you” and “Using Mina on WhatsApp” sections explain when information sent to providers may contain health information. Where we transfer information outside the UK, we use recognised protections. You can ask us for a copy of any safeguards we rely on. We hold this to run the beta you joined, to improve GetMine, and to keep the accounts the law requires.',
  },
  rights: {
    heading: 'Your rights',
    paragraphs: [
      'You can withdraw your consent by leaving the beta in the app. Your vault stays with you. You can ask for a copy of the personal information we hold, ask us to correct or delete it, or exercise your other data protection rights.',
      'You can complain to GetMine at privacy@getmine.ai or to the Information Commissioner’s Office (ICO).',
    ],
  },
  controller:
    'Who we are: GetMine Ltd, registered in England and Wales, company number 17070331. We are responsible for what is listed under “What we hold”.',
  lastUpdated: '13 December 2026',
} as const;


export const trustPage = {
  pageTitle: 'Trust & Security | GetMine.ai',
  description: 'How GetMine approaches security today, what we are building toward, and what we do not yet claim.',
  summaryLabel: 'The short version:',
  title: 'Your vault stays with you.',
  eyebrow: 'Trust & Security',
  version: 'Version 1.2',
  lastUpdated: '13 December 2026',
  organisation: 'GetMine Ltd',
  contact: 'security@getmine.ai',
  precedence: {
    beforeLink: 'The',
    afterLink: 'is the governing statement; where the two could be read differently, the privacy policy prevails.',
  },
  summary:
    'your vault lives on your computer, encrypted. We hold no central copy of your records and do not train AI models on them. Information is relayed and handled temporarily in memory for processing and delivery.',
  lead:
    'GetMine is built so your health information can work for you without giving up control. This page is how we approach security today, what we are building toward, and, just as important, what we do not yet claim.',
  sections: [
    {
      heading: 'Secure by design',
      paragraphs: [
        'Your vault lives on your local device, and the day-to-day work of storing and searching your records happens locally, on hardware you own. We hold no central copy of your records.',
        'That architecture is the first layer of security: there is no central store of vaults to breach. What we do not hold cannot be lost, leaked or demanded from us.',
      ],
    },
    {
      heading: 'An encrypted vault',
      paragraphs: [
        'Your vault is an encrypted store on your computer, protected by one password that only you hold. A recovery phrase, issued when your vault is created, is the only other way back in.',
        'Should you choose to export your records, the export is ordinary readable files, and it is as safe as the computer it sits on.',
      ],
    },
    {
      heading: 'Only what Mina needs is shared',
      paragraphs: [
        'When Mina answers a question or organises information you add, only the part of your records the task needs is sent to the AI provider, relayed through GetMine’s server. Never your whole vault. Nothing leaves at rest, and nothing leaves without a question or task that requires it and your consent.',
      ],
    },
    {
      heading: 'Mina on WhatsApp',
      paragraphs: [
        'WhatsApp is optional. GetMine temporarily relays messages and files between WhatsApp and your computer. Your messages, shared files and Mina’s replies become part of your WhatsApp conversation, subject to WhatsApp’s privacy and retention policies. You can disconnect WhatsApp in the app. Our Privacy Policy explains the details.',
      ],
    },
    {
      heading: 'You set the terms',
      paragraphs: [
        'You choose which sources to connect, and you can see them in the app. To sync your NHS record, you’ll usually need to sign in to Patients Know Best first. To withdraw your consent, leave the beta. Nothing more is sent after that, but an answer Mina has already given cannot be taken back.',
      ],
    },
    {
      heading: 'The logins you grant',
      paragraphs: [
        'Your health records stay in your encrypted vault on your computer. Login details are encrypted, and the key that opens them is kept separately from your vault. A copy of your vault, wherever it ends up, contains no usable login to anything.',
      ],
    },
    {
      heading: 'What we do not claim today',
      paragraphs: ['Being useful about security means being exact about its limits.'],
      bullets: [
        'We cannot reset your password. If you lose both your password and your recovery phrase, nobody can open your vault, us included. That is the price of a vault only you can read.',
        'We hold no formal certifications. We have not sought SOC 2 or ISO 27001, and we do not make claims we cannot back up. We will pursue the right ones as the product and the team grow.',
      ],
    },
    {
      heading: 'A foundation, not a destination',
      paragraphs: [
        'We are a small team in open beta. Security is foundational and we treat it that way: as GetMine matures our posture will deepen, with more controls, more transparency, and progressively more of the architecture running at the edge.',
      ],
    },
  ],
  questions: {
    heading: 'Questions',
    paragraphs: [
      'Write to security@getmine.ai for any trust or security question. We will answer honestly, and if our answer is “not yet”, we will say so.',
    ],
  },
} as const;


export const termsPage = {
  pageTitle: 'Terms | GetMine.ai',
  description: 'Plain-English terms for using GetMine during the open beta.',
  contact: 'hello@getmine.ai',
  summaryLabel: 'The short version:',
  summary:
    `${betaAllowance} Mina is not a doctor, and your vault is yours, on your computer, and it stays there whatever you decide about us.`,
  title: 'Plain terms for the open beta',
  eyebrow: 'Terms',
  organisation: 'GetMine Ltd',
  lead: {
    beforeLink: 'GetMine Ltd, England and Wales, company number 17070331. The',
    afterLink: 'governs everything about your data; where these terms and the policy could be read differently, the policy prevails.',
  },
  sections: [
    {
      heading: 'What the open beta is',
      body: 'GetMine is early software. Features will evolve and parts of what you see today will change.',
    },
    {
      heading: 'Who it’s for',
      body: 'Adults, 18 or over. We ask you to confirm this when you get started.',
    },
    {
      heading: 'Not a medical service',
      body: 'GetMine organises your health information. Mina is not a doctor: she does not diagnose, assess or triage, and nothing in GetMine is medical advice. Check anything important with a clinician.',
    },
    {
      heading: 'Your vault is yours',
      body: 'Your records live on your computer, in an encrypted vault only you can open. We never hold a central copy. Deleting GetMine never deletes your health information: the app and Mina go. Keep your own copies of anything you can’t afford to lose. We train no AI model on your health records. Our Privacy Policy explains temporary processing and delivery.',
    },
    {
      heading: 'The AI that’s included',
      body: `${betaCredits} Top-ups are in Settings, Billing: Stripe takes the payment, and we never see your card. Mina uses AI only with your permission in the app. Our Privacy Policy explains what’s shared and with whom.`,
    },
    {
      heading: 'Mina on WhatsApp',
      body: 'Using Mina on WhatsApp is optional. You can start setting up GetMine on WhatsApp before installing the app. To answer from your vault, Mina needs GetMine running on your computer and connected to the internet. You can unlink WhatsApp and continue using GetMine on your computer. Our Privacy Policy explains how we handle your number, messages and files.',
    },
    {
      id: 'refunds',
      heading: 'Refunds',
      body: 'If a payment went wrong, or you change your mind, write to hello@getmine.ai within 14 days and we’ll refund the credit you haven’t used. Refunds go back to the card you paid with.',
    },
    {
      heading: 'Use it responsibly',
      body: 'Use GetMine for health information you have the right to hold, and don’t add someone else’s records without their consent. We can pause a beta place that’s clearly being misused, and we’d tell you why.',
    },
    {
      heading: 'Feedback',
      body: 'The app has a feedback channel, and more ways may follow. Using it is always your choice: what you send helps us build a better product, and the privacy policy describes how it’s held.',
    },
    {
      heading: 'As-is, while we build',
      body: 'GetMine is provided as-is during the beta. We’ll do our best to fix problems quickly, but we can’t promise error-free software while it’s being built. Nothing in these terms limits the rights consumer law gives you.',
    },
    {
      heading: 'Leaving, and endings',
      body: 'You can leave whenever you like: the app has an exit, and the privacy policy describes the erasure you’re entitled to. If we ever end the beta, we’ll tell you clearly and in advance: Mina would stop working, but your health information stays on your computer, and export keeps it readable anywhere.',
    },
    {
      heading: 'Questions',
      body: 'Write to hello@getmine.ai. These terms are governed by the law of England and Wales.',
    },
  ],
  lastUpdated: '13 December 2026',
} as const;
