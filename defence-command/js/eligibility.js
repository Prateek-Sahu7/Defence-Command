(() => {
  'use strict';

  const form = document.getElementById('eligibility-check');
  if (!form) return;
  const fields = form.elements;
  const selector = document.getElementById('exam-picker');
  const result = document.getElementById('eligibility-result');
  const resultTitle = document.getElementById('eligibility-result-title');
  const calendar = document.getElementById('birth-calendar');
  const { parseDate, needsCertificate, labels } = window.DC_ELIGIBILITY;
  const nda = window.DC_NDA;
  const cds = window.DC_CDS;
  const exam = () => selector.querySelector('input:checked').value;
  const dayFirst = iso => iso ? iso.split('-').reverse().join('/') : '';

  function toggleField(field, visible) {
    field.disabled = !visible;
    field.closest('label').hidden = !visible;
  }

  function checkDate(field) {
    const iso = parseDate(field.value);
    field.setCustomValidity(field.value && !iso ? 'Enter a real date as DD/MM/YYYY, for example 28/02/2006.' : '');
    return iso;
  }

  function refresh() {
    const isCds = exam() === 'cds';
    const birth = checkDate(fields.birth);
    if (calendar.value !== birth) calendar.value = birth;
    const migration = document.getElementById('migration-help');
    migration.hidden = fields.nationality.value !== 'origin';
    if (migration.hidden) fields.nationality.removeAttribute('aria-describedby');
    else fields.nationality.setAttribute('aria-describedby', migration.id);
    toggleField(fields.certificate, needsCertificate(fields.nationality.value));
    toggleField(fields.pcm, !isCds && nda.hasSchoolSubjects(fields.education.value));

    const hasDegree = isCds && cds.isDegreeCandidate(fields.degreeStage.value);
    const considerMensCourses = isCds && fields.courseCategory.value !== '' && fields.courseCategory.value !== 'women';
    toggleField(fields.degree, hasDegree);
    toggleField(fields.schoolPM, hasDegree && considerMensCourses);
    toggleField(fields.proofDate, isCds && fields.degreeStage.value === 'final');
    checkDate(fields.proofDate);
    toggleField(fields.flyingRestriction, considerMensCourses);
    toggleField(fields.licence, considerMensCourses && cds.needsLicenceCheck(birth));
    const previousMarriage = isCds && fields.courseCategory.value !== 'men' && cds.isPreviousMarriage(fields.cdsMarriage.value);
    toggleField(fields.otaConditions, previousMarriage);
    if (previousMarriage) {
      document.getElementById('ota-question').textContent = fields.cdsMarriage.value === 'divorced'
        ? 'For OTA, are you without children and in possession of your divorce documents?'
        : 'For OTA, are you without children?';
    }
    result.hidden = true;
  }

  function switchExam() {
    const current = exam();
    for (const section of document.querySelectorAll('[data-for-exam]')) {
      section.hidden = section.dataset.forExam !== current;
      if (section.matches('fieldset')) section.disabled = section.hidden;
      if (section.matches('label')) section.querySelector('select').disabled = section.hidden;
    }
    refresh();
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function showResult({ common, byEntry }) {
    resultTitle.textContent = (exam() === 'cds' ? 'CDS' : 'NDA & NA') + ' (I) 2027 eligibility by entry';
    document.getElementById('eligibility-summary').textContent = Object.entries(labels).map(([status, text]) => {
      const count = byEntry.filter(entry => entry.status === status).length;
      return count ? text + ' (' + count + ')' : '';
    }).filter(Boolean).join(' · ');
    document.getElementById('eligibility-common').replaceChildren(...common.map(item => element('li', item.reason)));
    document.getElementById('eligibility-entries').replaceChildren(...byEntry.map(({ name, status, specific }) => {
      const group = document.createElement('div');
      const detail = document.createElement('dd');
      detail.append(element('strong', labels[status]));
      if (specific.length) {
        const list = document.createElement('ul');
        for (const item of specific) list.append(element('li', item.reason));
        detail.append(list);
      }
      group.append(element('dt', name), detail);
      return group;
    }));
    result.hidden = false;
    resultTitle.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const answers = Object.fromEntries(new FormData(form));
    showResult((exam() === 'cds' ? cds : nda).evaluate(answers));
  });

  function updateAnswers(event) {
    if (event.target === calendar) fields.birth.value = dayFirst(calendar.value);
    if (event.target === fields.cdsMarriage) fields.otaConditions.value = '';
    refresh();
    if (event.target === calendar && event.type === 'change') fields.birth.focus();
  }
  form.addEventListener('input', updateAnswers);
  form.addEventListener('change', updateAnswers);

  function insertDateSlashes(event) {
    if (event.isComposing || !event.inputType?.startsWith('insert')) return;
    const field = event.currentTarget;
    const value = field.value;
    const caret = field.selectionStart;
    if (event.data === '/' && caret > 1 && value.slice(caret - 2, caret) === '//') {
      field.setRangeText('', caret - 1, caret, 'end');
      return;
    }
    // Leave native selection and individual digit edits alone inside an existing date.
    if (caret !== value.length || field.selectionEnd !== caret) return;
    const formatted = value
      .replace(/^(\d{2})(\d{0,6})$/, '$1/$2')
      .replace(/^(\d{1,2}\/\d{2})(\d{0,4})$/, '$1/$2');
    if (formatted !== value) field.setRangeText(formatted, 0, value.length, 'end');
  }

  for (const field of [fields.birth, fields.proofDate]) {
    field.addEventListener('input', insertDateSlashes);
    field.addEventListener('blur', () => {
      const iso = checkDate(field);
      if (iso) field.value = dayFirst(iso);
    });
  }

  function openCalendar(event) {
    if (typeof calendar.showPicker !== 'function') return;
    try {
      calendar.showPicker();
      event.preventDefault();
    } catch {
      // Embedded previews may require the date input's native activation.
    }
  }
  calendar.addEventListener('click', openCalendar);
  calendar.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') openCalendar(event);
  });

  function openRequestedExam() {
    const requested = new URLSearchParams(location.search).get('exam');
    selector.querySelector(requested === 'cds' ? '[value="cds"]' : '[value="nda"]').checked = true;
    switchExam();
  }
  selector.addEventListener('change', () => {
    switchExam();
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      const url = new URL(location.href);
      url.searchParams.set('exam', exam());
      history.replaceState(history.state, '', url);
    }
  });
  document.getElementById('eligibility-clear').addEventListener('click', () => {
    form.reset();
    switchExam();
    fields.birth.focus();
  });
  window.addEventListener('pageshow', openRequestedExam);
  window.addEventListener('popstate', openRequestedExam);
  openRequestedExam();
  form.hidden = false;
  selector.hidden = false;
})();
