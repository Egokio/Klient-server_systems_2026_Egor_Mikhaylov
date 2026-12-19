import {z} from 'zod';
import {createPlan,FILTERABLE} from './query.js';
import {ServiceError,KIND_TO_CODE} from './layers.js';
const CODE_BY_KIND = {not_found:'NOT_FOUND',conflict:'CONFLICT',invalid:'INVALID_INPUT',
  unauthenticated:'UNAUTHENTICATED',forbidden:'FORBIDDEN'};
export const ERROR_CODES = {...KIND_TO_CODE,bad_json:400,method:405,too_large:413,internal:500,
  NOT_FOUND:404,CONFLICT:409,INVALID_INPUT:422,UNAUTHENTICATED:401,FORBIDDEN:403};
export function errorShape(code,err,{fields,detail}={}) {
  return {err,code,...(fields && Object.keys(fields).length ? {fields}:{}),...(detail ? {detail}:{})};
}
export function serviceErrorHandler() {
  return (error,req,res,next)=>{
    const code=CODE_BY_KIND[error.kind];
    if (!(error instanceof ServiceError) || !code) return next(error);
    const info=Object.keys(error.detail).length ? {detail:error.detail} : {};
    return res.status(ERROR_CODES[code]).json(errorShape(code,error.message,info));
  };
}
export function cleanText(x) {
  return x.replace(/\r\n/g,'\n').replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g,'').trim();
}
const text = z.string().transform(cleanText).pipe(z.string().trim().min(2).max(100));
export const OrderSchema = z.object({
  event:z.number().int().positive(), qty:z.number().int().min(1).max(10),
  buyer:text, email:z.string().trim().email()
}).strict();
export const EventPut = z.object({name:text,venue:text,price:z.number().nonnegative(),
  note:z.string().max(500).transform(cleanText).optional()}).strict();
export const EventChange = EventPut.partial().refine(x=>Object.keys(x).length>0,'Vähemalt üks väli');
const fields = {search:z.string().optional(),q:z.string().optional(),sort:z.string().optional(),page:z.string().optional(),per:z.string().optional()};
for (const key of FILTERABLE) fields[key] = z.string().optional();
export const ListQuery = z.object(fields).strip().transform((value,ctx)=>{
  try {
    const plan=createPlan(value);
    return {...plan,...plan.filters};
  }
  catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    for (const [key,message] of Object.entries(error.fields)) ctx.addIssue({code:'custom',path:[key],message});
    return z.NEVER;
  }
});
export function zodFields(error) {
  const result = Object.create(null);
  for (const issue of error.issues) {
    if (issue.code==='unrecognized_keys') {
      for (const key of issue.keys) result[key]='Tundmatu väli';
    } else {
      const key = issue.path[0] || 'body';
      result[key] = key==='sort' ? issue.message : 'Kontrolli väärtust';
    }
  }
  return result;
}
export function validate(schema,source='body') {
  return (req,res,next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) return res.status(422).json(errorShape('INVALID_INPUT','Vigane sisend',
      {fields:zodFields(parsed.error)}));
    if (source==='query') req.plan = parsed.data;
    else req.body = parsed.data;
    next();
  };
}
