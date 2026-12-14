export type Model = {
  id: string;
  name: string;
  provider: "OpenAI"|"Anthropic"|"Google"|"Mistral"|"DeepSeek"|"Groq";
  tier: 1|2|3;
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion?: number;
  batchMultiplier: number;
};

export const MODELS: Model[] = [
  {id:"gpt-4.1",name:"GPT-4.1",provider:"OpenAI",tier:1,inputPerMillion:2,outputPerMillion:8,cacheReadPerMillion:0.5,batchMultiplier:0.5},
  {id:"gpt-4.1-mini",name:"GPT-4.1 mini",provider:"OpenAI",tier:2,inputPerMillion:0.4,outputPerMillion:1.6,cacheReadPerMillion:0.1,batchMultiplier:0.5},
  {id:"gpt-4.1-nano",name:"GPT-4.1 nano",provider:"OpenAI",tier:3,inputPerMillion:0.1,outputPerMillion:0.4,cacheReadPerMillion:0.025,batchMultiplier:0.5},
  {id:"claude-opus-4.1",name:"Claude Opus 4.1",provider:"Anthropic",tier:1,inputPerMillion:15,outputPerMillion:75,cacheReadPerMillion:1.5,batchMultiplier:0.5},
  {id:"claude-sonnet-4",name:"Claude Sonnet 4",provider:"Anthropic",tier:2,inputPerMillion:3,outputPerMillion:15,cacheReadPerMillion:0.3,batchMultiplier:0.5},
  {id:"claude-haiku-3.5",name:"Claude Haiku 3.5",provider:"Anthropic",tier:3,inputPerMillion:0.8,outputPerMillion:4,cacheReadPerMillion:0.08,batchMultiplier:0.5},
  {id:"gemini-2.5-pro",name:"Gemini 2.5 Pro",provider:"Google",tier:1,inputPerMillion:1.25,outputPerMillion:10,cacheReadPerMillion:0.125,batchMultiplier:0.5},
  {id:"gemini-2.5-flash",name:"Gemini 2.5 Flash",provider:"Google",tier:2,inputPerMillion:0.3,outputPerMillion:2.5,cacheReadPerMillion:0.03,batchMultiplier:0.5},
  {id:"gemini-2.5-flash-lite",name:"Gemini 2.5 Flash Lite",provider:"Google",tier:3,inputPerMillion:0.1,outputPerMillion:0.4,cacheReadPerMillion:0.01,batchMultiplier:0.5},
  {id:"mistral-large",name:"Mistral Large 2",provider:"Mistral",tier:1,inputPerMillion:2,outputPerMillion:6,cacheReadPerMillion:undefined,batchMultiplier:0.5},
  {id:"mistral-medium",name:"Mistral Medium",provider:"Mistral",tier:2,inputPerMillion:0.4,outputPerMillion:2,cacheReadPerMillion:undefined,batchMultiplier:0.5},
  {id:"mistral-small",name:"Mistral Small",provider:"Mistral",tier:3,inputPerMillion:0.1,outputPerMillion:0.3,cacheReadPerMillion:undefined,batchMultiplier:0.5},
  {id:"deepseek-chat",name:"DeepSeek-V3 Chat",provider:"DeepSeek",tier:2,inputPerMillion:0.27,outputPerMillion:1.1,cacheReadPerMillion:0.07,batchMultiplier:0.5},
  {id:"deepseek-reasoner",name:"DeepSeek-R1",provider:"DeepSeek",tier:1,inputPerMillion:0.55,outputPerMillion:2.19,cacheReadPerMillion:0.14,batchMultiplier:0.5},
  {id:"llama-70b-groq",name:"Llama 3.3 70B (Groq)",provider:"Groq",tier:2,inputPerMillion:0.59,outputPerMillion:0.79,cacheReadPerMillion:undefined,batchMultiplier:1},
  {id:"llama-8b-groq",name:"Llama 3.1 8B (Groq)",provider:"Groq",tier:3,inputPerMillion:0.05,outputPerMillion:0.08,cacheReadPerMillion:undefined,batchMultiplier:1},
];

export function getModel(id:string) { return MODELS.find(m=>m.id===id); }
