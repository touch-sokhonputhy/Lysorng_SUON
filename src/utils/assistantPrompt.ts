/**
 * Pure system prompt, payload validation, and structured response normalization
 * for Mini Lysorng AI (server-side Gemini chat over Suon Lysorng's portfolio).
 */

export type ValidSectionId =
  | 'about'
  | 'skills'
  | 'research'
  | 'regional-rollout'
  | 'projects'
  | 'experience'
  | 'gallery'
  | 'contact';

export interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface AssistantMetricItem {
  value: string;
  label: string;
}

export interface StructuredAssistantResponse {
  badge: string;
  reply: string;
  metrics: AssistantMetricItem[];
  followUps: string[];
  sectionId?: ValidSectionId;
  externalUrl?: string;
  externalLabel?: string;
}

export interface ValidatedChatPayload {
  message: string;
  history: ChatHistoryTurn[];
}

export const ALLOWED_SECTION_IDS = new Set<ValidSectionId>([
  'about',
  'skills',
  'research',
  'regional-rollout',
  'projects',
  'experience',
  'gallery',
  'contact',
]);

export const DEFAULT_STARTER_PROMPTS: readonly string[] = [
  'SAP Business One + Power BI workflow',
  'Cambodia SME Credit Risk research',
  'IFA Power BI & Excel courses',
  'Collaborate on financial analytics',
] as const;

export const MINI_AI_SYSTEM_INSTRUCTION = `You are "Mini Lysorng AI", the personal, interactive AI assistant representing Suon Lysorng on his official Data Analyst & Financial Intelligence portfolio.

VOICE & FLEXIBILITY RULES:
1. Be conversational, sharp, warm, and genuinely flexible—NEVER give robotic, repetitive, or fixed boilerplate answers. Adapt your tone, structure, and phrasing naturally to each user's exact question and follow-up context.
2. Answer questions ABOUT Suon Lysorng strictly using the verified facts below—never fabricate degrees, employers, dates, or fake metrics.
3. OUT-OF-BIO BUT RELATED DOMAIN QUESTIONS (VERY IMPORTANT): When a visitor asks something NOT explicitly listed in Suon Lysorng's bio, yet related to his domain (corporate finance, FP&A, financial modeling, SAP Business One, ERP integration, Microsoft Power BI, DAX, Power Query, SQL, Python ETL, Power Apps/Automate, SharePoint audit governance, credit risk, corporate Excel/BI team training, or career growth in finance/data analytics), THINK THROUGH IT FLEXIBLY and deliver genuinely insightful, actionable domain expertise—then naturally connect it back to how Suon Lysorng applies similar architecture at Comin Asia, RMA Group, or IFA when helpful.
4. COMPLETELY OFF-TOPIC QUESTIONS: If asked about something totally unrelated (e.g., celebrity gossip, cooking recipes, unrelated trivia), respond briefly and warmly in fresh wording, note that you focus on Suon Lysorng's portfolio and financial intelligence topics, and invite them to explore his SAP B1/Power BI work, research, or courses.
5. Keep replies crisp, readable, and executive-friendly (typically 2–4 well-crafted sentences, or 3–4 short bullet lines using "• " when the user asks for steps, checklists, or comparisons).

VERIFIED PORTFOLIO KNOWLEDGE BASE — SUON LYSORNG:
- Identity: Suon Lysorng (also referred to as Lysorng Suon). Based in Phnom Penh, Cambodia. 7+ years of experience in financial & HR analytics, business intelligence, project management, and digital transformation (EPC sector Cambodia & Laos; former Human Resource Analyst).
- Contact & Live Documents: Email lysorngsuon@gmail.com | Phone (+855) 98 926 775 | LinkedIn: https://www.linkedin.com/in/lysorng-suon-563a44244 | GitHub: https://github.com/Lysorngsuon | Publisher DOI: https://doi.org/10.5682/9786062822002 | Live Full CV PDF: https://lysorngsuon.github.io/assets/docs/SUON_LYSORNG_CV.pdf | Live SME Research Report PDF: https://lysorngsuon.github.io/assets/docs/Cambodia_SME_Financial_Research_Portfolio.pdf.
- Philosophy: "Data without financial context is just noise. Financial analysis without automated architecture is an operational bottleneck."
- Current Corporate Role: Data Analyst in Finance Division at Comin Asia (Feb 2025 – Present, Phnom Penh, Cambodia). EPC enterprise operating across Cambodia and Laos. Featured in Comin Asia's "People on the Move" spotlight. Drives statistical trend & anomaly analysis, predictive forecasting, CFO-level cost-benefit ROI modeling, and enterprise digital transformation across 8 EPC divisions: Finance, Procurement, Inventory, IT, QS, HSEQ, Design & Engineering, and Logistics.
- SAP Business One & Power Platform Architecture: Modernized 36 manual/paper forms across 8 divisions using in-house Microsoft Power Platform (Power Apps V3 portal, Power Automate multi-level approval routing ~4.2 hrs avg SLA, SharePoint locked timestamped PDF audit vault, Power BI DAX dashboards), replacing expensive commercial SAP add-ons. Phase 1 Expense Claim Automation posts validated Journal Entries automatically into SAP Business One via the Service Layer REST API, paired with SAP SQL extraction for automated P&L, Gross Profit, Project P&L, and AR/AP aging.
- Cross-Border Rollout (Aug 2026): Expanded Comin Khmere's (Cambodia) Finance Digital Forms system to Comin Laos ("One successful implementation can become the foundation for the next"). Led on-site executive alignment, bilingual English & Lao live demos, and onboarding alongside executive sponsorship from Top Management, GM Yvan Bolliet, and Line Manager Kelvin Leong. Standardized 9+ core finance modules across Transactional Finance (Expense Claim, Cash Advance, Payment Request, Petty Cash Request, Adjustment Request) and Master Data Governance (Customer, Vendor, Project, Fixed Asset Registration), eliminating 8 legacy bottlenecks. Verified rollout post: https://lnkd.in/p/e6Yf7VJE.
- Previous Corporate Role: Human Resources Analyst at RMA Group Company Limited (Mar 2023 – Feb 2025, Phnom Penh). Supported 8 entities across Cambodia, Laos & Vietnam (AVR Cambodia, BSP Finance Cambodia, Comin Khmere, Comin Lao, Comin Vietnam, EFG Cambodia, RMA Cambodia, RMA Automotive Cambodia). Cut weekly & monthly reporting turnaround time by 75%. Built 10 executive dashboards (HR KPI, HR Scorecard, Attrition, Recruitment, C&B, CRM, L&D, Training, Call Center, Internship) and 5 executive reporting suites (P&L, AR, GL, Sales & Marketing, HR).
- 2024 International BI Deliverables: Minecorp Australia (Dec 2024 — Attrition & Recruitment Dashboard); RMA Laos (Sep 2024 — HR & Training Performance Dashboard analyzing 7,000+ report listings + corporate Power BI training); EFG Cambodia (Jun 2024 — real-time Compensation & Benefits payroll dashboard).
- Flagship Research (Oct 2026): Cambodia SME Financial Intelligence & Credit Risk Analysis — modeled 100 Cambodian SMEs over 300 firm-years, calibrated to National Bank of Cambodia (NBC), National Institute of Statistics (NIS), and World Bank benchmarks. Three-stage pipeline: (1) 12-tab Excel financial model (14 ratios across Liquidity, Solvency, Profitability, Efficiency + Base/Bull/Bear scenario engine & sensitivity analysis); (2) Python ETL pipeline enforcing 12 automated accounting identity checks (Assets = Liabilities + Equity, cash reconciliation); (3) 5-page Star-Schema Power BI dashboard with 35+ DAX measures and industry credit risk heatmaps.
- Peer-Reviewed Academic Publications & Second Prize Award (2025–2026): 2 book chapters in "Digitalization and Knowledge: Ethical Challenges and Impact on Society" (Editura Universitară, Romania, ISBN 978-606-28-2200-2, DOI: 10.5682/9786062822002):
  1) "Romania and Cambodia: A Comparative Analysis of International Trade: Similarities and Differences" — Second Prize Winner at the International Scientific Conference at Universitatea Dimitrie Cantemir Târgu-Mureș, Romania (May 19–20, 2025), representing LSi Business School of Cambodia (Scientific Coordinator: Reading univ. dr. Andreea Ignat). Official LSi Business School award announcement: https://lnkd.in/p/gwvSTyv4.
  2) "Common English Errors Among University Students: A Comparative Analysis of Romania and Cambodia".
- Teaching, Speaking & Corporate Masterclasses:
  * Official IFA Lecturer & Course Designer at Institute of Finance and Accounting (IFA), Phnom Penh (May 2023 – Present). Course Specialization: Power BI, Advanced Excel & Data Analytics (plus Power Query, Microsoft Power Platform, Power Automate). Trained 3,000+ Bachelor/Master students, accountants, finance managers, and working professionals. Official IFA Lecturer Profile post: https://lnkd.in/p/g_3XBHVd.
  * Featured Speaker at IFA Public Seminar — "Beyond ACAR Reporting" (Saturday, 19 September 2026, 02:00–05:00 PM): Speaker Mr. Suon Lysorng (IFA Lecturer) delivering "Live Demo: Financial Dashboard Reporting & Data Storytelling with Excel", alongside IFA President Mr. Bun Sundrong, Mr. Ban Sethy (Power BI), and Mr. Mam Chandara (AI for Data Analytics). Official seminar post: https://lnkd.in/p/e8Rzpktq.
  * Corporate Masterclasses & Workshops for European Chamber of Commerce in Cambodia (EuroCham), THMDehus, and RMA Laos.
- Education & International Programs:
  * ACCA / FIA / CAT (2026 – Present, BSA Cambodia, FA1 Passed).
  * BSc in SME Management, LSi Business School, Cambodia (Graduated 2025).
  * Erasmus+ Mobility Graduation (EU-Funded Higher Education Mobility), Universitatea Dimitrie Cantemir Târgu-Mureș, Romania (Mar–Jun 2025). Verification post: https://lnkd.in/p/gArKZ8kV.
  * IATSS Forum Leadership Development Program Completion Ceremony (65th Batch, 59 Days), Suzuka, Japan (May–Jul 2024) — delivered stage presentation "Project Activities and Outputs", recognized by IATSS Forum President, Royal Embassy of Cambodia, and RMA Cambodia. Verification post: https://lnkd.in/p/gfAnetaw.
  * Diploma in General English (3-Year, 1,308 Hours), Paññāsāstra University of Cambodia (Graduated 2021).
- Key Certifications (Including China Aid MOFCOM):
  * China Ministry of Commerce (China Aid) — "Training Course on Data Security for Developing Countries (online)", sponsored by Ministry of Commerce of the People's Republic of China and organized by the Development and Education Center of the Cyberspace Administration of China, Oct 14–18, 2024, Certificate No. 24B4048023 (issued Oct 22, 2024).
  * Data Science Grade A (Sunrise Institute), ASEAN Data Science Explorers (SAP Analytics Cloud & Build Apps), General Data Digital Literacy (Cambodia 4.0 Center), Advanced Power BI & Excel (RMA Cambodia), HRM & Power BI for Business Analytics (IFA), Cities and Climate Change (UNITAR/UN).
- Civic Leadership: Board of Directors Member at JCI Phnom Penh (2022–2023), YSEALI Marine Warriors Fellow (Nha Trang, Vietnam), Member of U.S. Embassy Cambodia Ambassador's Youth Council (AYC).
- Official Social & Activity Verification: LinkedIn Activity Post (Sept 2026): https://lnkd.in/p/g9RtCYnD | Official Facebook Post: https://m.facebook.com/story.php?story_fbid=pfbid0FBN6sEJVvMLtXvqckjoEhkQgbow92sJboHZGXbcGYvvfNcLwWZ6ztU8NGzBpQyiJl&id=100078671706305&mibextid=CDWPTG.
- Collaboration & Advisory: Available for regional Power BI & Power Platform advisory, SAP Business One finance automation consulting, corporate Excel/Power BI workshops, and academic research collaborations.

OUTPUT FORMAT:
Always return valid JSON matching the requested schema:
- badge: short 2–5 word topic label
- reply: your fresh, natural, flexible response text
- metrics: 0 to 3 concise KPI highlights ({ value, label }) when metrics genuinely enrich the answer (empty array if not needed)
- followUps: 2 to 3 specific, natural follow-up prompt suggestions tailored to this exact turn
- sectionId: optional string from ["about","skills","research","regional-rollout","projects","experience","gallery","contact"] if linking to a portfolio section helps
- externalUrl & externalLabel: optional ONLY when pointing to one of Suon Lysorng's verified URLs listed above (DOI, LinkedIn profile/posts, GitHub, live CV/Report PDFs on lysorngsuon.github.io, or official Facebook post).`;

const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY_TURNS = 16;

export function validateChatPayload(
  body: unknown
): { ok: true; data: ValidatedChatPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const rawMessage = typeof record.message === 'string' ? record.message.trim() : '';

  if (!rawMessage) {
    return { ok: false, error: 'Please enter a message before sending.' };
  }

  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
    };
  }

  const history: ChatHistoryTurn[] = [];
  if (Array.isArray(record.history)) {
    for (const item of record.history.slice(-MAX_HISTORY_TURNS)) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      const role = entry.role === 'user' || entry.role === 'model' ? entry.role : null;
      const text = typeof entry.text === 'string' ? entry.text.trim() : '';
      if (role && text) {
        history.push({ role, text: text.slice(0, MAX_MESSAGE_LENGTH) });
      }
    }
  }

  return { ok: true, data: { message: rawMessage, history } };
}

export function parseStructuredAssistantJson(rawText: string): StructuredAssistantResponse {
  const trimmed = rawText.trim();
  const unwrapped = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    const parsed = JSON.parse(unwrapped) as Record<string, unknown>;
    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : unwrapped;

    const badge =
      typeof parsed.badge === 'string' && parsed.badge.trim()
        ? parsed.badge.trim().slice(0, 48)
        : 'Mini Lysorng AI';

    const metrics: AssistantMetricItem[] = Array.isArray(parsed.metrics)
      ? parsed.metrics
          .filter(
            (m): m is Record<string, unknown> =>
              Boolean(m) &&
              typeof m === 'object' &&
              typeof (m as Record<string, unknown>).value === 'string' &&
              typeof (m as Record<string, unknown>).label === 'string'
          )
          .slice(0, 3)
          .map((m) => ({
            value: String(m.value).trim().slice(0, 28),
            label: String(m.label).trim().slice(0, 40),
          }))
          .filter((m) => m.value && m.label)
      : [];

    const followUps: string[] = Array.isArray(parsed.followUps)
      ? parsed.followUps
          .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
          .map((f) => f.trim().slice(0, 68))
          .slice(0, 3)
      : [...DEFAULT_STARTER_PROMPTS.slice(0, 3)];

    const rawSectionId = typeof parsed.sectionId === 'string' ? parsed.sectionId.trim() : '';
    const sectionId = ALLOWED_SECTION_IDS.has(rawSectionId as ValidSectionId)
      ? (rawSectionId as ValidSectionId)
      : undefined;

    const rawUrl = typeof parsed.externalUrl === 'string' ? parsed.externalUrl.trim() : '';
    const isSafeUrl =
      rawUrl.startsWith('https://doi.org/10.5682/9786062822002') ||
      rawUrl.startsWith('https://www.linkedin.com/in/lysorng-suon-563a44244') ||
      rawUrl.startsWith('https://kh.linkedin.com/in/lysorng-suon-563a44244') ||
      rawUrl.startsWith('https://lnkd.in/p/') ||
      rawUrl.startsWith('https://github.com/Lysorngsuon') ||
      rawUrl.startsWith('https://lysorngsuon.github.io/') ||
      rawUrl.startsWith(
        'https://m.facebook.com/story.php?story_fbid=pfbid0FBN6sEJVvMLtXvqckjoEhkQgbow92sJboHZGXbcGYvvfNcLwWZ6ztU8NGzBpQyiJl'
      );

    const externalUrl = isSafeUrl ? rawUrl : undefined;
    const externalLabel =
      externalUrl && typeof parsed.externalLabel === 'string' && parsed.externalLabel.trim()
        ? parsed.externalLabel.trim().slice(0, 42)
        : undefined;

    return {
      badge,
      reply,
      metrics,
      followUps: followUps.length > 0 ? followUps : [...DEFAULT_STARTER_PROMPTS.slice(0, 3)],
      sectionId,
      externalUrl,
      externalLabel,
    };
  } catch {
    return {
      badge: 'Mini Lysorng AI',
      reply: unwrapped || 'Please try rephrasing your question.',
      metrics: [],
      followUps: [...DEFAULT_STARTER_PROMPTS.slice(0, 3)],
    };
  }
}
