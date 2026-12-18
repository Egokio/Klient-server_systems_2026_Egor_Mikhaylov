import {ServiceError} from './layers.js';
export const SORTABLE = ['id','name','price','start','free'];
export const FILTERABLE = ['venue','min_price','max_price','min_free'];
export const PAGE_MAX = 100;
function positive(value,fallback) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n>0 ? n : fallback;
}
export function readPage(query) {
  return {page:positive(query.page,1), per:Math.min(PAGE_MAX,positive(query.per,20))};
}
export function readSort(sort='id') {
  const field = typeof sort==='string' ? sort.replace(/^-/,'') : '';
  if (!SORTABLE.includes(field)) {
    throw new ServiceError('invalid','Vigane järjestus',{sort:'Lubatud: '+SORTABLE.join(', ')});
  }
  return {field,desc:sort.startsWith('-')};
}
export function readFilters(query) {
  const filters = {};
  for (const key of FILTERABLE) {
    const value = query[key];
    if (value === undefined) continue;
    if (key==='venue') { filters.venue = String(value).trim(); continue; }
    const n = Number(value);
    if (!String(value).trim() || !Number.isFinite(n) || n<0 || (key==='min_free' && !Number.isInteger(n))) {
      throw new ServiceError('invalid','Vigane filter',{[key]:'Ootan mittenegatiivset arvu'});
    }
    filters[key] = n;
  }
  return filters;
}
export function createPlan(query={}) {
  return {...readPage(query),sort:readSort(query.sort),filters:readFilters(query),q:(query.q || '').trim().toLowerCase()};
}
export function apply(events,plan) {
  const {sort,filters:f,page,per,q} = plan;
  const rows = events.map(e=>({...e,free:e.seats-e.sold})).filter(e=>
    e.name.toLowerCase().includes(q) && (!f.venue || e.venue===f.venue) &&
    e.price >= (f.min_price ?? 0) && e.price <= (f.max_price ?? Infinity) && e.free >= (f.min_free ?? 0));
  rows.sort((a,b)=>{
    const x = a[sort.field], y = b[sort.field];
    const cmp = typeof x==='string' ? x.localeCompare(y,'et') : x-y;
    return (sort.desc ? -cmp : cmp) || a.id-b.id;
  });
  const total = rows.length;
  const start = (page-1)*per;
  return {rows:rows.slice(start,start+per),total,page,pages:Math.max(1,Math.ceil(total/per))};
}
