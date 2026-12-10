import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTypingDelayMs,
  generateAssistantReply,
  INITIAL_ASSISTANT_STATE,
  STARTER_PROMPTS,
} from './lysorngAssistantEngine';

test('matches all 8 core profile topics accurately with real metrics and citations', () => {
  const cases: { query: string; expectedTopic: string; expectedSnippet: string }[] = [
    {
      query: 'What is Suon Lysorng current role at Comin Asia Finance Division?',
      expectedTopic: 'comin_finance_role',
      expectedSnippet: 'Comin Asia',
    },
    {
      query: 'Explain the SAP Business One + Power BI workflow and 36 forms',
      expectedTopic: 'sap_automation',
      expectedSnippet: 'SAP Business One',
    },
    {
      query: 'Tell me about the Comin Laos finance digital transformation rollout',
      expectedTopic: 'laos_rollout',
      expectedSnippet: 'Laos',
    },
    {
      query: 'What Power BI and DAX financial modeling experience does he have?',
      expectedTopic: 'power_bi_dax',
      expectedSnippet: 'DAX',
    },
    {
      query: 'Tell me about RMA Cambodia conglomerate analytics and Minecorp Australia',
      expectedTopic: 'rma_analytics',
      expectedSnippet: '75%',
    },
    {
      query: 'Cambodia SME Credit Risk research and DOI 10.5682/9786062822002',
      expectedTopic: 'sme_research',
      expectedSnippet: '10.5682/9786062822002',
    },
    {
      query: 'IFA Power BI & Excel courses and Beyond ACAR seminar',
      expectedTopic: 'ifa_teaching',
      expectedSnippet: '3,000',
    },
    {
      query: 'How can I collaborate on financial analytics or contact Lysorng?',
      expectedTopic: 'contact_collab',
      expectedSnippet: 'lysorngsuon@gmail.com',
    },
  ];

  for (const c of cases) {
    const reply = generateAssistantReply(c.query, INITIAL_ASSISTANT_STATE);
    assert.equal(reply.isOffTopic, false, `Expected on-topic for "${c.query}"`);
    assert.ok(
      reply.matchedTopics.includes(c.expectedTopic as never),
      `Expected topic ${c.expectedTopic} in [${reply.matchedTopics.join(', ')}] for "${c.query}"`
    );
    assert.ok(
      reply.text.includes(c.expectedSnippet) ||
        reply.badge.includes(c.expectedSnippet) ||
        reply.metrics.some((m) => m.value.includes(c.expectedSnippet)),
      `Expected snippet "${c.expectedSnippet}" for "${c.query}"`
    );
  }
});

test('blends up to 2 matched topics smoothly when a question spans multiple areas', () => {
  const reply = generateAssistantReply(
    'Tell me about the Comin Laos rollout and his IFA Power BI teaching courses',
    INITIAL_ASSISTANT_STATE
  );

  assert.equal(reply.isBlended, true);
  assert.equal(reply.matchedTopics.length, 2);
  assert.ok(reply.matchedTopics.includes('laos_rollout'));
  assert.ok(reply.matchedTopics.includes('ifa_teaching'));
  assert.match(reply.text, /Laos/i);
  assert.match(reply.text, /IFA|3,000/i);
  assert.ok(reply.metrics.length >= 2);
});

test('anti-repetition variation pool cycles 3 distinct templates without repeating consecutively', () => {
  let state = INITIAL_ASSISTANT_STATE;
  const seenTemplateIds = new Set<string>();
  const seenTexts = new Set<string>();

  for (let i = 0; i < 3; i++) {
    const reply = generateAssistantReply('Cambodia SME Credit Risk research', state);
    assert.equal(reply.matchedTopics[0], 'sme_research');
    assert.equal(seenTemplateIds.has(reply.templateId), false, `Repeated template ${reply.templateId}`);
    seenTemplateIds.add(reply.templateId);
    seenTexts.add(reply.text);
    state = reply.nextState;
  }

  assert.equal(seenTemplateIds.size, 3);
  assert.equal(seenTexts.size, 3);
});

test('multi-turn topic memory remembers lastTopic for KPIs, tools, and deep-dive follow-ups', () => {
  const first = generateAssistantReply(
    'SAP Business One + Power BI workflow',
    INITIAL_ASSISTANT_STATE
  );
  assert.equal(first.nextState.lastTopic, 'sap_automation');

  const kpiFollowUp = generateAssistantReply('what KPIs?', first.nextState);
  assert.equal(kpiFollowUp.isFollowUp, true);
  assert.equal(kpiFollowUp.matchedTopics[0], 'sap_automation');
  assert.match(kpiFollowUp.badge, /KPIs/i);
  assert.match(kpiFollowUp.text, /36|95%|4\.2/i);

  const toolsFollowUp = generateAssistantReply('show tools', kpiFollowUp.nextState);
  assert.equal(toolsFollowUp.isFollowUp, true);
  assert.equal(toolsFollowUp.matchedTopics[0], 'sap_automation');
  assert.match(toolsFollowUp.badge, /Stack|Architecture/i);
  assert.match(toolsFollowUp.text, /Power Apps/i);

  const detailFollowUp = generateAssistantReply('more details', toolsFollowUp.nextState);
  assert.equal(detailFollowUp.isFollowUp, true);
  assert.equal(detailFollowUp.matchedTopics[0], 'sap_automation');
  assert.match(detailFollowUp.badge, /Deep Dive/i);

  const measuredFollowUp = generateAssistantReply('how is it measured?', detailFollowUp.nextState);
  assert.equal(measuredFollowUp.isFollowUp, true);
  assert.equal(measuredFollowUp.matchedTopics[0], 'sap_automation');
});

test('related out-of-bio domain knowledge cards answer practical questions tied to Comin Asia and IFA', () => {
  const domainCases: { query: string; expectedTopic: string; connectionRegex: RegExp }[] = [
    {
      query: 'How do you connect Power BI to SAP Business One best practices?',
      expectedTopic: 'domain_sap_pbi_connect',
      connectionRegex: /Comin Asia/i,
    },
    {
      query: 'Best practice for DAX variance and cashflow modeling in Power BI?',
      expectedTopic: 'domain_dax_variance_cashflow',
      connectionRegex: /IFA|Comin Asia|SME/i,
    },
    {
      query: 'How to design automated finance audit trails and internal controls?',
      expectedTopic: 'domain_finance_audit_trails',
      connectionRegex: /Comin Asia|Comin Khmere/i,
    },
    {
      query: 'How do you structure corporate Excel training for finance teams?',
      expectedTopic: 'domain_corporate_excel_training',
      connectionRegex: /IFA|EuroCham/i,
    },
  ];

  for (const dc of domainCases) {
    const reply = generateAssistantReply(dc.query, INITIAL_ASSISTANT_STATE);
    assert.equal(reply.isOffTopic, false);
    assert.ok(
      reply.matchedTopics.includes(dc.expectedTopic as never),
      `Expected ${dc.expectedTopic}, got [${reply.matchedTopics.join(', ')}]`
    );
    assert.match(reply.text, dc.connectionRegex);
  }
});

test('off-topic queries redirect politely with starter chips and vary templates', () => {
  const first = generateAssistantReply('What is the best pizza recipe on Mars?', INITIAL_ASSISTANT_STATE);
  assert.equal(first.isOffTopic, true);
  assert.deepEqual(first.followUps, [...STARTER_PROMPTS]);

  const second = generateAssistantReply('Who won the basketball game last night?', first.nextState);
  assert.equal(second.isOffTopic, true);
  assert.notEqual(second.templateId, first.templateId);
});

test('typing delay stays within 350ms-550ms and respects reduced motion', () => {
  const shortDelay = computeTypingDelayMs('Short brief', false);
  const longDelay = computeTypingDelayMs('A'.repeat(1200), false);
  const reducedDelay = computeTypingDelayMs('Any text', true);

  assert.ok(shortDelay >= 350 && shortDelay <= 550);
  assert.ok(longDelay >= 350 && longDelay <= 550);
  assert.equal(reducedDelay, 0);
});
