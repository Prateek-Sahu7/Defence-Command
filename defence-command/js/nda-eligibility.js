(() => {
  'use strict';

  // UPSC Notice 3/2027, sections 3 and 9. These dates belong only to NDA & NA (I) 2027.
  const entries = [
    { name: 'NDA Army', kind: 'army' },
    { name: 'NDA Navy', kind: 'naval' },
    { name: 'Indian Naval Academy · 10+2 entry', kind: 'naval' },
    { name: 'NDA Air Force · Flying', kind: 'flying' },
    { name: 'NDA Air Force · Ground Duty', kind: 'ground' }
  ];
  const { check, yesNo, nationalityCheck, parseDate, birthRange, resultStatus } =
    typeof module === 'object' && module.exports ? require('./eligibility-common.js') : window.DC_ELIGIBILITY;
  const hasSchoolSubjects = education => education === 'passed' || education === 'appearing';

  function educationCheck(education) {
    if (education === 'passed') return check('pass', 'You have passed Class 12 or its equivalent.');
    if (education === 'appearing') return check('conditional', 'You may apply while appearing for Class 12. Submit proof of passing by 24 December 2027.');
    if (education === 'below') return check('fail', 'You must have passed Class 12 or be appearing for the qualifying examination.');
    return check('review', 'Ask UPSC to confirm whether your qualification is accepted as equivalent under section 3(c).');
  }

  function evaluate(answers) {
    const common = [
      birthRange(parseDate(answers.birth), '2008-07-01', '2011-07-01'),
      nationalityCheck(answers.nationality, answers.certificate, 'nda'),
      yesNo(answers.marriage, check('pass', 'You meet the unmarried-through-training condition.'),
        check('fail', 'UPSC requires candidates to be unmarried at application and throughout training.'),
        'Confirm that you can meet the marriage condition through the end of training.'),
      educationCheck(answers.education),
      yesNo(answers.restriction, check('fail', 'The selected service restriction prevents admission under section 3.'),
        check('pass', 'You reported no commissioning bar or disciplinary withdrawal.'),
        'Verify any commissioning bar or academy disciplinary withdrawal under section 3.')
    ];

    const byEntry = entries.map(({ name, kind }) => {
      const specific = [];
      if (kind === 'army') {
        specific.push(check('pass', 'Any Class 12 subject combination is accepted.'));
      } else if (hasSchoolSubjects(answers.education)) {
        specific.push(yesNo(answers.pcm, check('pass', 'Your subjects include Physics, Chemistry and Mathematics.'),
          check('fail', 'This entry requires Physics, Chemistry and Mathematics at Class 12 level.'),
          'Confirm that all three required subjects appear in your Class 12 qualification.'));
      }
      const flyingRestricted = answers.pilot === 'failed' || answers.pilot === 'glasses';
      if (kind === 'flying') {
        if (flyingRestricted) specific.push(check('fail', 'Your reported pilot test history rules out Flying under section 9.'));
        else if (answers.pilot === 'new') specific.push(check('pass', 'You will need to qualify in pilot aptitude testing during selection.'));
        else if (answers.pilot === 'passed') specific.push(check('pass', 'You reported an officially confirmed pilot aptitude pass.'));
        else specific.push(check('review', 'Verify your previous pilot test outcome before choosing Flying.'));
      }
      if (kind === 'ground' && flyingRestricted) {
        specific.push(check('conditional', 'Indicate willingness for Ground Duty on the exam form and at the selection centre.'));
      }
      return { name, status: resultStatus([...common, ...specific]), specific };
    });
    return { common, byEntry };
  }

  const api = { evaluate, hasSchoolSubjects };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.DC_NDA = api;
})();
