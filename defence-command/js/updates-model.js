(() => {
  'use strict';

  const version = 1;
  const source = 'pib-mod';
  const publishers = {
    'pib-mod': {
      name: 'Ministry of Defence · PIB Delhi', linkText: 'Read the PIB release',
      idPattern: /^pib-\d{5,10}$/, validateUrl: pibUrl
    },
    'indian-army': {
      name: 'Indian Army', linkText: 'Read the Army announcement on X',
      idPattern: /^army-\d{15,20}$/, validateUrl: armyUrl
    }
  };
  const reviewAgeDays = 7;
  const dayInMs = 86_400_000;
  const indiaOffset = 330 * 60_000;
  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'
  });

  function indiaDate(now = Date.now()) {
    return new Date(now + indiaOffset).toISOString().slice(0, 10);
  }

  function validDate(day) {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const instant = new Date(day + 'T00:00:00Z');
    return Number.isFinite(instant.getTime()) && instant.toISOString().slice(0, 10) === day;
  }

  function checkedText(value, limit, field) {
    if (typeof value !== 'string' || !value.trim() || value.length > limit) {
      throw new Error(`Invalid update ${field}`);
    }
    return value.trim();
  }

  function pibUrl(value, id) {
    if (typeof value !== 'string' || value.length > 300) throw new Error(`Invalid source URL for ${id}`);
    const url = new URL(value);
    const officialOrigin = ['https://www.pib.gov.in', 'https://pib.gov.in'].includes(url.origin);
    const releasePage = ['/PressReleasePage.aspx', '/PressReleseDetailm.aspx'].includes(url.pathname);
    if (!officialOrigin || !releasePage || url.username || url.password || url.hash ||
        url.searchParams.getAll('PRID').length !== 1 || url.searchParams.get('PRID') !== id.slice(4) ||
        url.searchParams.getAll('lang').length !== 1 || url.searchParams.get('lang') !== '1') {
      throw new Error(`Invalid source URL for ${id}`);
    }
    for (const [name, field] of url.searchParams) {
      if (!['PRID', 'lang', 'reg', 'v'].includes(name) || !/^\d+$/.test(field)) {
        throw new Error(`Invalid source URL parameter for ${id}`);
      }
    }
    return url.href;
  }

  function armyUrl(value, id) {
    if (value !== 'https://x.com/adgpi/status/' + id.slice('army-'.length)) {
      throw new Error(`Invalid Indian Army announcement URL for ${id}`);
    }
    return value;
  }

  function publisherFor(entry) {
    return publishers[entry.source ?? source];
  }

  function normalize(raw, today = indiaDate()) {
    const announcements = raw?.announcements === undefined ? [] : raw.announcements;
    if (!raw || raw.version !== version || raw.source !== source ||
        !validDate(raw.reviewedOn) || raw.reviewedOn > today ||
        !Array.isArray(raw.entries) || !Array.isArray(announcements) ||
        raw.entries.length + announcements.length > 50) {
      throw new Error('Invalid public updates edition');
    }
    const seen = new Set();
    const entries = raw.entries.concat(announcements).map(entry => {
      const publisherKey = entry?.source === undefined ? source : entry.source;
      if (typeof publisherKey !== 'string' || !Object.hasOwn(publishers, publisherKey)) {
        throw new Error('Unknown public update publisher');
      }
      const publisher = publishers[publisherKey];
      if (!entry || typeof entry.id !== 'string' || !publisher.idPattern.test(entry.id) || seen.has(entry.id)) {
        throw new Error('Missing or duplicate public update ID');
      }
      seen.add(entry.id);
      const { id, publishedAt } = entry;
      if (typeof publishedAt !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d\+05:30$/.test(publishedAt) ||
          !validDate(publishedAt.slice(0, 10)) || publishedAt.slice(0, 10) > raw.reviewedOn) {
        throw new Error(`Invalid publication time for ${id}`);
      }
      return {
        id,
        ...(publisherKey === source ? {} : { source: publisherKey }),
        topic: checkedText(entry.topic, 45, 'topic'),
        title: checkedText(entry.title, 160, 'title'),
        summary: checkedText(entry.summary, 380, 'summary'),
        publishedAt,
        url: publisher.validateUrl(entry.url, id)
      };
    });
    entries.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id));
    return { version, source, reviewedOn: raw.reviewedOn, entries };
  }

  function dateLabel(day) {
    return dateFormatter.format(new Date(day + 'T00:00:00Z'));
  }

  function publicationLabel(dateTime) {
    return `${dateLabel(dateTime.slice(0, 10))}, ${dateTime.slice(11, 16)} IST`;
  }

  function reviewDue(reviewedOn, today = indiaDate()) {
    return (Date.parse(today) - Date.parse(reviewedOn)) / dayInMs >= reviewAgeDays;
  }

  function filterEntries(edition, { query = '', topic = '', source = '', from = '', to = '' } = {}) {
    if (from !== '' && !validDate(from)) {
      return { entries: [], error: 'Enter a valid start date.' };
    }
    if (to !== '' && !validDate(to)) {
      return { entries: [], error: 'Enter a valid end date.' };
    }
    if (from && to && from > to) {
      return { entries: [], error: 'The start date must be on or before the end date.' };
    }
    const terms = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const entries = edition.entries.filter(entry => {
      // Normalized timestamps carry their original IST calendar date.
      const publishedOn = entry.publishedAt.slice(0, 10);
      if ((source && source !== (entry.source ?? edition.source)) || (topic && entry.topic !== topic) ||
          (from && publishedOn < from) || (to && publishedOn > to)) {
        return false;
      }

      const searchable = `${entry.title} ${entry.summary} ${entry.topic} ${publisherFor(entry).name}`.toLowerCase();
      return terms.every(term => searchable.includes(term));
    });
    return { entries, error: null };
  }

  function topicCounts(entries) {
    const counts = new Map();
    for (const { topic } of entries) counts.set(topic, (counts.get(topic) || 0) + 1);
    return Array.from(counts, ([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic, 'en'));
  }

  const model = { publishers, publisherFor, normalize, dateLabel, publicationLabel, reviewDue, filterEntries, topicCounts };
  if (typeof module === 'object') module.exports = model;
  else window.DC_UPDATES = model;
})();
