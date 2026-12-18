export const ROUTES = {
  events:'/events', event:'/events/:id', seatmap:'/events/:id/seatmap',
  orders:'/orders', order:'/orders/:id', cancellation:'/orders/:id/cancellation'
};
export const ALLOWED = {
  events:['GET','HEAD'], event:['GET','HEAD','PUT','PATCH'], seatmap:['GET','HEAD'],
  orders:['POST'], order:['GET','HEAD'], cancellation:['POST']
};
export const STATUS = {list:200, created:201, cancelled:204, badJson:400,
  missing:404, method:405, sold:409, alreadyCancelled:409, unknownEvent:422};
export function versioned(path,version=1) { return '/api/v'+version+path; }
export function applyPut(old,body) { return {...body,id:old.id}; }
export function applyPatch(old,body) { return {...old,...body,id:old.id}; }
export function inputCode(validJson) { return validJson ? 422 : 400; }
export function wrongMethod(methods) {
  return {status:405,headers:{Allow:methods.join(', ')}};
}
