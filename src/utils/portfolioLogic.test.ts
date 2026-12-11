import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  computeCardTiltAndSpotlight,
  computeDivisionNodes3D,
  computeGanttPercentRange,
  computePolyhedronFrameState,
  computeStaggerDelay,
  cycleLightboxIndex,
  filterProjectsByCategory,
  filterScreenshotsByCategory,
  getArchCameraTarget,
  getHeroPolyhedronSpecs,
  getHighlightedVisualsForKpi,
  getIllustrativeScenarioData,
  getScenarioCameraTarget,
  getScenarioMacroSummary,
  isPlaceholderUrl,
  resolveInitialTheme,
  splitTextForReveal,
  verifyContentIntegrity,
} from './portfolioLogic';
import {
  ALL_SKILL_MARQUEE_ITEMS,
  findSkillMarqueeItemById,
  SKILL_MARQUEE_ROW_1,
  SKILL_MARQUEE_ROW_2,
} from '../data/skillMarquee';
import {
  CERTIFICATIONS,
  CERTIFICATIONS_HONORS,
  CV_URL,
  GALLERY,
  GALLERY_CATEGORIES,
  IDENTITY,
  METRICS,
  OFFICIAL_SOCIAL_VERIFICATION,
  PROFILE_IMG,
  PROFILE_IMG_FALLBACK,
  PROJECT_SCREENSHOT_ITEMS,
  PROJECTS,
  REGIONAL_ROLLOUT,
  REPORT_URL,
  RESEARCH,
  SOCIAL_LINKS,
} from '../data/content';

test('placeholder URL detection handles empty/marker strings and wired assets include live hosted URLs + 6 new verified PNGs', () => {
  assert.equal(isPlaceholderUrl('#replace-with-cv-pdf-url'), true);
  assert.equal(isPlaceholderUrl(''), true);
  assert.equal(isPlaceholderUrl(CV_URL), false);
  assert.equal(isPlaceholderUrl(REPORT_URL), false);
  assert.equal(isPlaceholderUrl(PROFILE_IMG), false);
  assert.equal(CV_URL, 'https://lysorngsuon.github.io/assets/docs/SUON_LYSORNG_CV.pdf');
  assert.equal(
    REPORT_URL,
    'https://lysorngsuon.github.io/assets/docs/Cambodia_SME_Financial_Research_Portfolio.pdf'
  );
  assert.equal(PROFILE_IMG, 'https://lysorngsuon.github.io/assets/img/profile.jpg');
  assert.equal(PROFILE_IMG_FALLBACK, 'assets/aistudio/Mr_Suon_Lysorng_3122866c.png');

  assert.equal(GALLERY.length, 4);
  assert.equal(GALLERY_CATEGORIES.length, 5);
  for (const item of GALLERY) {
    assert.equal(isPlaceholderUrl(item.src), false);
    assert.ok(
      item.src.startsWith('https://lysorngsuon.github.io/assets/img/'),
      `Expected live hosted gallery photo, got: ${item.src}`
    );
    assert.ok(GALLERY_CATEGORIES.includes(item.category));
  }

  // Verify China Aid MOFCOM cert 24B4048023 and zero emoji flags in REGIONAL_ROLLOUT
  const mofcom = CERTIFICATIONS.find((c) => c.id === 'mofcom-data-security-2024');
  assert.ok(mofcom);
  assert.equal(mofcom.certificateNumber, '24B4048023');
  assert.ok(!/[\u{1F1E6}-\u{1F1FF}]/u.test(REGIONAL_ROLLOUT.headline));
  assert.equal(OFFICIAL_SOCIAL_VERIFICATION.length, 2);

  assert.equal(SOCIAL_LINKS.length, 3);
  assert.equal(
    SOCIAL_LINKS.find((s) => s.id === 'linkedin')?.href,
    'https://kh.linkedin.com/in/lysorng-suon-563a44244'
  );
  assert.equal(
    SOCIAL_LINKS.find((s) => s.id === 'github')?.href,
    'https://github.com/Lysorngsuon'
  );
  assert.equal(
    SOCIAL_LINKS.find((s) => s.id === 'doi')?.href,
    'https://doi.org/10.5682/9786062822002'
  );
  assert.equal(CERTIFICATIONS_HONORS.length, 6);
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

test('scenario data orders Bull > Base > Bear and matches Table 6 real report metrics', () => {
  const bull = getIllustrativeScenarioData('Bull');
  const base = getIllustrativeScenarioData('Base');
  const bear = getIllustrativeScenarioData('Bear');
  assert.equal(bull.length, 4);
  for (let i = 0; i < 4; i++) {
    assert.ok(bull[i].y3 > base[i].y3);
    assert.ok(base[i].y3 > bear[i].y3);
    assert.ok(base[i].y1Metric.length > 3 && base[i].y3Metric.length > 3);
  }
  assert.equal(base[0].y1Metric, '1.42x CR');
  assert.equal(base[1].y1Metric, '1.26x D/E');
  assert.equal(base[2].y1Metric, '7.3% NPM');
  assert.equal(base[3].y1Metric, '1.05x T/O');

  const macroBase = getScenarioMacroSummary('Base');
  const macroBull = getScenarioMacroSummary('Bull');
  const macroBear = getScenarioMacroSummary('Bear');
  assert.equal(macroBase.rev2025, '$142.8M');
  assert.equal(macroBase.rev2027, '$166.5M');
  assert.equal(macroBase.netIncome2Yr, '$24.8M');
  assert.equal(macroBull.rev2027, '$188.8M');
  assert.equal(macroBull.netIncome2Yr, '$37.2M');
  assert.equal(macroBear.rev2027, '$142.8M');
  assert.equal(macroBear.netIncome2Yr, '$12.4M');
});

test('theme resolution respects saved choice and defaults to light (Executive White)', () => {
  assert.equal(resolveInitialTheme('light', false), 'light');
  assert.equal(resolveInitialTheme('dark', true), 'dark');
  assert.equal(resolveInitialTheme(null, true), 'light');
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

test('3D division layout generates 8 evenly spaced radial nodes with valid metadata', () => {
  const radius = 2.62;
  const nodes = computeDivisionNodes3D(radius);
  assert.equal(nodes.length, 8);
  assert.equal(nodes[0].name, 'Finance');
  assert.equal(nodes[0].shortCode, 'FIN');

  const ids = new Set(nodes.map((n) => n.id));
  assert.equal(ids.size, 8);

  for (const node of nodes) {
    const dist = Math.hypot(node.x, node.z);
    assert.ok(Math.abs(dist - radius) < 0.01, `expected radius ~${radius}, got ${dist}`);
    assert.ok(node.shortCode.length >= 2 && node.shortCode.length <= 4);
    assert.ok(node.roleSummary.length > 10);
  }
});

test('3D camera presets return distinct finite coordinates for architecture and scenario rigs', () => {
  const archIso = getArchCameraTarget('iso');
  const archTop = getArchCameraTarget('top');
  const archCore = getArchCameraTarget('core');
  assert.ok(archTop.position[1] > archIso.position[1]);
  assert.ok(archCore.position[2] < archIso.position[2]);

  const scenIso = getScenarioCameraTarget('iso');
  const scenFront = getScenarioCameraTarget('front');
  const scenTop = getScenarioCameraTarget('top');
  assert.equal(scenFront.position[0], 0);
  assert.ok(scenTop.position[1] > scenIso.position[1]);
});

test('3D card tilt, spotlight coordinates, text reveal tokens, and stagger timing behave deterministically', () => {
  const rect = { left: 100, top: 200, width: 400, height: 200 };
  const center = computeCardTiltAndSpotlight(300, 300, rect, 3.2);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.spotXPct, 50);
  assert.equal(center.spotYPct, 50);

  const topRight = computeCardTiltAndSpotlight(500, 200, rect, 3.2);
  assert.equal(topRight.rotateY, 3.2);
  assert.equal(topRight.rotateX, 3.2);
  assert.equal(topRight.spotX, 400);
  assert.equal(topRight.spotY, 0);

  const tokens = splitTextForReveal('  Suon   Lysorng — Finance & BI  ');
  assert.deepEqual(tokens, ['Suon', 'Lysorng', '—', 'Finance', '&', 'BI']);

  assert.equal(computeStaggerDelay(0, 0.05, 0.06, 0.4), 0.05);
  assert.equal(computeStaggerDelay(3, 0.05, 0.06, 0.4), 0.23);
  assert.equal(computeStaggerDelay(20, 0.05, 0.06, 0.4), 0.4);
});

test('Hero 3D floating polyhedron specs and frame state react to pointer depth and respect prefers-reduced-motion', () => {
  const darkSpecs = getHeroPolyhedronSpecs('dark');
  const lightSpecs = getHeroPolyhedronSpecs('light');
  assert.equal(darkSpecs.length, 6);
  assert.equal(lightSpecs.length, 6);
  assert.ok(darkSpecs.some((s) => s.kind === 'icosahedron'));
  assert.ok(darkSpecs.some((s) => s.kind === 'octahedron'));
  assert.ok(darkSpecs.some((s) => s.kind === 'dodecahedron'));
  assert.ok(darkSpecs.some((s) => s.kind === 'tetrahedron'));

  const spec = darkSpecs[0];
  // When reducedMotion is true, position and rotation stay frozen at base values
  const frozenState = computePolyhedronFrameState(spec, 4.5, { x: 0.8, y: -0.6 }, true);
  assert.deepEqual(frozenState.position, spec.basePosition);
  assert.deepEqual(frozenState.rotation, spec.initialRotation);

  // When reducedMotion is false, pointer movement shifts position proportionally to depthFactor
  const neutralAtZero = computePolyhedronFrameState(spec, 0, { x: 0, y: 0 }, false);
  const pointerRight = computePolyhedronFrameState(spec, 0, { x: 1, y: 0 }, false);
  assert.ok(
    pointerRight.position[0] > neutralAtZero.position[0],
    'positive pointer X should shift polyhedron X positively according to depthFactor'
  );
  assert.ok(
    pointerRight.rotation[1] > neutralAtZero.rotation[1],
    'positive pointer X should tilt polyhedron Y rotation'
  );
});

test('dual-row skill marquee contains 20 unique verified BI, Power Platform, SAP B1, and Finance skills', () => {
  assert.equal(SKILL_MARQUEE_ROW_1.length, 10);
  assert.equal(SKILL_MARQUEE_ROW_2.length, 10);
  assert.equal(ALL_SKILL_MARQUEE_ITEMS.length, 20);

  const uniqueIds = new Set(ALL_SKILL_MARQUEE_ITEMS.map((item) => item.id));
  assert.equal(uniqueIds.size, 20);

  const forbidden = /\b(react|figma|photoshop|illustrator|tailwind|vue|angular|next\.js)\b/i;
  for (const item of ALL_SKILL_MARQUEE_ITEMS) {
    assert.equal(forbidden.test(item.label), false, `Unexpected non-domain tool: ${item.label}`);
    assert.match(item.lightColor, /^#[0-9A-Fa-f]{6}$/);
    assert.match(item.darkColor, /^#[0-9A-Fa-f]{6}$/);
    assert.ok(item.impactSummary.length >= 20);
  }

  assert.equal(findSkillMarqueeItemById('sap-b1')?.projectCategory, 'Power Platform & SAP');
  assert.equal(findSkillMarqueeItemById('14-ratios')?.projectCategory, 'Financial Modeling & Research');
  assert.equal(findSkillMarqueeItemById('nonexistent'), null);
  assert.equal(findSkillMarqueeItemById(null), null);
});




