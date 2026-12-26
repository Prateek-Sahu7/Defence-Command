(() => {
  'use strict';

  const labels = { pass: 'Meets checked criteria', conditional: 'Conditional', review: 'Needs confirmation', fail: 'Does not meet criteria' };
  const check = (status, reason) => ({ status, reason });
  const needsCertificate = value => value === 'nepal' || value === 'origin';

  function yesNo(answer, yes, no, unsure) {
    if (answer === 'yes') return yes;
    if (answer === 'no') return no;
    return check('review', unsure);
  }

  function nationalityCheck(category, certificate, exam) {
    if (category === 'india') return check('pass', 'Indian citizenship meets the nationality rule.');
    if (category === 'gorkha') return check('pass', 'Gorkha subjects of Nepal are exempt from the eligibility certificate.');
    if (needsCertificate(category)) {
      const missing = exam === 'cds'
        ? check('conditional', 'Provisional admission is possible if the Government of India issues your certificate before UPSC declares the result.')
        : check('fail', 'Your nationality category requires a Government of India eligibility certificate.');
      return yesNo(certificate, check('pass', 'You have the required Government of India eligibility certificate.'),
        missing, 'Confirm the status of your Government of India eligibility certificate.');
    }
    if (category === 'other') return check('fail', 'Section 3(a) does not list the nationality category you selected.');
    return check('review', 'Check your nationality category against section 3(a).');
  }

  // The displayed date uses Indian day/month order. Calendar controls supply ISO dates.
  function parseDate(value) {
    if (typeof value !== 'string') return '';
    let iso = value.trim();
    const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(iso) || /^(\d{2})(\d{2})(\d{4})$/.exec(iso);
    if (parts) iso = parts[3] + '-' + parts[2].padStart(2, '0') + '-' + parts[1].padStart(2, '0');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso.startsWith('0000')) return '';
    const date = new Date(iso + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : '';
  }

  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });

  function birthRange(birth, earliest, latest) {
    if (!birth) return check('review', 'Enter a valid date of birth from your school certificate.');
    const inside = birth >= earliest && birth <= latest;
    const limits = [earliest, latest].map(day => dateLabel.format(new Date(day + 'T00:00:00Z'))).join(' through ');
    return check(inside ? 'pass' : 'fail', 'Your date of birth is ' + (inside ? 'inside' : 'outside') +
      ' the range ' + limits + ', inclusive.');
  }

  function resultStatus(checks) {
    return ['fail', 'review', 'conditional'].find(status => checks.some(item => item.status === status)) || 'pass';
  }

  const api = { labels, check, yesNo, needsCertificate, nationalityCheck, parseDate, birthRange, resultStatus };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.DC_ELIGIBILITY = api;
})();
