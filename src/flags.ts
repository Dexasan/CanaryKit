import {createHash,randomUUID} from "node:crypto";

export type Context={key:string;country?:string;plan?:string;email?:string;attributes?:Record<string,string|number|boolean>};
export type Condition={attribute:string;operator:"equals"|"oneOf"|"contains";value:string|string[]};
export type Rule={id:string;conditions:Condition[];variation:string;percentage?:number};
export type Flag={key:string;description:string;enabled:boolean;defaultVariation:string;variations:Record<string,unknown>;rules:Rule[];version:number};
export type Evaluation={flagKey:string;variation:string;value:unknown;reason:string;ruleId?:string;bucket:number;requestId:string};

export function bucket(flagKey:string,contextKey:string):number{
 const bytes=createHash("sha256").update(`${flagKey}:${contextKey}`).digest();
 return bytes.readUInt32BE(0)%10_000/100;
}
const attribute=(context:Context,name:string):unknown=>name==="key"?context.key:(context as Record<string,unknown>)[name]??context.attributes?.[name];
export function matches(condition:Condition,context:Context):boolean{
 const actual=attribute(context,condition.attribute);
 if(actual===undefined||actual===null)return false;
 if(condition.operator==="equals")return String(actual)===String(condition.value);
 if(condition.operator==="oneOf")return Array.isArray(condition.value)&&condition.value.map(String).includes(String(actual));
 return typeof actual==="string"&&typeof condition.value==="string"&&actual.includes(condition.value);
}
const validPercentage=(value:number)=>Number.isFinite(value)&&value>=0&&value<=100;
export function evaluate(flag:Flag,context:Context):Evaluation{
 const assignedBucket=bucket(flag.key,context.key),requestId=randomUUID();
 if(!flag.enabled)return{flagKey:flag.key,variation:flag.defaultVariation,value:flag.variations[flag.defaultVariation],reason:"FLAG_DISABLED",bucket:assignedBucket,requestId};
 for(const rule of flag.rules){
  if(rule.conditions.every(condition=>matches(condition,context))){
   if(rule.percentage===undefined||validPercentage(rule.percentage)&&assignedBucket<rule.percentage)return{flagKey:flag.key,variation:rule.variation,value:flag.variations[rule.variation],reason:rule.percentage===undefined?"TARGET_MATCH":"ROLLOUT_MATCH",ruleId:rule.id,bucket:assignedBucket,requestId};
  }
 }
 return{flagKey:flag.key,variation:flag.defaultVariation,value:flag.variations[flag.defaultVariation],reason:"FALLTHROUGH",bucket:assignedBucket,requestId};
}

export const flags:Flag[]=[
 {key:"new-checkout",description:"Progressive checkout redesign",enabled:true,defaultVariation:"control",variations:{control:false,treatment:true},version:7,rules:[
  {id:"enterprise-preview",conditions:[{attribute:"plan",operator:"equals",value:"enterprise"}],variation:"treatment"},
  {id:"de-rollout",conditions:[{attribute:"country",operator:"equals",value:"DE"}],variation:"treatment",percentage:35}
 ]},
 {key:"search-ranking-v2",description:"Candidate ranking model",enabled:true,defaultVariation:"v1",variations:{v1:"baseline",v2:"hybrid-v2"},version:3,rules:[
  {id:"internal",conditions:[{attribute:"email",operator:"contains",value:"@canarykit.dev"}],variation:"v2"},
  {id:"pro-canary",conditions:[{attribute:"plan",operator:"oneOf",value:["pro","enterprise"]}],variation:"v2",percentage:10}
 ]},
 {key:"billing-rewrite",description:"Ledger-backed billing engine",enabled:false,defaultVariation:"legacy",variations:{legacy:"v1",ledger:"v2"},version:1,rules:[]}
];
