import {command} from './contentBrowser';
export {command};
export function labeled(host:HTMLElement,title:string,control:HTMLElement){
  const row=document.createElement('label');control.ariaLabel=title;row.append(title,control);host.append(row);
}
export function selectControl(host:HTMLElement,title:string,options:readonly (readonly [string,string])[],value:string,change:(v:string)=>void){
  const input=document.createElement('select');for(const [key,name] of options)input.add(new Option(name,key));input.value=value;
  input.onchange=()=>change(input.value);labeled(host,title,input);return input;
}
export function checkControl(host:HTMLElement,title:string,value:boolean,change:(v:boolean)=>void){
  const input=document.createElement('input');input.type='checkbox';input.checked=value;input.onchange=()=>change(input.checked);labeled(host,title,input);
}
export function numberControl(host:HTMLElement,title:string,value:number,change:(v:number)=>void,min=-Infinity,max=Infinity,step='any'){
  const input=document.createElement('input');input.type='number';input.step=step;input.value=String(value);if(Number.isFinite(min))input.min=String(min);if(Number.isFinite(max))input.max=String(max);
  input.onchange=()=>{if(input.checkValidity()&&Number.isFinite(input.valueAsNumber))change(input.valueAsNumber);};labeled(host,title,input);
}
export function textControl(host:HTMLElement,title:string,value:string,change:(v:string)=>void,type='text'){
  const input=document.createElement('input');input.type=type;input.value=value;input.onchange=()=>{if(input.value.trim())change(input.value.trim());};labeled(host,title,input);
}
export function section(host:HTMLElement,title:string){const box=document.createElement('fieldset'),head=document.createElement('legend');head.textContent=title;box.append(head);host.append(box);return box;}
