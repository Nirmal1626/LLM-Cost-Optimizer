import {describe,it,expect} from "vitest";
import {calculateLine,calculateReport} from "./cost-engine";
import type {WorkloadLine} from "./schema";
import {workloadsSchema} from "./schema";

const line=(overrides:Partial<WorkloadLine>={}):WorkloadLine=>({provider:"OpenAI",model:"gpt-4.1",requests:10000,inputTokens:1000,outputTokens:300,task:"chat",quality:"good enough",repeatedPrefixShare:0,batchShare:0,...overrides});

describe("cost engine",()=>{
 it("calculates published input and output cost",()=>{const r=calculateLine(line());expect(r.current).toBeCloseTo(44)}); // 10k*(1000/1m*2 +300/1m*8)
 it("uses a tier-2-or-better model for good enough quality",()=>{expect(calculateLine(line()).recommended.tier).toBeLessThanOrEqual(2)});
 it("keeps frontier requirements on tier-1 models",()=>{expect(calculateLine(line({quality:"frontier"})).recommended.tier).toBe(1)});
 it("does not claim cache savings with no repeated prefix",()=>{expect(calculateLine(line({repeatedPrefixShare:0})).levers.caching).toBe(0)});
 it("adds batch savings only for eligible share",()=>{const r=calculateLine(line({batchShare:0.5}));expect(r.levers.batch).toBeGreaterThan(0)});
 it("adds routing savings for easy chat traffic",()=>{const r=calculateLine(line({task:"chat"}));expect(r.levers.routing).toBeGreaterThan(0)});
 it("does not double-count cache savings when downgrade changes the model",()=>{const r=calculateLine(line({repeatedPrefixShare:0.5,batchShare:0.5}));const cacheBase=r.current-r.levers.downgrade-r.levers.caching;expect(cacheBase).toBeGreaterThanOrEqual(0)});
 it("sums annual savings to twelve times monthly",()=>{const r=calculateReport([line()]);expect(r.annualSavings).toBeCloseTo(r.monthlySavings*12)});
});
describe("LLM output validation",()=>{
 it("accepts a valid extracted workload",()=>{expect(workloadsSchema.safeParse({lines:[line({inferred:["requests"]})]}).success).toBe(true)});
 it("rejects invalid task and negative volume",()=>{expect(workloadsSchema.safeParse({lines:[line({requests:-2,task:"unknown" as never})]}).success).toBe(false)});
 it("rejects too many lines",()=>{expect(workloadsSchema.safeParse({lines:Array(13).fill(line())}).success).toBe(false)});
});
