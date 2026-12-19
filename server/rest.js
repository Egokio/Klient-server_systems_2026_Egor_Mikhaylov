export const ROUTE_PATHS = {
  events:'/events', event:'/events/:id', seatmap:'/events/:id/seatmap',
  orders:'/orders', order:'/orders/:id', cancellation:'/orders/:id/cancellation'
};
const api = path=>'/api'+path;
const withId = (path,id)=>api(path.replace(':id',encodeURIComponent(id)));
export const ROUTES = {
  events:api(ROUTE_PATHS.events), event:id=>withId(ROUTE_PATHS.event,id),
  seatmap:id=>withId(ROUTE_PATHS.seatmap,id), orders:api(ROUTE_PATHS.orders),
  order:id=>withId(ROUTE_PATHS.order,id), cancellation:id=>withId(ROUTE_PATHS.cancellation,id)
};
export const ALLOWED = {
  events:['GET','HEAD','OPTIONS'], event:['GET','HEAD','PUT','PATCH','OPTIONS'], seatmap:['GET','HEAD','OPTIONS'],
  orders:['POST','OPTIONS'], order:['GET','HEAD','OPTIONS'], cancellation:['POST','OPTIONS']
};
export const STATUS = {
  brokenJson:400, negativeCount:422, unknownEventInOrder:422, eventGone:404,
  seatTaken:409, tooManyTickets:409, cancelledTwice:409, noLogin:401, notOrganizer:403
};
export function versioned(path,version=1) { return '/api/v'+version+path.replace(/^\/api(?=\/|$)/,''); }
export function applyPut(old,body) { return {...body,id:old.id}; }
export function applyPatch(old,body) { return {...old,...body,id:old.id}; }
export function inputCode(validJson,validValues=false) { return !validJson ? 400 : validValues ? null : 422; }
export function wrongMethod(res,methods) {
  if (!methods) return {status:405,headers:{Allow:res.join(', ')}};
  return res.status(405).set('Allow',methods.join(', ')).json({err:'Meetod ei sobi',code:'method',fields:{}});
}
