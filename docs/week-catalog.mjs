// The full and free pages share one content source. This selects display scope.
export function selectPublishedWeeks(weeks, publishedWeekIds, displayLabels = {}, options = {}) {
  if (!Array.isArray(weeks) || !Array.isArray(publishedWeekIds))
    throw new TypeError('A published week list is required.');
  const available = new Set(weeks.map(week => week.id));
  if (publishedWeekIds.some(id => typeof id !== 'string' || !available.has(id)))
    throw new TypeError('A published week is missing from the content source.');
  const published = new Set(publishedWeekIds);
  const source = options.usePublishedOrder ? [...published].map(id => weeks.find(week => week.id === id)) : weeks.filter(week => published.has(week.id));
  return source.map(week => {
    const label = displayLabels?.[week.id];
    const override = options.displayOverrides?.[week.id];
    const fields = Object.fromEntries(['title','shortTitle','scenario'].filter(key=>typeof override?.[key] === 'string').map(key=>[key,override[key]]));
    if (typeof label === 'string' && label.trim()) fields.label = label;
    return Object.keys(fields).length ? {...week, ...fields} : week;
  });
}
