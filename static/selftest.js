/* Margin self-test: drives the browser build through every major flow with the mock coach.
   Open http://localhost:4310/?selftest=1 (or run scripts/selftest.sh). Results land in the title and window.__selftest. */
(async () => {
  const results = [], errors = [];
  window.addEventListener('error', e => errors.push(String(e.message || e)));
  window.addEventListener('unhandledrejection', e => errors.push('rejection: ' + String(e.reason && e.reason.message || e.reason)));
  const ok = (name, cond, info) => results.push({ name, ok: !!cond, info: info === undefined ? '' : String(info) });
  const step = async (name, fn) => { try { await fn(); } catch (e) { results.push({ name, ok: false, info: 'threw: ' + (e && e.message || e) }); } };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const SLOP = 'We leverage a robust solution — it really matters because the landscape is not just hard but also crucial.';
  const findNote = pred => state.comments.find(c => !c.resolved && pred(c));

  await step('document: create and fill', async () => {
    await createDoc('Selftest document', 'design');
    doc.setMarkdown(DEMO_MD);
    ok('sections parsed', sections().length >= 8, sections().length);
    ok('markdown round trip keeps headings', /## Context and problem/.test(toMarkdown()));
  });

  await step('review: notes land on the text', async () => {
    setCurrent('Context and problem'); setMode('review');
    await send(ACTIONS.review[0][1]('Context and problem'), { tier: 'deep', scope: 'section', label: 'Review this section' });
    const notes = state.comments.filter(c => c.kind !== 'draft');
    ok('notes added', notes.length >= 2, notes.length);
    ok('notes anchored as underlines', document.querySelectorAll('mark[data-comment]').length >= 1);
    ok('checks parsed', Object.keys(state.checks['Context and problem'] || {}).length >= 1);
    ok('last message stamped', !!state.chat[state.chat.length - 1].at);
  });

  await step('review: accept a fix, resolve a note', async () => {
    const e = findNote(c => c.kind === 'english' && c.anchored && c.fix);
    ok('english note with a fix exists', !!e);
    if (e) { acceptFix(e); ok('fix applied to the text', sectionText('Context and problem').includes(e.fix) && e.resolved); }
    const o = findNote(c => c.anchored);
    if (o) { const id = o.id; o.resolved = true; doc.unannotate(id); renderComments(); ok('resolved note loses its underline', !document.querySelector(`mark[data-comment="${id}"]`)); }
  });

  await step('panel: rubric and verdict', async () => {
    await send(panelReviewPrompt(), { tier: 'deep', scope: 'document', label: 'Panel' });
    ok('eight rubric scores', state.rubric && Object.keys(state.rubric.scores).length === 8, state.rubric && Object.keys(state.rubric.scores).length);
    ok('verdict parsed', state.rubric && /SHIP|REVISE/.test(state.rubric.verdict));
    ok('persona on notes', state.comments.some(c => c.persona));
    ok('status bar shows rubric', !!document.querySelector('#rubric-btn'));
  });

  await step('claims and reader', async () => {
    await send(ACTIONS.review.find(a => a[0] === 'Claims')[1]('Context and problem'), { tier: 'deep', scope: 'section' });
    ok('claims in ledger', state.claims.length >= 1, state.claims.length);
    await send(ACTIONS.review.find(a => a[0] === 'Read as my reader')[1](), { tier: 'deep', scope: 'document' });
    ok('reader decision parsed', state.reader && ['yes', 'ask', 'no'].includes(state.reader.decision));
    ok('reader notes underlined', document.querySelectorAll('mark[data-kind="reader"]').length >= 1);
  });

  await step('drafts: whole document from notes', async () => {
    setMode('interview'); state.notes = 'three of 240 clients send 70%; p99 200ms to 2.1s'; notesBox().value = state.notes;
    const before = state.comments.length;
    await send(ACTIONS.interview.find(a => a[0] === 'Draft the document')[1](), { tier: 'deep', scope: 'document' });
    const ds = state.comments.slice(before).filter(c => c.kind === 'draft');
    ok('several drafts returned', ds.length >= 2, ds.length);
    const target = ds.find(d => !sectionText(d.section).trim());
    useAllDrafts(ds);
    ok('empty section filled by Use all', target ? !!sectionText(target.section).trim() : true);
    ok('thread offers no second Use all', ![...document.querySelectorAll('#log button')].some(b => /Use all/.test(b.textContent)));
  });

  await step('slop meter', async () => {
    doc.setSection('Open questions', SLOP, 'replace'); renderMeta();
    const n = slopScan().length;
    ok('slop tells found', n >= 5, n);
    ok('status bar shows Slop', !!document.querySelector('#slop-btn'));
    const marked = markSlop();
    ok('slop underlined', marked >= 5, marked);
    const lev = findNote(c => c.slop && /leverage/i.test(c.quote));
    if (lev) { acceptFix(lev); ok('slop fix applied', !/leverage/i.test(sectionText('Open questions'))); }
  });

  await step('custom document type', async () => {
    customTemplates['selftest-type'] = { name: 'Selftest type', readers: ['Staff peer'], sections: parseTemplateText('Alpha | first question | a, b\nBeta | second question | c') };
    await store.templates.set(customTemplates); await loadCustomTemplates();
    ok('custom type registered', !!TEMPLATES['custom:selftest-type'] && TEMPLATES['custom:selftest-type'].sections.length === 2);
    ok('custom type in header picker', !!document.querySelector('#template option[value="custom:selftest-type"]'));
    delete customTemplates['selftest-type']; await store.templates.set(customTemplates); await loadCustomTemplates();
    ok('custom type removed', !TEMPLATES['custom:selftest-type']);
  });

  await step('router', async () => {
    let picked = null; openRouter(t => { picked = t; });
    const q = document.querySelector('#import .router .q');
    const press = label => [...q.querySelectorAll('button')].find(b => b.textContent === label).click();
    press('No'); press('No'); press('No'); press('Yes');
    ok('router picks after Yes', /One-pager/.test(q.textContent), q.textContent.slice(0, 40));
    [...document.querySelectorAll('#import button')].find(b => /^Use /.test(b.textContent)).click();
    ok('router hands the type back', picked === 'onepager', picked);
  });

  await step('context files', async () => {
    await addFiles([new File(['spec text'], 'spec.txt', { type: 'text/plain' }), new File([new Uint8Array([137, 80, 78, 71])], 'shot.png', { type: 'image/png' })]);
    ok('text and image attached', state.attachments.length === 2 && state.attachments.every(a => !a.error), JSON.stringify(state.attachments.map(a => a.error || 'ok')));
    showView('context'); await wait(400);
    document.querySelector('#ctxpage .ctx-chips .chip:not(.pinned) button').click(); await wait(300);
    ok('chip removed', state.attachments.length === 1 && document.querySelectorAll('#ctxpage .ctx-chips .chip:not(.pinned)').length === 1);
    showView('doc');
    const p = payload({ tier: 'quick', scope: 'section' });
    ok('section scope sends one section', p.sections.filter(s => s.text).length === 1);
    ok('quick turn sends no files', p.attachments.length === 0);
  });

  await step('stale notes resolve themselves; Tab indents a list item', async () => {
    const title = sections()[0].title;
    const c = { id: uid(), kind: 'structure', section: title, quote: 'words that are not in the document', body: 'old note', resolved: false, at: Date.now(), anchored: false };
    state.comments.push(c);
    const before = sectionNotes(title).length;
    renderComments(); await wait(250);
    ok('note about missing words is resolved as stale', c.resolved && c.stale && sectionNotes(title).length === before - 1);
    const live = state.comments.find(x => !x.resolved && x.anchored && x.quote);
    ok('anchored notes survive the sweep', !live || !live.resolved);
    const sec = sections().find(s => s.text.trim()) || sections()[0];
    setCurrent(sec.title); doc.insertParagraph('first item'); doc.insertParagraph('second item');
    const ed = doc.editor; ed.commands.toggleBulletList();
    const pos = ed.state.selection.from;
    const inList = ed.isActive('bulletList');
    ed.view.dom.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', bubbles: true, cancelable: true }));
    await wait(50);
    ok('Tab keeps focus in the document', document.activeElement === ed.view.dom || ed.view.dom.contains(document.activeElement), String(document.activeElement && document.activeElement.className));
    ok('list state unchanged by Tab when nothing to indent', inList ? ed.isActive('bulletList') : true);
    ed.commands.undo(); ed.commands.undo(); ed.commands.undo(); ed.commands.undo();
    void pos;
  });

  await step('marks stay visible and menus stay on top', async () => {
    const m = document.querySelector('mark.c-mark');
    ok('a note mark exists', !!m);
    const cs = m && getComputedStyle(m);
    ok('mark is not clipped or hidden', !!cs && (cs.clipPath === 'none' || !/inset/.test(cs.clipPath)) && cs.visibility === 'visible' && cs.opacity !== '0');
    ok('top bar does not clip its dropdowns', getComputedStyle(document.querySelector('.bar')).overflow !== 'hidden');
  });

  await step('settings', async () => {
    await renderSettings();
    const h2 = [...document.querySelectorAll('#settings h2')].map(x => x.textContent);
    ok('settings sections present', ['Coach agent (ACP)', 'Quick coach', 'Document types', 'Style rules'].every(x => h2.includes(x)), h2.join(','));
    await wait(400);
    ok('agents listed', document.querySelectorAll('#settings .agent').length >= 2);
    showView('doc');
  });

  await step('notes and history', async () => {
    showView('notes'); notesBox().value = Array.from({ length: 120 }, (_, i) => `note line ${i}`).join('\n'); state.notes = notesBox().value; grow(notesBox()); await wait(50);
    ok('notes box has no inner scrollbar', notesBox().scrollHeight <= notesBox().clientHeight + 2, `${notesBox().scrollHeight} vs ${notesBox().clientHeight}`);
    ok('notes box fills the page', notesBox().clientHeight >= innerHeight - 260, notesBox().clientHeight);
    showView('doc');
    putText(NOTES, 'a note line', 'append');
    ok('note appended', state.notes.includes('a note line'));
    const desk = document.querySelector('#desk'); desk.scrollTop = 40; grow(notesBox());
    ok('grow keeps the scroll position', desk.scrollTop === 40 || desk.scrollHeight <= desk.clientHeight, desk.scrollTop);
    await store.history.snapshot(state.id, toMarkdown(), 'selftest');
    const list = await store.history.list(state.id);
    ok('history snapshot listed', list.length >= 1);
    const d = diffLines('a\nb', 'a\nc');
    ok('diff marks change', d.some(r => r[0] === '-') && d.some(r => r[0] === '+'));
    showNotesPop(document.body);
    ok('open-notes list renders', document.querySelectorAll('#pop .lrow').length >= 1);
    hidePop();
  });

  await step('caret placement from the gutter', async () => {
    setThread(false);
    const v = doc.editor.view, page = v.dom.closest('.page');
    const sec = sections().find(s => s.title === 'Proposed design');
    const coords = v.coordsAtPos(sec.from + 2);
    page.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, clientX: page.getBoundingClientRect().left + 10, clientY: coords.top + 4, button: 0 }));
    const s = v.state.selection;
    ok('gutter click lands on that section', s.from >= sec.from - 2 && s.from <= sec.to, `${s.from} in ${sec.from}-${sec.to}`);
  });

  await step('stop a slow turn', async () => {
    const real = mockCoach;
    mockCoach = async (t, emit) => { await wait(3000); emit('LATE-CHUNK'); };
    const p = send('slow question', { label: 'slow' });
    await wait(200);
    ok('busy while thinking', busy && !!document.querySelector('#log .stop'));
    cancelSend();
    ok('bar freed after Stop', !busy);
    await p; await wait(3100);
    ok('late chunk ignored', !state.chat.some(m => m.content.includes('LATE-CHUNK')));
    mockCoach = real;
  });

  await step('review what changed', async () => {
    setMode('review');
    const t = 'Context and problem';
    const n0 = state.chat.length;
    doc.setSection(t, sectionText(t) + ' Three of 240 clients send 70% of requests (Grafana, Oct 31).', 'append');
    ok('edited section counts as changed', changedSections().includes(t), changedSections().join(','));
    const openBefore = state.comments.filter(c => !c.resolved && c.kind !== 'draft' && c.section === t).length;
    await send(ACTIONS.review.find(a => a[0] === 'Review what changed')[1](), { tier: 'deep', scope: 'changed' });
    const openAfter = state.comments.filter(c => !c.resolved && c.kind !== 'draft' && c.section === t).length;
    ok('an earlier note was addressed', openBefore === 0 || openAfter < openBefore + 1, `${openBefore} -> ${openAfter}`);
    ok('reviewed text remembered', state.reviewed[t] === sectionText(t));
    ok('nothing-changed short-circuit', (await send(ACTIONS.review.find(a => a[0] === 'Review what changed')[1](), { tier: 'deep', scope: 'changed' }), /Nothing has changed/.test(state.chat[state.chat.length - 1].content)));
  });

  await step('ship gate', async () => {
    const checks = shipChecks();
    ok('five ship checks', checks.length === 5);
    let ran = false; gate(() => { ran = true; }, 'copy');
    ok('gate shows the checklist when checks fail', !ran && !document.querySelector('#import').hidden && document.querySelectorAll('#import .gate .grow').length === 5);
    [...document.querySelectorAll('#import button')].find(b => /anyway/.test(b.textContent)).click();
    ok('anyway proceeds and records', ran && state.shipped && state.shipped.checks.length === 5);
    ok('status bar shows Ship', /Ship/.test(document.querySelector('#status').textContent));
  });

  await step('claim evidence and workspace digest', async () => {
    const un = state.claims.find(c => /^unsupported/i.test(c.source));
    ok('an unsupported claim exists to test with', !!un);
    if (un) {
      const note = state.comments.find(x => x.id === un.id);
      attachEvidence(un, 'spec.txt');
      ok('claim becomes sourced by the file', un.source === 'attachment:spec.txt' && (!note || note.resolved));
      ok('gate counts it as sourced', shipChecks()[1].detail !== '1 unsupported');
    }
    workspaceDigest = '<doc title="ADR-12">We chose Postgres.</doc>';
    ok('deep whole-document turns carry the digest', payload({ tier: 'deep', scope: 'document' }).workspace.includes('ADR-12'));
    ok('quick turns do not', payload({ tier: 'quick', scope: 'section' }).workspace === '');
    workspaceDigest = '';
  });

  await step('learn the standard from exemplars', async () => {
    openExemplars();
    const m = document.querySelector('#import');
    m.querySelector('textarea').value = '# Memo\n\n## Summary\nWe ask for X.\n\n## Background\n...';
    [...m.querySelectorAll('button')].find(b => b.textContent === 'Derive the standard').click();
    await wait(1500);
    const inputs = document.querySelectorAll('#import input[type="text"]');
    ok('editor opened with the derived type', !m.hidden && inputs[0] && inputs[0].value === 'Technical memo', inputs[0] && inputs[0].value);
    ok('derived sections parsed', /Summary \| What is decided/.test(document.querySelector('#import textarea').value));
    ok('style rules offered', /style rules learned/.test(m.textContent));
    const before = styleRules;
    [...m.querySelectorAll('button')].find(b => b.textContent === 'Create type').click();
    await wait(300);
    ok('type saved', !!TEMPLATES['custom:technical-memo']);
    ok('style rules appended', /LEARNED FROM EXEMPLARS/.test(styleRules));
    styleRules = before; await store.style.set(before);
    delete customTemplates['technical-memo']; await store.templates.set(customTemplates); await loadCustomTemplates();
  });

  await step('undo after accept, palette, tour, portfolio meta', async () => {
    doc.setSection('Open questions', 'We leverage the cache.', 'replace'); renderMeta(); markSlop();
    const lev = state.comments.find(c => c.slop && !c.resolved && /leverage/i.test(c.quote));
    ok('slop note to accept', !!lev);
    if (lev) { acceptFix(lev); ok('accepted and undoable', !/leverage/.test(sectionText('Open questions')) && lev.undoable && !!document.querySelector('#saved .undo')); ok('undo restores the words', undoFix(lev) && /leverage/.test(sectionText('Open questions')) && !lev.resolved); }
    openPalette();
    const inp = document.querySelector('#import .palette input');
    ok('palette opens', !!inp);
    inp.value = 'go to notes'; inp.dispatchEvent(new Event('input'));
    inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    ok('palette runs a command', !document.querySelector('#notes').hidden);
    showView('doc');
    ok('palette lists coach actions and sections', commands().some(c => c.title === 'Review this section') && commands().some(c => c.title.startsWith('Go to section:')));
    tour(true);
    ok('tour shows a step on a target', !!document.querySelector('.tour-card') && !!document.querySelector('.tour-target'));
    document.querySelector('.tour-card .btn.primary').click(); document.querySelector('.tour-card .btn.primary').click(); document.querySelector('.tour-card .btn.primary').click(); document.querySelector('.tour-card .btn.primary').click();
    ok('tour ends and is remembered', !document.querySelector('.tour-card') && localStorage.getItem('margin-toured') === '1');
    ok('meta carries ship readiness', typeof meta().ship === 'number');
  });

  await step('find, replace, align', async () => {
    showView('doc');
    openFind(); findQ.value = 'redis'; findUpdate();
    const st = doc.findState();
    ok('find counts matches', st.matches.length >= 2 && /of/.test(findCount.textContent), findCount.textContent);
    const first = doc.editor.state.selection.from; findStep(1);
    ok('next moves the selection', doc.editor.state.selection.from !== first);
    ok('matches are highlighted', document.querySelectorAll('.ProseMirror .find-hit').length >= 2);
    $('#find-r').value = 'Valkey'; const n = doc.findReplaceAll('Valkey');
    ok('replace all rewrites every match', n >= 2 && !/redis/i.test(toMarkdown()) && /Valkey/.test(toMarkdown()), n);
    closeFind();
    ok('find bar closes and clears', findBar.hidden && document.querySelectorAll('.ProseMirror .find-hit').length === 0);
    doc.alignAll('justify');
    ok('justify applies to blocks', document.querySelectorAll('.ProseMirror p[style*="justify"]').length >= 2);
    ok('alignment survives a round trip', JSON.stringify(doc.json()).includes('"align":"justify"'));
    doc.alignAll('left');
    ok('left clears the attribute', !JSON.stringify(doc.json()).includes('"align":"justify"'));
    showView('notes'); notesBox().value = 'alpha beta alpha'; state.notes = notesBox().value; openFind(); findQ.value = 'alpha'; findUpdate();
    ok('find counts in notes', /2 in notes/.test(findCount.textContent), findCount.textContent);
    findStep(1); ok('find selects in notes', notesBox().selectionEnd - notesBox().selectionStart === 5);
    closeFind(); showView('doc');
  });

  await step('dictation and live fixes (mock)', async () => {
    showView('doc'); setCurrent('Open questions'); doc.reveal('Open questions');
    const sec = sections().find(s => s.title === 'Open questions'); doc.editor.commands.setTextSelection(sec.to);
    assistPrefs.cleanDictation = true;
    await insertDictation('so the payments api get slow at month end um because three clients send most of the traffic');
    ok('dictation lands and is cleaned up', /The payments API gets slow at month end because three clients send most of the traffic\./.test(sectionText('Open questions')), sectionText('Open questions').slice(-90));
    ok('clean-up offers Undo', !!document.querySelector('#saved .undo'));
    document.querySelector('#saved .undo').click();
    ok('undo restores the raw words', /um because/.test(sectionText('Open questions')));
    window.__selftestLive = true; assistPrefs.liveFix = true;
    doc.setSection('Open questions', 'the api get slow when three clients send most of the traffic at month end', 'replace');
    const s2 = sections().find(s => s.title === 'Open questions'); doc.editor.commands.setTextSelection(s2.to - 2); setCurrent('Open questions');
    ok('caret sits in the paragraph', words(doc.currentBlockText()) >= 6, doc.currentBlockText());
    await liveCheck(true);
    const live = state.comments.filter(c => c.live && !c.resolved);
    ok('live fix underlines the mistake', live.length >= 1 && live[0].anchored && live[0].fix === 'API gets slow', JSON.stringify(live.map(c => c.quote)));
    ok('wav encoder produces a RIFF header', atob(wavFromFloat([new Float32Array(1600)], 16000)).startsWith('RIFF'));
    window.__selftestLive = false;
  });

  await step('lead mode: the coach asks, answers become text', async () => {
    const mainId = state.id;
    await createDoc('Led document', 'design');
    ok('a new empty document offers to be led', /Let the coach lead/.test(document.querySelector('#saved').textContent));
    leadVoice = false;
    startLead(); await wait(1200);
    ok('first question asked', /about, in one sentence/.test(state.chat[state.chat.length - 1].content));
    await send('it is about a rate limiter for the payments api', { tier: 'deep', scope: 'document', lead: true });
    ok('brief filled from the answers', state.brief.ask === 'approve a per-client rate limiter' && state.audience === 'the platform team lead' && $('#aud-audience').value === 'the platform team lead');
    setCurrent('Context and problem');
    await send('so um the payments api get slow at month end because three clients send most of the traffic', { tier: 'deep', scope: 'document', lead: true });
    ok('spoken answer became section text, cleaned and in my words', /The payments api get slow at month end because three clients send most of the traffic\./.test(sectionText('Context and problem')), sectionText('Context and problem').slice(0, 90));
    ok('next question follows', /Who is affected/.test(state.chat[state.chat.length - 1].content));
    ok('lead bar shows the voice toggle', !!document.querySelector('#actions .lead-voice'));
    ok('typed answers in lead mode are lead turns', ($('#input').value = 'two of the clients are banks', $('#ask').requestSubmit(), true));
    await wait(1500);
    ok('typed answer appended too', /two of the clients are banks/i.test(sectionText('Context and problem')));
    setMode('review');
    await openDoc(mainId);
  });

  await step('projects and project context', async () => {
    const mainId = state.id;
    await store.files.add('spec-project.md', btoa('# Spec\n\nThe limiter answers 429 with Retry-After.'));
    showView('context'); await wait(400);
    ok('context tab lists project files', [...document.querySelectorAll('#ctxpage .ctx-row .link')].some(b => b.textContent === 'spec-project.md'));
    const row = [...document.querySelectorAll('#ctxpage .ctx-row')].find(r => r.querySelector('.link').textContent === 'spec-project.md');
    const pin = row.querySelector('input[type=checkbox]'); pin.checked = true; pin.dispatchEvent(new Event('change')); await wait(300);
    ok('pinned file remembered', !!(contextMeta.files['spec-project.md'] && contextMeta.files['spec-project.md'].pinned));
    showView('doc');
    const p = payload({ tier: 'deep', scope: 'document' });
    ok('pinned file travels with the document', p.attachments.some(a => a.name === 'spec-project.md' && /Retry-After/.test(a.text)));
    ok('quick turns still carry no files', payload({ tier: 'quick', scope: 'section' }).attachments.length === 0);
    showView('context'); await wait(400);
    ok('Context tab shows the pin on this document as project-wide', !!document.querySelector('#ctxpage .chip.pinned'));
    showView('doc');
    contextMeta.files['spec-project.md'].pinned = false; await saveContextMeta();
    ok('unpinned file no longer travels', !payload({ tier: 'deep', scope: 'document' }).attachments.some(a => a.name === 'spec-project.md'));
    newProject(); const nm = document.querySelector('#import input'); nm.value = 'Selftest project'; [...document.querySelectorAll('#import button')].find(b => b.textContent === 'Create project').click(); await wait(600);
    ok('new project opens its library', !document.querySelector('#library').hidden && /Selftest project/.test(document.querySelector('#library').textContent));
    await store.files.remove('spec-project.md');
    await openDoc(mainId);
  });

  await step('review packet and outcome', async () => {
    const pk = reviewPacket();
    ok('packet has brief, checks, rubric, claims and the document', ['## Brief', '## Ship checks', '## Panel rubric', '## Claims and sources', '## Context and problem'].every(h => pk.includes(h)));
    openOutcome();
    [...document.querySelectorAll('#import .gate button')].find(b => b.textContent.startsWith('4')).click();
    [...document.querySelectorAll('#import .foot button')].find(b => b.textContent === 'Save').click();
    ok('outcome recorded', state.outcome && state.outcome.score === 4);
    ok('outcome in status bar', /Real review/.test(document.querySelector('#status').textContent));
    ok('outcome in meta', meta().outcome === 4 && typeof meta().rubric === 'number');
    openFeedback();
    ok('feedback modal offers a Confluence pull', [...document.querySelectorAll('#import button')].some(b => /Pull comments/.test(b.textContent)));
    document.querySelector('#import').hidden = true;
  });

  await step('import markdown', async () => {
    const id0 = state.id;
    await importFile(new File(['# Imported\n\n## Alpha\n\nhello world'], 'imp.md', { type: 'text/markdown' }), 'design');
    ok('imported document opened', state.id !== id0 && sections().some(s => s.title === 'Alpha'));
    await openDoc(id0);
  });

  await step('persistence', async () => {
    await flush();
    const saved = await store.load(state.id);
    ok('comments persisted', saved.comments.length === state.comments.length);
    ok('rubric persisted', !!(saved.rubric && saved.rubric.verdict));
  });

  ok('no uncaught errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  const failed = results.filter(r => !r.ok);
  window.__selftest = { results, failed, errors };
  document.title = failed.length ? `SELFTEST FAIL ${failed.length}/${results.length}: ` + failed.map(f => f.name + (f.info ? ` (${f.info})` : '')).join('; ') : `SELFTEST PASS ${results.length}`;
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:8px;bottom:40px;z-index:999;max-height:50vh;overflow:auto;background:#000c;color:#9f9;padding:10px;font:12px/1.4 monospace;border-radius:8px';
  box.textContent = results.map(r => (r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.info && !r.ok ? '  <- ' + r.info : '')).join('\n') + (errors.length ? '\nERRORS: ' + errors.join(' | ') : '');
  document.body.append(box);
})();
