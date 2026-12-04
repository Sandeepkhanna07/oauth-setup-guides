import { z } from "zod";

// Evidence labels. "estimated" is allowed for effort only, never for approval waits.
export const Label = z.enum(["tested", "documented", "estimated", "unverified"]);
export type Label = z.infer<typeof Label>;

export const Claim = z.object({
  text: z.string(),
  label: Label,
  source_url: z.string().optional(), // required for tested/documented, checked by audit
  note: z.string().optional(),
});
export type Claim = z.infer<typeof Claim>;

export const Step = z.object({
  text: z.string(),
  who: z.enum(["agent", "you"]), // "agent" = an agent can do it, "you" = developer must
  label: Label,
  source_url: z.string().optional(),
});

export const Path = z.object({
  id: z.string(),
  name: z.string(), // e.g. "Send mail only"
  difficulty: z.enum(["easy", "medium", "hard", "unclear"]),
  difficulty_reason: z.string(),
  setup_effort: Claim, // effort may be "estimated"
  approval_wait: Claim, // never "estimated"; "not published" => unverified
  requirements: z.array(Claim),
});

export const AgentAsset = z.object({
  title: z.string(), // e.g. "Scope justification"
  kind: z.enum(["config", "justification", "support_email", "checklist", "policy_text"]),
  content: z.string(),
});

export const Guide = z.object({
  slug: z.string(),
  app_name: z.string(),
  provider_domain: z.string().optional(),
  status: z.enum(["guide", "not_found", "no_oauth", "ambiguous"]),
  status_note: z.string().optional(),
  candidates: z.array(z.string()).optional(), // for ambiguous
  summary: z.string(),
  managed_oauth: Claim.optional(), // Composio managed OAuth directory check
  paths: z.array(Path),
  before_you_start: z.array(Claim),
  register: z.array(Step),
  first_connection: z.array(Step),
  production: z.array(Claim),
  stuck: z.array(Claim),
  agent_assets: z.array(AgentAsset),
  investigation: z.object({
    pages_visited: z.array(z.object({ url: z.string(), result: z.string() })),
    tested: z.array(z.string()),
    blocked_by_login: z.array(z.string()),
    uncertain: z.array(z.string()),
    corrections: z.array(z.string()),
  }),
  generated_at: z.string(),
  generation_seconds: z.number().optional(),
  model: z.string().optional(),
});
export type Guide = z.infer<typeof Guide>;
