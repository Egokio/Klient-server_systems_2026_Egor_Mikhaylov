// Lihtsustatud leping ühe ostu jaoks. Väljad on vaikimisi nõutud.
export const CONTRACT = {
  method:'POST', path:'/orders', status:201, headers:{Location:'/api/v1/orders/1'},
  request:{event:{type:'integer'},qty:{type:'integer'},buyer:{type:'string'},email:{type:'string'}},
  response:{id:{type:'integer',example:1},event:{type:'integer',example:1},
    qty:{type:'integer',example:2},cancelled:{type:'boolean',example:false}}
};
export function checkSchema(schema,data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return ['Ootan objekti'];
  const errors = [];
  for (const [key,rule] of Object.entries(schema)) {
    if (!Object.hasOwn(data,key) || data[key] == null) {
      if (rule.required !== false) errors.push('puudub nõutud väli: '+key);
      continue;
    }
    const value = data[key];
    const valid = rule.type==='integer' ? Number.isInteger(value) : typeof value===rule.type;
    if (!valid) errors.push('vale tüüp: '+key);
  }
  for (const key of Object.keys(data)) {
    if (!Object.hasOwn(schema,key)) errors.push('lepingus puuduv väli: '+key);
  }
  return errors;
}
export function checkResponse(contract,{status,headers={},body}) {
  const errors = checkSchema(contract.response,body);
  if (status!==contract.status) errors.push('vale olekukood');
  for (const name of Object.keys(contract.headers)) {
    const key = Object.keys(headers).find(k=>k.toLowerCase()===name.toLowerCase());
    if (!(headers.get?.(name) || headers[key])) errors.push('puudub päis: '+name);
  }
  return errors;
}
export function createMock(contract) {
  const body = {};
  for (const [name,rule] of Object.entries(contract.response)) body[name]=rule.example;
  return {status:contract.status,headers:{...contract.headers},body};
}
export function changeKind(side,action,required=true) {
  if (action==='add' && (side==='response' || !required)) return 'ohutu';
  return 'murdev';
}
export function compareContracts(a,b) {
  const changes = [];
  for (const side of ['request','response']) {
    const keys = new Set([...Object.keys(a[side]),...Object.keys(b[side])]);
    for (const key of keys) {
      const old = a[side][key], next = b[side][key];
      let action;
      if (!old) action='add';
      else if (!next) action='remove';
      else if (old.type !== next.type) action='type';
      else if ((old.required!==false)!==(next.required!==false)) action='required';
      else continue;
      const kind = changeKind(side,action,next?.required);
      changes.push({side,key,action,kind});
    }
  }
  return changes;
}
