// How dates read, on the stone and in the text version. No imports, so the view can share it.
const ENDS = { leaving: 'onwards', dying: 'any day now', should_go: 'any day now' };
export const years = v => {
  const end = v.died || ENDS[v.status] || '';
  return v.born && end ? (v.born === end ? end : `${v.born} – ${end}`) : v.born ? `born ${v.born}` : end;
};
