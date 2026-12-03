import type {
  AiChatMessage,
  BuyerPreferences,
  Property,
  UserRole,
} from "@/types";
import { APP_NAME } from "@/lib/config";
import { formatINR } from "@/lib/utils";
import { rankPropertiesForBuyer } from "@/lib/matching";

export interface ChatAssistantContext {
  role: UserRole;
  userName: string;
  properties: Property[];
  buyerPreferences: BuyerPreferences;
  sellerListingsCount: number;
}

export interface ChatAssistantResponse {
  content: string;
  quickReplies: string[];
  suggestedPropertyIds?: string[];
}

export interface ChatAssistantProvider {
  sendMessage: (
    prompt: string,
    context: ChatAssistantContext
  ) => Promise<ChatAssistantResponse>;
}

/**
 * Rule-based mocked AI assistant isolated behind ChatAssistantProvider.
 * Replace this implementation with an LLM API client when ready.
 */
export const mockChatAssistant: ChatAssistantProvider = {
  async sendMessage(prompt, context) {
    // Realistic thinking latency before streaming text
    await new Promise((resolve) => setTimeout(resolve, 480));
    const q = prompt.toLowerCase();

    if (context.role === "seller") {
      if (q.includes("price") || q.includes("pricing") || q.includes("valuation")) {
        return {
          content:
            `Based on active buyer demand on ${APP_NAME}, 3 BHK homes in Indiranagar and Rajpur Road priced within 5% of recent locality medians receive 2.4x more site visit requests. Adding a 'Negotiable' tag and keeping price/sq.ft transparent lifts match conversion by 18%.`,
          quickReplies: [
            "How do I improve my listing score?",
            "Explain my buyer match analytics",
            "Tips for faster site visits",
          ],
        };
      }
      if (q.includes("analytic") || q.includes("view") || q.includes("match")) {
        return {
          content: `You currently have ${context.sellerListingsCount} listings in your portfolio. High-intent buyers with pre-approved budgets are weighted 30% on budget fit and 25% on locality. Check the "Matched Buyers" drawer on any live listing to message 85%+ matches directly!`,
          quickReplies: [
            "Pricing guidance for my city",
            "How to boost listing quality",
            "What makes a verified badge?",
          ],
        };
      }
      if (q.includes("score") || q.includes("photo") || q.includes("quality") || q.includes("boost")) {
        return {
          content:
            `To hit a 90+ Listing Quality Score on ${APP_NAME}:\n1. Upload at least 4 bright, horizontal photos (living room, kitchen, balcony, exterior).\n2. Select 5+ verified amenities (EV Charging and 24x7 Security are top buyer filters).\n3. Add 3 concise locality highlights such as metro distance or school proximity.`,
          quickReplies: [
            "Pricing guidance for my city",
            "Explain my buyer match analytics",
          ],
        };
      }
      return {
        content: `Hi ${context.userName.split(" ")[0]}! I'm your ${APP_NAME} Seller Copilot. I can help you optimize pricing, boost your listing quality score, or interpret buyer match analytics. What would you like to focus on?`,
        quickReplies: [
          "How do I improve my listing score?",
          "Pricing guidance for my city",
          "Explain my buyer match analytics",
        ],
      };
    }

    // Buyer assistant logic
    const topMatches = rankPropertiesForBuyer(context.properties, context.buyerPreferences).slice(0, 2);

    if (q.includes("emi") || q.includes("loan") || q.includes("afford")) {
      const targetPrice = topMatches[0]?.property.priceInr ?? context.buyerPreferences.budgetMax;
      const loanAmount = Math.round(targetPrice * 0.8);
      const approxEmi = Math.round((loanAmount / 100000) * 868); // ~8.5% for 20 yrs
      return {
        content: `For a ${formatINR(targetPrice)} home with 20% down payment (${formatINR(targetPrice * 0.2)}), an 80% home loan of ${formatINR(loanAmount)} at ~8.5% p.a. over 20 years works out to roughly ₹${approxEmi.toLocaleString("en-IN")}/month. You can fine-tune down payment and tenure on any Property Details page!`,
        quickReplies: [
          "Show my top matches",
          "Explain why my #1 match scored high",
          "Find ready-to-move homes",
        ],
      };
    }

    if (q.includes("why") || q.includes("explain") || q.includes("score")) {
      const best = topMatches[0];
      if (best) {
        return {
          content: `Your #1 match "${best.property.title}" scored ${best.match.score}% (${best.match.label}) because: ${best.match.reasons.join(" • ")}. Our engine weights Budget (30%), Location (25%), Property Type (15%), Amenities (12%), BHK (10%), and Possession (8%).`,
          quickReplies: [
            "Show my top matches",
            "Calculate EMI for top match",
            "How to refine preferences?",
          ],
          suggestedPropertyIds: [best.property.id],
        };
      }
    }

    if (q.includes("suggest") || q.includes("match") || q.includes("show") || q.includes("ready") || q.includes("find")) {
      const ids = topMatches.map((m) => m.property.id);
      const summary = topMatches
        .map(
          (m) =>
            `• ${m.property.title} (${m.property.locality}, ${m.property.city}) — ${formatINR(m.property.priceInr)} · ${m.match.score}% match`
        )
        .join("\n");
      return {
        content:
          summary.length > 0
            ? `Here are your strongest matches right now:\n${summary}\nTap either card below to inspect photos, EMI breakdown, or message the seller.`
            : "Try widening your budget or adding another city in Profile → Preferences to unlock more matches!",
        quickReplies: [
          "Explain why my #1 match scored high",
          "Calculate EMI for top match",
        ],
        suggestedPropertyIds: ids,
      };
    }

    if (q.includes("refine") || q.includes("filter") || q.includes("preference")) {
      return {
        content:
          "You can adjust your budget band, preferred localities, BHK, or must-have amenities anytime from the Profile tab. Your Matches feed recalculates scores instantaneously!",
        quickReplies: [
          "Show my top matches",
          "Explain why my #1 match scored high",
        ],
      };
    }

    return {
      content: `Hi ${context.userName.split(" ")[0]}! I'm your ${APP_NAME} Matchmaking Assistant. Ask me to explain your match scores, suggest top homes within ${formatINR(context.buyerPreferences.budgetMax)}, or estimate your monthly EMI.`,
      quickReplies: [
        "Show my top matches",
        "Explain why my #1 match scored high",
        "Calculate EMI for top match",
      ],
    };
  },
};

export function createInitialAiGreeting(
  role: UserRole,
  userName: string
): AiChatMessage {
  const firstName = userName.split(" ")[0] || "there";
  if (role === "seller") {
    return {
      id: "ai-welcome",
      role: "assistant",
      content: `Welcome back, ${firstName}! I can help you benchmark pricing, boost your listing quality score, or prioritize high-match buyers.`,
      timestamp: new Date().toISOString(),
      quickReplies: [
        "How do I improve my listing score?",
        "Pricing guidance for my city",
        "Explain my buyer match analytics",
      ],
    };
  }
  return {
    id: "ai-welcome",
    role: "assistant",
    content: `Hi ${firstName}! I'm ${APP_NAME} AI. Want me to explain your top property matches, suggest homes in your budget, or run an EMI check?`,
    timestamp: new Date().toISOString(),
    quickReplies: [
      "Show my top matches",
      "Explain why my #1 match scored high",
      "Calculate EMI for top match",
    ],
  };
}

