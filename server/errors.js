export class RuntimeError extends Error {
  constructor(code,message,detail) {
    super(message);
    this.code = code;
    this.status = code;
    this.runtimeError = true;
    this.detail = detail;
  }
}
export const isRuntimeError = err => err instanceof Error && err.runtimeError === true;

export class NotFound extends RuntimeError {
  constructor(item) { super(404,'Ei leitud',{item}); }
}
export class InvalidInput extends RuntimeError {
  constructor(field) { super(422,'Vigane sisend',{field}); }
}
export class Conflict extends RuntimeError {
  constructor(free) { super(409,'Kohti ei jätku',{free}); }
}
export function makeErrorResponse({isDev=false}={}) {
  return (err,{id,requestId=id}={}) => {
    const known = isRuntimeError(err);
    const code = known ? err.status : 500;
    const body = {id:requestId, error:known ? err.message : 'Serveri sisemine viga'};
    if (known) body.detail = err.detail;
    if (isDev) body.stack = err.stack;
    return {code,body,logEntry:{id:requestId,code,name:err.constructor.name}};
  };
}
export function installProcessGuards() {
  function stop(error) {
    console.error('Ootamatu viga',error?.name);
    process.exit(1);
  }
  process.once('uncaughtException',stop);
  process.once('unhandledRejection',stop);
}
