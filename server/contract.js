// Lihtsustatud API leping: iga tee määrab vastuse skeemi ja päised.
function schema(fields,required=Object.keys(fields)) { return {fields,required}; }
export const CONTRACT = {
  paths:{
    '/events':{get:{responses:{200:{schema:'List'}}}},
    '/events/{id}':{get:{responses:{200:{schema:'Event'},404:{schema:'Error'}}}},
    '/orders':{post:{requestBody:{schema:'NewOrder'},responses:{
      201:{schema:'Order',headers:['Location']},409:{schema:'Error'},422:{schema:'Error'}
    }}}
  },
  schemas:{
    Event:schema({id:'integer',name:'string',venue:'string',start:'string',seats:'integer',sold:'integer',price:'number'}),
    List:schema({total:'integer',page:'integer',per:'integer',pages:'integer',rows:'array'}),
    NewOrder:schema({event:'integer',qty:'integer',buyer:'string',email:'string',note:'string'},['event','qty','buyer','email']),
    Order:schema({id:'integer',event:'integer',qty:'integer',createdAt:'string'}),
    Error:schema({err:'string',code:'string',fields:'object',detail:'object'},['err','code'])
  }
};
function typeOf(value) {
  if (value===null) return 'null';
  if (Array.isArray(value)) return 'array';
  return Number.isInteger(value) ? 'integer' : typeof value;
}
export function checkSchema(contract,name,data) {
  const shape=contract.schemas[name];
  if (!shape) return ['tundmatu skeem: '+name];
  if (typeOf(data)!=='object') return ['Ootan objekti'];
  const errors=[];
  for (const [field,expected] of Object.entries(shape.fields)) {
    const required=shape.required.includes(field);
    if (!Object.hasOwn(data,field)) {
      if (required) errors.push('puudub nõutud väli: '+field);
      continue;
    }
    const actual=typeOf(data[field]);
    if ((!required && actual==='null') || actual===expected || (expected==='number' && actual==='integer')) continue;
    errors.push(field+': ootasin '+expected+', sain '+actual);
  }
  for (const field of Object.keys(data)) {
    if (!Object.hasOwn(shape.fields,field)) errors.push('lepingus puuduv väli: '+field);
  }
  return errors;
}
export function checkResponse(contract,path,method,status,body,headers={}) {
  const endpoint=contract.paths[path]?.[method.toLowerCase()];
  if (!endpoint) return ['lepingus ei ole: '+method+' '+path];
  const response=endpoint.responses[status];
  if (!response) return ['lepingus ei ole vastust '+status+' teele '+method+' '+path];
  const errors=checkSchema(contract,response.schema,body);
  for (const name of response.headers || []) {
    const key=Object.keys(headers).find(k=>k.toLowerCase()===name.toLowerCase());
    if (!(headers.get?.(name) || headers[key])) errors.push('puudub nõutud päis: '+name);
  }
  return errors;
}
export function createMock(contract,samples={}) {
  return (method,path)=>{
    const responses=contract.paths[path]?.[method.toLowerCase()]?.responses;
    if (!responses) return {code:404,headers:{},body:{err:'Ei leitud',code:'NOT_FOUND'}};
    const code=Number(Object.keys(responses)[0]);
    const response=responses[code];
    const body=structuredClone(samples[response.schema] ?? {});
    const headers={};
    if (response.headers?.includes('Location') && body.id!==undefined) headers.Location=path+'/'+body.id;
    return {code,headers,body};
  };
}
export function changeKind(side,action,required=true) {
  return action==='add' && (side==='response' || (side==='request' && !required)) ? 'safe' : 'BREAKING';
}
export function compareContracts(a,b) {
  const requests=new Set(Object.values(a.paths).flatMap(path=>
    Object.values(path).map(endpoint=>endpoint.requestBody?.schema).filter(Boolean)));
  const changes=[];
  for (const name of new Set([...Object.keys(a.schemas),...Object.keys(b.schemas)])) {
    const empty={fields:{},required:[]};
    const old=a.schemas[name] ?? empty, next=b.schemas[name] ?? empty;
    const side=requests.has(name) ? 'request' : 'response';
    for (const field of new Set([...Object.keys(old.fields),...Object.keys(next.fields)])) {
      let action;
      if (!old.fields[field]) action='add';
      else if (!next.fields[field]) action='remove';
      else if (old.fields[field]!==next.fields[field]) action='type';
      else if (old.required.includes(field)!==next.required.includes(field)) action='required';
      else continue;
      const kind=changeKind(side,action,next.required.includes(field));
      changes.push({schema:name,field,action,kind});
    }
  }
  return changes;
}
