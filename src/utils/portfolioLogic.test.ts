import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  computeGanttPercentRange,
  cycleLightboxIndex,
  filterProjectsByCategory,
  filterScreenshotsByCategory,
  getHighlightedVisualsForKpi,
  getIllustrativeScenarioData,
  isPlaceholderUrl,
  resolveInitialTheme,
  verifyContentIntegrity,
} from './portfolioLogic';
import {
  CV_URL,
  GALLERY,
  IDENTITY,
  METRICS,
  PROFILE_IMG,
  PROJECT_SCREENSHOT_ITEMS,
  PROJECTS,
  REPORT_URL,
  RESEARCH,
} from '../data/content';

test('placeholder URL detection handles empty/marker strings and wired assets are live', () => {
  assert.equal(isPlaceholderUrl('#replace-with-cv-pdf-url'), true);
  assert.equal(isPlaceholderUrl(''), true);
  assert.equal(isPlaceholderUrl(CV_URL), false);
  assert.equal(isPlaceholderUrl(REPORT_URL), false);
  assert.equal(isPlaceholderUrl(PROFILE_IMG), false);
  assert.equal(GALLERY.length, 3);
  for (const item of GALLERY) {
    assert.equal(isPlaceholderUrl(item.src), false);
    assert.ok(item.src.startsWith('/images/'));
  }
});

test('project filtering returns exact category matches with flagship first', () => {
  const all = filterProjectsByCategory(PROJECTS, 'All');
  assert.equal(all.length, 4);
  assert.equal(all[0].id, 'cambodia-sme-credit-risk');

  assert.equal(filterProjectsByCategory(PROJECTS, 'Power Platform & SAP').length, 1);
  assert.equal(filterProjectsByCategory(PROJECTS, 'Power BI & Dashboards').length, 2);
  assert.equal(filterProjectsByCategory(PROJECTS, 'Financial Modeling & Research').length, 1);
});

test('hero KPI slicer cross-highlights linked visuals deterministically', () => {
  const forms = getHighlightedVisualsForKpi('forms');
  assert.equal(forms.highlightFlow, true);
  assert.equal(forms.highlightDivisions, true);

  const turnaround = getHighlightedVisualsForKpi('turnaround');
  assert.equal(turnaround.highlightTurnaround, true);
  assert.equal(turnaround.highlightFlow, false);

  const cleared = getHighlightedVisualsForKpi(null);
  assert.equal(cleared.highlightFlow, false);
  assert.equal(cleared.highlightTurnaround, false);
});

test('Gantt range computation maps real career dates proportionally', () => {
  const comin = computeGanttPercentRange(2025, 2, 2026, 12, 2021, 2027);
  const ifa = computeGanttPercentRange(2023, 5, 2026, 12, 2021, 2027);
  // IFA started earlier than Comin Asia and both overlap through 2026
  assert.ok(ifa.leftPct < comin.leftPct);
  assert.ok(ifa.widthPct > comin.widthPct);
  assert.ok(ifa.leftPct + ifa.widthPct <= 100.01);
});

test('illustrative scenario data orders Bull > Base > Bear consistently', () => {
  const bull = getIllustrativeScenarioData('Bull');
  const base = getIllustrativeScenarioData('Base');
  const bear = getIllustrativeScenarioData('Bear');
  assert.equal(bull.length, 4);
  for (let i = 0; i < 4; i++) {
    assert.ok(bull[i].y3 > base[i].y3);
    assert.ok(base[i].y3 > bear[i].y3);
  }
});

test('theme resolution respects saved choice and defaults to dark', () => {
  assert.equal(resolveInitialTheme('light', false), 'light');
  assert.equal(resolveInitialTheme('dark', true), 'dark');
  assert.equal(resolveInitialTheme(null, true), 'dark');
});

test('mailto composer validates inputs and builds RFC-safe URI', () => {
  const invalid = buildMailtoHref(IDENTITY.email, {
    name: 'A',
    organization: '',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = buildMailtoHref(IDENTITY.email, {
    name: 'Sokha Chan',
    organization: 'Phnom Penh Advisory',
    subject: 'Power BI Workshop Inquiry',
    message: 'We would like to schedule an executive workshop on financial analytics.',
  });
  assert.equal(valid.valid, true);
  assert.ok(valid.href?.startsWith('mailto:lysorngsuon@gmail.com?'));
  assert.ok(!valid.href?.includes('+'));
});

test('portfolio factual integrity matches Section 1 brief', () => {
  const integrity = verifyContentIntegrity();
  assert.equal(integrity.projectCount, 4);
  assert.equal(integrity.paperCount, 2);
  assert.equal(integrity.pillarCount, 5);
  assert.equal(integrity.allPapersHaveDoi, true);
  assert.equal(integrity.allPapersHaveBibtex, true);

  assert.deepEqual(
    METRICS.map((m) => `${m.value}${m.suffix} ${m.label}`),
    [
      '3000+ Students Trained',
      '36 Forms Digitized',
      '8 Divisions Transformed',
      '2 Published Papers',
    ]
  );
  assert.equal(RESEARCH.book.isbn, '978-606-28-2200-2');
});

test('project screenshot gallery filtering and lightbox navigation wrap safely', () => {
  assert.equal(PROJECT_SCREENSHOT_ITEMS.length, 4);
  assert.equal(
    filterScreenshotsByCategory(PROJECT_SCREENSHOT_ITEMS, 'Power BI & Dashboards').length,
    2
  );
  assert.equal(
    filterScreenshotsByCategory(PROJECT_SCREENSHOT_ITEMS, 'Power Platform & SAP').length,
    1
  );
  assert.equal(cycleLightboxIndex(0, -1, 4), 3);
  assert.equal(cycleLightboxIndex(3, 1, 4), 0);
  assert.equal(cycleLightboxIndex(1, 1, 4), 2);
});
