(() => {
  'use strict';

  const { check, yesNo, nationalityCheck, parseDate, birthRange, resultStatus } =
    typeof module === 'object' && module.exports ? require('./eligibility-common.js') : window.DC_ELIGIBILITY;

  // UPSC Notice 4/2027-CDS-I, sections 3, 8–10 and the course preference notes.
  const entries = [
    { id: 'ima', name: 'Indian Military Academy (IMA)', category: 'men', from: '2004-01-01', to: '2009-01-01', proof: '2028-01-01' },
    { id: 'ina', name: 'Indian Naval Academy (INA)', category: 'men', from: '2004-01-01', to: '2009-01-01', proof: '2028-01-01' },
    { id: 'afa', name: 'Air Force Academy (AFA) · Pre-Flying', category: 'men', from: '2004-01-01', to: '2008-01-01', proof: '2027-11-13' },
    { id: 'ota-men', name: 'Officers’ Training Academy (OTA) · SSC Men', category: 'men', from: '2003-01-01', to: '2009-01-01', proof: '2028-04-01' },
    { id: 'ota-women', name: 'Officers’ Training Academy (OTA) · SSC Women', category: 'women', from: '2003-01-01', to: '2009-01-01', proof: '2028-04-01' }
  ];
  const proofLabels = { '2027-11-13': '13 November 2027', '2028-01-01': '1 January 2028', '2028-04-01': '1 April 2028' };
  const licenceFrom = '2002-01-01';
  const standardAfaFrom = entries.find(entry => entry.id === 'afa').from;
  const needsLicenceCheck = birth => Boolean(birth && birth >= licenceFrom && birth < standardAfaFrom);
  const isDegreeCandidate = stage => stage === 'graduate' || stage === 'final';
  const isPreviousMarriage = status => status === 'widowed' || status === 'divorced';

  function ageCheck(entry, birth, licence) {
    if (entry.id === 'afa' && needsLicenceCheck(birth)) {
      return yesNo(licence,
        check('pass', 'Your birth date qualifies under the DGCA commercial pilot licence extension (1 January 2002 to 1 January 2008).'),
        check('fail', 'Your birth date is outside the standard AFA window. The extension requires a current Indian DGCA commercial pilot licence.'),
        'Check your DGCA commercial pilot licence. Only a valid, current licence extends this age window.');
    }
    return birthRange(birth, entry.id === 'afa' && licence === 'yes' ? licenceFrom : entry.from, entry.to);
  }

  function marriageCheck(entry, answers, birth) {
    const status = answers.cdsMarriage;
    if (status === 'single') return check('pass', 'You meet the unmarried entry condition.');
    if (entry.id === 'ota-women' && isPreviousMarriage(status)) {
      return yesNo(answers.otaConditions, check('pass', 'You meet the stated OTA exception for your marital status.'),
        check('fail', 'This OTA exception requires no children and no remarriage. Divorced applicants must also hold their divorce documents.'),
        'Check the widow or divorcee conditions in section 3(b)(v).');
    }
    if (status === 'married' && entry.id === 'afa') {
      if (!birth) return check('review', 'Confirm whether you will be 25 by 1 January 2028.');
      return birth <= '2003-01-01' ? check('pass', 'You will be at least 25 on 1 January 2028. The AFA married-candidate provision applies.')
        : check('fail', 'Married applicants for AFA must be at least 25 on 1 January 2028.');
    }
    if (status === 'married' || isPreviousMarriage(status)) {
      return check('fail', 'Your marital status falls outside the conditions for this entry.');
    }
    return check('review', 'Confirm which marital-status provision in section 3(b) applies to you.');
  }

  function degreeStage(stage) {
    if (stage === 'graduate') return check('pass', 'Have your degree or provisional certificate ready for the SSB interview.');
    if (stage === 'final') return check('conditional', 'Final-year applicants need a college or university certificate at SSB confirming they can supply degree proof by the academy deadline.');
    if (stage === 'earlier') return check('fail', 'Applicants must already hold a qualifying degree or be in its final year or semester.');
    return check('review', 'Check your degree status or exceptional qualification with UPSC under section 3(c).');
  }

  function qualification(entry, answers) {
    const { degree, schoolPM } = answers;
    if (!['be', 'engineering', 'bsc-physics', 'other-degree'].includes(degree)) {
      return check('review', 'Confirm recognition or equivalence of the qualification with UPSC.');
    }
    if (entry.id === 'ima' || entry.id.startsWith('ota-')) return check('pass', 'A recognised degree or equivalent in any discipline is accepted.');
    if (entry.id === 'afa' && degree === 'be') return check('pass', 'Your Bachelor of Engineering or confirmed equivalent meets the AFA degree requirement.');
    if (entry.id === 'ina') {
      if (degree === 'other-degree') return check('fail', 'INA lists an engineering degree or a B.Sc. with Physics as a core or elective subject.');
      if (degree !== 'bsc-physics' && schoolPM !== 'yes') {
        return check('review', 'Your engineering degree is listed. Confirm the Class 12 Physics and Mathematics clause with UPSC for your route.');
      }
    }
    if (entry.id === 'afa' && degree === 'engineering' && schoolPM !== 'yes') {
      return check('review', 'Confirm whether your engineering qualification is equivalent to a Bachelor of Engineering for the AFA alternative.');
    }
    return yesNo(schoolPM, check('pass', 'Your degree and Class 12 Physics and Mathematics meet this entry’s education rule.'),
      check('fail', 'Your degree route requires both Physics and Mathematics at Class 12 level.'),
      'Confirm whether your Class 12 qualification includes both Physics and Mathematics.');
  }

  function degreeProof(entry, value) {
    const deadline = proofLabels[entry.proof];
    const date = parseDate(value);
    if (value && !date) return check('review', 'Enter a valid expected degree proof date.');
    if (date && date > entry.proof) return check('fail', 'Your expected degree proof date is after the deadline of ' + deadline + '.');
    return check('conditional', 'Submit proof of passing by ' + deadline + '.');
  }

  const withdrawals = {
    ima: ['ima', 'ota-men', 'ota-women'],
    'ncc-graduate': ['ima', 'ota-men', 'ota-women'],
    ota: ['ota-men', 'ota-women'],
    'naval-cadet': ['ina']
  };

  function serviceCheck(record) {
    if (record === 'barred') return check('fail', 'A commissioning bar or disqualifying academy removal prevents admission under this notice.');
    if (record === 'clear') return check('pass', 'You reported no service bar or disqualifying withdrawal.');
    if (Object.hasOwn(withdrawals, record)) return check('pass', 'Your previous training withdrawal is checked separately for each academy.');
    return check('review', 'Check your service record against sections 3 and 9 with the relevant headquarters.');
  }

  function evaluate(answers) {
    const birth = parseDate(answers.birth);
    const common = [nationalityCheck(answers.nationality, answers.certificate, 'cds'),
      degreeStage(answers.degreeStage), serviceCheck(answers.cdsService)];
    const byEntry = entries.map(entry => {
      const specific = [];
      if (answers.courseCategory !== entry.category) {
        if (['men', 'women'].includes(answers.courseCategory)) {
          const reason = entry.category === 'men' ? 'This notice lists this entry for men.' : 'This is the OTA women’s course.';
          return { name: entry.name, status: 'fail', specific: [check('fail', reason)] };
        }
        specific.push(check('review', 'Confirm which course category applies.'));
      }
      specific.push(ageCheck(entry, birth, answers.licence), marriageCheck(entry, answers, birth));
      if (withdrawals[answers.cdsService]?.includes(entry.id)) {
        specific.push(check('fail', 'Section 9 excludes this course following the training withdrawal you selected.'));
      }
      if (isDegreeCandidate(answers.degreeStage)) specific.push(qualification(entry, answers));
      if (answers.degreeStage === 'final') specific.push(degreeProof(entry, answers.proofDate));
      if (entry.id === 'afa') {
        specific.push(yesNo(answers.flyingRestriction,
          check('fail', 'The flying restriction you selected rules out AFA under the selection rules.'),
          check('pass', 'To be considered for AFA, list it as your first preference.'),
          'Check the AFA pilot aptitude and spectacles provisions in the selection rules.'));
      }
      return { name: entry.name, status: resultStatus([...common, ...specific]), specific };
    });
    return { common, byEntry };
  }

  const api = { evaluate, needsLicenceCheck, isDegreeCandidate, isPreviousMarriage };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.DC_CDS = api;
})();
