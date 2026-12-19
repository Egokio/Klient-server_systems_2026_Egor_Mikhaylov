import {ServiceError} from './layers.js';
export const SORTABLE = ['id','name','price','start','free'];
export const FILTERABLE = ['venue','min_price','max_price','free_at_least','min_free'];
export const PAGE_DEFAULT = 20;
export const PAGE_MAX = 100;
export function readPage({page,per}={}) {
  const n = Math.max(1,parseInt(page,10) || 1);
  const k = Math.min(PAGE_MAX,Math.max(1,parseInt(per,10) || PAGE_DEFAULT));
  return {page:n,per:k,offset:(n-1)*k};
}
export function readSort(sort='start') {
  const field = typeof sort==='string' ? sort.replace(/^-/,'') : '';
  if (!SORTABLE.includes(field)) {
    throw new ServiceError('invalid','Vigane järjestus',{sort:'lubatud: '+SORTABLE.join(', ')});
  }
  return {field,dir:sort.startsWith('-') ? -1 : 1};
}
export function readFilters(query={}) {
  const filters = {};
  for (const key of FILTERABLE) {
    const value = query[key];
    if (value === undefined || !String(value).trim()) continue;
    if (key==='venue') { filters.venue = String(value).trim(); continue; }
    const n = Number(value);
    if (!Number.isFinite(n) || n<0 || (['min_free','free_at_least'].includes(key) && !Number.isInteger(n))) {
      throw new ServiceError('invalid','Vigane filter',{[key]:'Ootan mittenegatiivset arvu'});
    }
    filters[key === 'min_free' ? 'free_at_least' : key] = n;
  }
  return filters;
}
export function createPlan(query={}) {
  return {...readPage(query),sort:readSort(query.sort),filters:readFilters(query),
    search:String(query.search ?? query.q ?? '').trim().toLowerCase()};
}
export function apply(events,plan) {
  const {sort,filters:f,page,per,offset,search} = plan;
  const free = e=>e.seats-e.sold;
  const rows = events.filter(e=>
    (e.name.toLowerCase().includes(search) || e.venue.toLowerCase().includes(search)) &&
    (!f.venue || e.venue===f.venue) &&
    e.price >= (f.min_price ?? 0) && e.price <= (f.max_price ?? Infinity) && free(e) >= (f.free_at_least ?? 0));
  rows.sort((a,b)=>{
    const key=e=>sort.field==='free' ? free(e) : e[sort.field];
    const x = key(a), y = key(b);
    return (x===y ? 0 : (x>y ? 1 : -1)*sort.dir) || a.id-b.id;
  });
  const total = rows.length;
  return {rows:rows.slice(offset,offset+per),total,page,per,pages:Math.max(1,Math.ceil(total/per))};
}
