(() => {
  'use strict';

  const noticeStates = {
    within: 'Within published dates',
    scheduled: 'Scheduled',
    deadline: 'Deadline day',
    closed: 'Closed',
    official: 'See official notice'
  };

  function noticeState(notice, now = Date.now()) {
    const indiaDay = new Date(now + 330 * 60_000).toISOString().slice(0, 10);
    const { opensOn, opensTime, closesOn, closesTime } = notice;
    if (closesOn && (indiaDay > closesOn ||
        (closesTime && now >= Date.parse(`${closesOn}T${closesTime}+05:30`)))) {
      return 'closed';
    }
    if (opensOn && (indiaDay < opensOn ||
        (opensTime && now < Date.parse(`${opensOn}T${opensTime}+05:30`)))) {
      return 'scheduled';
    }
    if (closesOn === indiaDay && !closesTime) return 'deadline';
    if (opensOn && closesOn) return 'within';
    return 'official';
  }

  const model = { noticeState, noticeStates };
  if (typeof module === 'object') module.exports = model;
  else window.DC_REFERENCE = model;
})();
