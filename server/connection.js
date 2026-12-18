export function baseUrl(env={}) {
  return (env.API_URL?.trim() || 'http://localhost:'+(env.PORT || 3000)+'/api/v1').replace(/\/$/,'');
}
export function corsOptions(env={}) {
  const origins = (env.CORS_ORIGINS || '').split(',').map(s=>s.trim()).filter(s=>{
    if (s.includes('*')) return false;
    try { return /^https?:\/\//.test(s) && new URL(s).origin===s; }
    catch { return false; }
  });
  return {origins,credentials:origins.length>0};
}
export function isAllowed(settings,origin) {
  return origin===undefined || settings.origins.includes(origin);
}
function option(requests,httpCache,why) { return {requests,httpCache,why}; }
export const STYLES = {
  REST:{events:option(1,true,'Nimekiri ühe GET-iga'),seatmap:option(2,true,'Sündmus ja plaan eraldi GET-idega'),
    buyTickets:option(1,false,'Üks isiklik ost')},
  GraphQL:{events:option(1,false,'POST valitud väljadega'),seatmap:option(1,false,'Sündmus ja plaan koos'),
    buyTickets:option(1,false,'Üks muutmine')},
  gRPC:{events:option(1,false,'ListEvents'),seatmap:option(2,false,'GetEvent ja GetSeatmap'),
    buyTickets:option(1,false,'BuyTickets')}
};
export function suggestStyle({internal=false,complex=false,cache=false}) {
  if (cache) return 'REST';
  if (internal) return 'gRPC';
  if (complex) return 'GraphQL';
  return 'REST';
}
