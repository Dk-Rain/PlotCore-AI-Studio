/**
 * Single source of truth for plan / pricing data.
 * Import this anywhere pricing is shown so all pages stay in sync.
 */

export interface Plan {
  name: string;
  /** Monthly price label, e.g. "Free" or "$4" */
  mo: string;
  /** Yearly price label (total billed), e.g. "Free" or "$30" */
  yr: string;
  /** Crossed-out "was" price shown in monthly view */
  moSlash: string;
  /** Crossed-out "was" price shown in yearly view */
  yrSlash: string;
  moNote: string;
  yrNote: string;
  /** Suffix appended after the price, e.g. "/mo" */
  period: string;
  features: string[];
  cta: string;
  highlight: boolean;
}

export const PLANS: Plan[] = [
  {
    name: "Starter",
    mo: "Free", yr: "Free", moSlash: "", yrSlash: "",
    moNote: "", yrNote: "",
    period: "",
    features: ["3 active projects", "10 scenes/project", "Basic voices", "720p export", "Community support"],
    cta: "Get Started Free", highlight: false,
  },
  {
    name: "Creator",
    mo: "$4",  yr: "$30",  moSlash: "",    yrSlash: "$48",
    moNote: "", yrNote: "$30 billed yearly",
    period: "/mo",
    features: ["Unlimited projects", "Unlimited scenes", "50+ premium voices", "4K export", "AI Director", "Priority rendering", "Email support"],
    cta: "Start 14-day Trial", highlight: true,
  },
  {
    name: "Studio",
    mo: "$35", yr: "$120", moSlash: "",    yrSlash: "$420",
    moNote: "", yrNote: "$120 billed yearly",
    period: "/mo",
    features: ["Everything in Creator", "Team workspace (5 seats)", "Custom voice training", "API access", "White-label export", "Dedicated support"],
    cta: "Contact Sales", highlight: false,
  },
];

/** Returns the plan with `highlight: true` (used as the upgrade CTA target) */
export const FEATURED_PLAN = PLANS.find((p) => p.highlight)!;
