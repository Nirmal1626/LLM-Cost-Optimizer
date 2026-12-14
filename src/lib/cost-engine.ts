import { MODELS, getModel, type Model } from "./catalog";
import type { WorkloadLine } from "./schema";

export type LineResult = {
  line: WorkloadLine;
  current: number;
  recommended: Model;
  recommendationReason: string;
  options: Model[];
  savings: number;
  annualSavings: number;
  levers: {downgrade:number;caching:number;batch:number;routing:number;committed:number};
};

export function costPerRequest(model:Model, input:number, output:number) {
  return (input/1_000_000)*model.inputPerMillion+(output/1_000_000)*model.outputPerMillion;
}

function tierAllowed(line:WorkloadLine) {
  if (line.quality==="frontier") return 1;
  if (line.quality==="good enough") return 2;
  return 3;
}

export function calculateLine(line:WorkloadLine): LineResult {
  const current=getModel(line.model) ?? (MODELS.find(m=>m.id===line.model)||MODELS[0]);
  const baseline=costPerRequest(current,line.inputTokens,line.outputTokens)*line.requests;
  const allowed=tierAllowed(line);
  const options=MODELS
    .filter(m=>m.tier<=allowed)
    .sort((a,b)=>costPerRequest(a,line.inputTokens,line.outputTokens)-costPerRequest(b,line.inputTokens,line.outputTokens))
    .slice(0,3);
  const recommended=options[0]??current;
  const recommendedBase=costPerRequest(recommended,line.inputTokens,line.outputTokens)*line.requests;
  const downgrade=Math.max(0,baseline-recommendedBase);
  const remainingAfterDowngrade=recommendedBase;

  const cacheRead=recommended.cacheReadPerMillion;
  const cachedInput=line.inputTokens*line.repeatedPrefixShare;
  const cacheSavings=cachedInput&&cacheRead
    ? line.requests*(cachedInput/1_000_000)*(recommended.inputPerMillion-cacheRead)
    : 0;
  const caching=Math.max(0,cacheSavings);
  const afterCaching=remainingAfterDowngrade-caching;

  const batchEligible=afterCaching*line.batchShare;
  const batch= Math.max(0,batchEligible*(1-recommended.batchMultiplier));
  const afterBatch=afterCaching-batch;

  // Routing assumes 20% of easy chat/classification/extraction traffic shifts to the smallest model.
  const routingEligible=["chat","classification/extraction"].includes(line.task)?0.2:0;
  const smallest=MODELS.filter(m=>m.tier===3).sort((a,b)=>costPerRequest(a,line.inputTokens,line.outputTokens)-costPerRequest(b,line.inputTokens,line.outputTokens))[0];
  const routeCost=costPerRequest(smallest,line.inputTokens,line.outputTokens)*line.requests*routingEligible;
  const routing=Math.max(0,(costPerRequest(recommended,line.inputTokens,line.outputTokens)*line.requests*routingEligible)-routeCost);
  const afterRouting=afterBatch-routing;
  const committed=afterRouting*0.2;
  const savings=Math.max(0,baseline-(afterRouting-committed));
  const reason=recommended.id===current.id
    ? "Your current model is already a strong cost and quality fit."
    : `${recommended.name} meets the selected quality tier at a lower deterministic per-token cost.`;
  return {line,current:baseline,recommended,options,recommendationReason:reason,savings,annualSavings:savings*12,
    levers:{downgrade,caching,batch,routing,committed},};
}

export function calculateReport(lines:WorkloadLine[]) {
  const perLine=lines.map(calculateLine);
  const current=perLine.reduce((sum,x)=>sum+x.current,0);
  const savings=perLine.reduce((sum,x)=>sum+x.savings,0);
  return {perLine,current,optimised:Math.max(0,current-savings),monthlySavings:savings,annualSavings:savings*12,
    levers:perLine.reduce((sum,x)=>({downgrade:sum.downgrade+x.levers.downgrade,caching:sum.caching+x.levers.caching,batch:sum.batch+x.levers.batch,routing:sum.routing+x.levers.routing,committed:sum.committed+x.levers.committed}),{downgrade:0,caching:0,batch:0,routing:0,committed:0})};
}
