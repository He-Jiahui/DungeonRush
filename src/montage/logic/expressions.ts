import type { Action, Expr, Value, ValueType, VariableDecl } from '../model';
import { actionInputs, actions, functions } from './library';
import type { Logic } from './interpreter';

type Read=(instance:Logic)=>Value;
type Step=(instance:Logic)=>void;
const predicates=new WeakMap<Expr[],Read[]>();
const operations=new WeakMap<Action[],Step[]>();

function expression(v:Expr,type:ValueType,types:ReadonlyMap<string,ValueType>,depth=0):Read{
  if(typeof v==='object'&&'var'in v){
    const name=v.var;
    if(types.get(name)!==type)throw Error('变量类型不符: '+name);
    return c=>c.read(name);
  }
  if(typeof v==='object'&&'fn'in v){
    const f=functions.get(v.fn);
    if(depth>=8||f?.result!==type||f.inputs.length!==v.args.length)throw Error('函数参数或类型不符: '+v.fn);
    const args=v.args.map((a,i)=>expression(a,f.inputs[i],types,depth+1));
    return c=>c.checked(f.run(c,args.map(read=>read(c))));
  }
  return c=>c.checked(v);
}

export function expressionCompiler(vars:VariableDecl[]=[]){
  const types=new Map(vars.map(v=>[v.name,v.type]));
  function when(list?:Expr[]){
    if(!list)return;
    predicates.set(list,list.filter(v=>!(typeof v==='object'&&'disabled'in v&&v.disabled)).map(v=>expression(v,'boolean',types)));
  }
  function steps(list?:Action[]){
    if(!list)return;
    operations.set(list,list.filter(a=>!a.disabled).map(a=>{
      const op=actions.get(a.action),inputs=actionInputs(a,types);
      if(!op||inputs.length!==(a.args?.length??0))throw Error('动作参数无效: '+a.action);
      const args=(a.args??[]).map((v,i)=>expression(v,inputs[i],types));
      steps(a.then);steps(a.else);
      return c=>{
        const values=args.map(read=>read(c));
        if(!c.aborted)op.run(c,values,a);
      };
    }));
  }
  return {when,steps};
}
export const conditionsOf=(list:Expr[])=>predicates.get(list);
export const stepsOf=(list:Action[])=>operations.get(list);
