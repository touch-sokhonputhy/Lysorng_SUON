import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MINI_AI_SYSTEM_INSTRUCTION,
  parseStructuredAssistantJson,
  validateChatPayload,
} from './assistantPrompt';

test('validateChatPayload rejects empty or oversized messages and sanitizes history', () => {
  const empty = validateChatPayload({ message: '   ' });
  assert.equal(empty.ok, false);

  const oversized = validateChatPayload({ message: 'a'.repeat(1300) });
  assert.equal(oversized.ok, false);

  const valid = validateChatPayload({
    message: '  How does Comin Asia connect Power BI to SAP B1?  ',
    history: [
      { role: 'user', text: 'Hi' },
      { role: 'system', text: 'Should be dropped' },
      { role: 'model', text: 'Hello from Mini Lysorng AI' },
      { role: 'user', text: '' },
    ],
  });

  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.message, 'How does Comin Asia connect Power BI to SAP B1?');
    assert.equal(valid.data.history.length, 2);
    assert.equal(valid.data.history[0].role, 'user');
    assert.equal(valid.data.history[1].role, 'model');
  }
});

test('parseStructuredAssistantJson normalizes metrics, section links, and safe external URLs', () => {
  const parsed = parseStructuredAssistantJson(
    JSON.stringify({
      badge: 'SAP B1 & Power BI',
      reply: 'At Comin Asia, Lysorng digitized 36 forms across 8 divisions.',
      metrics: [
        { value: '36 Forms', label: 'Digitized in-house' },
        { value: '8 Divisions', label: 'KH & LA' },
      ],
      followUps: ['How does the Service Layer work?', 'Tell me about Laos rollout'],
      sectionId: 'regional-rollout',
      externalUrl: 'https://doi.org/10.5682/9786062822002',
      externalLabel: 'Open DOI',
    })
  );

  assert.equal(parsed.badge, 'SAP B1 & Power BI');
  assert.equal(parsed.metrics.length, 2);
  assert.equal(parsed.sectionId, 'regional-rollout');
  assert.equal(parsed.externalUrl, 'https://doi.org/10.5682/9786062822002');
  assert.equal(parsed.followUps.length, 2);
});

test('parseStructuredAssistantJson rejects unsafe external URLs and invalid sectionIds', () => {
  const parsed = parseStructuredAssistantJson(
    JSON.stringify({
      badge: 'Advisory',
      reply: 'Here is a flexible finance modeling overview.',
      sectionId: 'nonexistent-section',
      externalUrl: 'javascript:alert(1)',
      externalLabel: 'Click me',
    })
  );

  assert.equal(parsed.sectionId, undefined);
  assert.equal(parsed.externalUrl, undefined);
  assert.equal(parsed.externalLabel, undefined);
  assert.ok(parsed.followUps.length >= 1);
});

test('system instruction includes key verified portfolio facts and flexible out-of-bio guidance', () => {
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /Suon Lysorng/);
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /7\+ years/);
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /24B4048023/);
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /19 September 2026/);
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /10\.5682\/9786062822002/);
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /Comin Asia/);
  assert.match(MINI_AI_SYSTEM_INSTRUCTION, /OUT-OF-BIO BUT RELATED DOMAIN/i);

  const lnkdParsed = parseStructuredAssistantJson(
    JSON.stringify({
      badge: 'Second Prize',
      reply: 'Lysorng won Second Prize in Romania.',
      externalUrl: 'https://lnkd.in/p/gwvSTyv4',
      externalLabel: 'Official Award Post',
    })
  );
  assert.equal(lnkdParsed.externalUrl, 'https://lnkd.in/p/gwvSTyv4');
});
