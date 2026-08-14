/* ————————————————————————————————————————————————————————————————
   AI SOLUTIONS — service page content.
   Copy is the client-approved brief; structure follows the supplied
   layout guide (hero → trust → why AI → solutions → technologies
   → process → mid CTA → what's included → tools → industries → why us
   → success stories → FAQ → close → intake).

   Target keywords are already woven into the approved copy — AI
   Solutions, AI Solutions Development, AI Development Services, AI
   Solutions Company, Custom AI Solutions, Custom AI Development,
   Generative AI Solutions, AI Chatbot Development, AI Consulting
   Services — so nothing here should be reworded without re-checking
   the keyword plan.

   The brief writes the company as "DigiClicks"; the live site brand is
   DigiClicks, so the rendered copy uses DigiClicks throughout.
   ———————————————————————————————————————————————————————————————— */

/* Teal is new to the service pages: the showcase gives AI the same
   violet it gives Social Media, so this page takes a colour of its own
   and showcase-data is updated to match. Lime keeps the secondary-mark
   role it holds on the other pages. */
export const ACCENT = "#5AD8C9";
export const SECOND = "#CEDB58";

/* §1 — Hero */
export const HERO = {
  eyebrow: "AI solutions",
  headline: "AI Solutions Built Around How Your Business Actually Works",
  sub: "AI should solve real business problems, not become another tool your team has to manage. DigiClicks designs and implements <strong>AI Solutions</strong> through intelligent systems that automate work, connect processes, support better decisions, and help your people accomplish more.",
  primary: { label: "Book a free AI consultation", href: "/contact" },
  secondary: { label: "Explore our work", href: "/case-studies" },
} as const;

/* The brief's own four pillars, used in place of the client ratings and
   automation statistics the layout guide asks for — the client supplied
   no figures, and an invented statistic on a live page is a claim, not
   a placeholder. */
export const TRUST_BADGES = [
  "Business automation",
  "Customer experience",
  "Internal operations",
  "Data & insights",
] as const;

/* The illustrative workflow shown in the hero. Deliberately generic —
   it is a diagram of how a trigger reaches an outcome through a model
   and its tools, not a screenshot of a real client system. */
export type FlowNode = {
  kind: "trigger" | "model" | "tool" | "human" | "output";
  label: string;
};

export const HERO_FLOW: {
  title: string;
  nodes: FlowNode[];
  note: string;
} = {
  title: "Workflow",
  nodes: [
    { kind: "trigger", label: "New enquiry arrives" },
    { kind: "model", label: "Model reads and classifies it" },
    { kind: "tool", label: "Looks up records in your CRM" },
    { kind: "human", label: "Human review where it matters" },
    { kind: "output", label: "Reply sent, record updated" },
  ],
  note: "Illustrative workflow — not a client system",
};

/* §2 — Trusted by businesses */
export const TRUSTED = {
  label: "Trusted by businesses",
  title: "Helping Businesses Put AI to Work",
  copy: "We work with businesses looking beyond AI experimentation and toward practical applications that can improve the way their teams operate, communicate, analyze information, and serve customers.",
  sectors: [
    "Business automation",
    "Customer experience",
    "Internal operations",
    "Data & insights",
  ],
} as const;

/* §3 — Why AI-powered solutions */
export type IconName =
  | "automate"
  | "efficiency"
  | "cost"
  | "experience"
  | "decisions"
  | "scale";

export type ValueCard = { icon: IconName; title: string; copy: string };

export const WHY_INTRO =
  "The real opportunity with AI is not simply generating content faster. It is identifying where intelligence and automation can remove friction from everyday business operations and create better ways of working.";

export const WHY_AI: ValueCard[] = [
  {
    icon: "automate",
    title: "Automate repetitive tasks",
    copy: "Reduce time spent on routine administrative work by automating predictable, repeatable processes.",
  },
  {
    icon: "efficiency",
    title: "Improve business efficiency",
    copy: "Give teams faster access to information, smarter workflows, and tools that help them accomplish more with fewer manual steps.",
  },
  {
    icon: "cost",
    title: "Reduce operational costs",
    copy: "Identify processes where automation can reduce unnecessary effort, repetitive labour, and operational inefficiencies.",
  },
  {
    icon: "experience",
    title: "Enhance customer experience",
    copy: "Deliver faster responses, more relevant interactions, and better support across key customer touchpoints.",
  },
  {
    icon: "decisions",
    title: "Make smarter data-driven decisions",
    copy: "Turn scattered business information into accessible insights that help teams make more informed decisions.",
  },
  {
    icon: "scale",
    title: "Scale business operations",
    copy: "Build systems capable of supporting increasing workloads without requiring every process to grow manually alongside the business.",
  },
];

/* §4 — Our AI-powered solutions */
export type ServiceCard = { num: string; title: string; copy: string };

export const SERVICE_CARDS: ServiceCard[] = [
  {
    num: "01",
    title: "AI business automation",
    copy: "Automate recurring business activities across administration, operations, marketing, customer service, and internal processes.",
  },
  {
    num: "02",
    title: "AI chatbot development",
    copy: "Our <strong>AI Chatbot Development</strong> builds intelligent assistants that can answer questions, qualify enquiries, retrieve information, and support customers or employees around the clock.",
  },
  {
    num: "03",
    title: "AI workflow automation",
    copy: "Connect applications, data, triggers, and AI models to reduce repetitive work and keep processes moving automatically.",
  },
  {
    num: "04",
    title: "AI content generation",
    copy: "Create structured systems for producing, adapting, summarizing, and organizing content while maintaining human oversight and brand guidelines.",
  },
  {
    num: "05",
    title: "AI customer support solutions",
    copy: "Use intelligent assistants to handle common questions, retrieve relevant information, route requests, and support customer-service teams.",
  },
  {
    num: "06",
    title: "AI-powered data analytics",
    copy: "Make complex business data easier to query, understand, summarize, and turn into actionable information.",
  },
  {
    num: "07",
    title: "AI process optimization",
    copy: "Analyze existing workflows to identify bottlenecks, unnecessary manual steps, and opportunities where AI can improve efficiency.",
  },
  {
    num: "08",
    title: "AI integration services",
    copy: "Connect AI capabilities with your CRM, website, databases, internal tools, communication platforms, and existing software ecosystem.",
  },
  {
    num: "09",
    title: "Custom AI solutions",
    copy: "When off-the-shelf tools cannot solve the problem, we design <strong>Custom AI Development</strong> around your workflows, information, users, and business requirements.",
  },
  {
    num: "10",
    title: "AI strategy & consulting",
    copy: "Our <strong>AI Consulting Services</strong> help you identify worthwhile use cases, assess feasibility, prioritize opportunities, and develop a realistic roadmap for adoption.",
  },
];

/* §5 — AI technologies we work with */
export type Technology = { abbr: string; title: string; copy: string };

export const TECHNOLOGIES: Technology[] = [
  {
    abbr: "LLM",
    title: "Large language models",
    copy: "LLMs for reasoning, summarization, extraction, classification, content generation, and conversational experiences.",
  },
  {
    abbr: "GEN",
    title: "Generative AI",
    copy: "<strong>Generative AI Solutions</strong> for text, structured content, internal knowledge assistance, creative workflows, and business communication.",
  },
  {
    abbr: "NLP",
    title: "Natural language processing",
    copy: "Systems designed to understand, classify, extract, organize, and work with human language.",
  },
  {
    abbr: "IA",
    title: "Intelligent automation",
    copy: "<strong>AI Development Services</strong> combined with triggers, APIs, workflow tools, and business logic to automate multi-step processes.",
  },
  {
    abbr: "AGT",
    title: "AI agents",
    copy: "Task-oriented AI systems capable of using defined tools, accessing permitted information, and completing controlled multi-step workflows.",
  },
  {
    abbr: "API",
    title: "API & system integrations",
    copy: "Secure connections between AI models and the software, databases, platforms, and applications your organization already uses.",
  },
];

/* §6 — Our AI implementation process */
export type ProcessStep = { num: string; title: string; copy: string };

export const PROCESS: ProcessStep[] = [
  {
    num: "01",
    title: "Business discovery",
    copy: "We understand your workflows, objectives, pain points, users, systems, and current processes.",
  },
  {
    num: "02",
    title: "AI readiness assessment",
    copy: "We evaluate available data, technology, processes, risks, and practical opportunities for AI adoption.",
  },
  {
    num: "03",
    title: "Solution planning",
    copy: "We define the use case, expected functionality, system architecture, integrations, success criteria, and implementation roadmap.",
  },
  {
    num: "04",
    title: "AI model selection",
    copy: "We evaluate suitable models and technologies based on performance, cost, privacy requirements, functionality, and scalability.",
  },
  {
    num: "05",
    title: "Development & integration",
    copy: "Our team builds the solution and connects it with the systems required for the workflow to function.",
  },
  {
    num: "06",
    title: "Testing & quality assurance",
    copy: "We test outputs, workflows, integrations, edge cases, permissions, and reliability before deployment.",
  },
  {
    num: "07",
    title: "Deployment",
    copy: "Once validated, the solution is introduced into the appropriate business environment.",
  },
  {
    num: "08",
    title: "Training & support",
    copy: "Your team receives practical guidance on how to use, manage, and work effectively with the new system.",
  },
  {
    num: "09",
    title: "Performance monitoring",
    copy: "We monitor system behaviour and relevant performance indicators to identify issues and improvement opportunities.",
  },
  {
    num: "10",
    title: "Continuous optimization",
    copy: "AI systems improve through iteration. We refine prompts, workflows, integrations, knowledge sources, and configurations as requirements evolve.",
  },
];

/* Mid-page CTA. Copy is the brief's own closing argument, moved here so
   the page does not make the same point twice at the bottom. */
export const MID_CTA = {
  title: "Where is your team losing time?",
  copy: "Tell us where processes are breaking down, where the manual work piles up, or where you believe AI could create an advantage. We'll tell you honestly whether it is worth automating.",
  primary: { label: "Book a free consultation", href: "/contact" },
  secondary: { label: "Talk to an AI specialist", href: "/contact" },
} as const;

/* §7 — What's included in every AI solution.
   The layout guide names these nine deliverables but the content doc
   supplies no description for any of them, so they are rendered as a
   plain checklist rather than padded out with invented copy. */
export const INCLUDED = [
  "AI strategy consultation",
  "Custom solution design",
  "API integration",
  "Workflow automation",
  "Security & compliance",
  "Performance testing",
  "User training",
  "Ongoing maintenance",
  "Technical support",
] as const;

/* §8 — AI tools & platforms we use.
   Rendered as a logo wall (mark + name), the same treatment the SEO page
   gives its stack. Each tool keeps its description alongside it so the
   copy is on hand if the section ever needs the longer form. The brief's
   content doc describes seven; LangChain, n8n, and Make come from the
   layout guide and carry a plain factual line each. */
export type ToolLogoName =
  | "openai"
  | "gemini"
  | "copilot"
  | "claude"
  | "langchain"
  | "n8n"
  | "make"
  | "zapier"
  | "python"
  | "tensorflow";

export type Tool = { name: string; logo: ToolLogoName; copy: string };

export const TOOLS: Tool[] = [
  {
    name: "OpenAI",
    logo: "openai",
    copy: "LLMs and APIs for intelligent applications, assistants, automation, and language-based workflows.",
  },
  {
    name: "Google Gemini",
    logo: "gemini",
    copy: "Multimodal AI capabilities across text, images, data, and Google-connected environments.",
  },
  {
    name: "Microsoft Copilot",
    logo: "copilot",
    copy: "AI capabilities designed for organizations operating across Microsoft's productivity ecosystem.",
  },
  {
    name: "Claude",
    logo: "claude",
    copy: "Advanced language models suited to reasoning, analysis, document-heavy workflows, and conversational applications.",
  },
  {
    name: "LangChain",
    logo: "langchain",
    copy: "Framework for composing models, tools, retrieval, and memory into structured AI applications.",
  },
  {
    name: "n8n",
    logo: "n8n",
    copy: "Workflow automation platform for connecting systems and orchestrating multi-step processes.",
  },
  {
    name: "Make",
    logo: "make",
    copy: "Visual automation platform for building integrations and scenarios across business applications.",
  },
  {
    name: "Zapier",
    logo: "zapier",
    copy: "Application automation for connecting commonly used business platforms and triggering automated processes.",
  },
  {
    name: "Python",
    logo: "python",
    copy: "Custom development for data processing, integrations, backend logic, AI applications, and specialized workflows.",
  },
  {
    name: "TensorFlow",
    logo: "tensorflow",
    copy: "Machine-learning framework for applicable custom modelling and ML development requirements.",
  },
];

/* §9 — Industries we serve */
export type IndustryIconName =
  | "health"
  | "realestate"
  | "ecommerce"
  | "finance"
  | "manufacturing"
  | "education"
  | "legal"
  | "logistics"
  | "retail"
  | "saas";

export const INDUSTRIES: Array<{ name: string; icon: IndustryIconName }> = [
  { name: "Healthcare", icon: "health" },
  { name: "Real Estate", icon: "realestate" },
  { name: "E-commerce", icon: "ecommerce" },
  { name: "Finance", icon: "finance" },
  { name: "Manufacturing", icon: "manufacturing" },
  { name: "Education", icon: "education" },
  { name: "Legal", icon: "legal" },
  { name: "Logistics", icon: "logistics" },
  { name: "Retail", icon: "retail" },
  { name: "SaaS", icon: "saas" },
];

/* §10 — Why choose DigiClicks */
export type Reason = { title: string; copy: string };

export const WHY_US: Reason[] = [
  {
    title: "Business-first thinking",
    copy: "We start by identifying the problem worth solving before deciding whether AI is even the right solution.",
  },
  {
    title: "Custom-built where it matters",
    copy: "Your processes are not identical to everyone else's. Our <strong>Custom AI Solutions</strong> are designed around the workflows and requirements that make your business different.",
  },
  {
    title: "Integration beyond the AI model",
    copy: "We consider the complete workflow, including APIs, databases, applications, permissions, automation, and the people interacting with the system.",
  },
  {
    title: "Model-agnostic approach",
    copy: "We are not locked into a single AI provider. We choose technologies based on what the project genuinely requires.",
  },
  {
    title: "Human oversight by design",
    copy: "Not every decision should be automated. We identify where human review, approval, or intervention should remain part of the workflow.",
  },
  {
    title: "Built for adoption",
    copy: "An AI system nobody uses has no value. We focus on usability, implementation, documentation, and training alongside development.",
  },
  {
    title: "Continuous improvement",
    copy: "AI technology changes quickly. Solutions can be monitored and refined as models improve and your requirements evolve.",
  },
  {
    title: "One digital team",
    copy: "Because DigiClicks also works across development, marketing, creative, data, and digital strategy, AI can be integrated into the wider digital environment rather than treated as an isolated experiment.",
  },
];

/* §11 — AI success stories. The brief supplies no AI case study, so this
   section names the kinds of system the work produces — drawn from the
   solutions list above — and sends readers to the real case studies
   rather than inventing an engagement. */
export const STORIES = {
  title: "See What a Working AI System Looks Like",
  copy: "Every engagement ends in something a team actually uses. Explore how we approach the work, then tell us which of these sounds like the problem in front of you.",
  kinds: [
    "Business automation",
    "Chatbots & assistants",
    "Knowledge retrieval",
    "System integrations",
    "Data & analytics",
    "Task-oriented agents",
  ],
  cta: { label: "Explore our work", href: "/case-studies" },
} as const;

/* §12 — FAQ (rendered and emitted as FAQPage schema) */
export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "What are AI-powered solutions?",
    a: "AI-powered solutions use technologies such as machine learning, generative AI, natural language processing, and intelligent automation to perform or support business tasks that traditionally require significant manual effort.",
  },
  {
    q: "How can AI benefit my business?",
    a: "AI can help automate repetitive work, improve access to information, support customer service, analyze data, streamline workflows, and increase the capacity of existing teams. The value depends on choosing the right use case.",
  },
  {
    q: "Which industries can use AI?",
    a: "AI can support businesses across industries including healthcare, logistics, retail, real estate, finance, manufacturing, education, professional services, and SaaS. The implementation should be designed around the industry's specific workflows and requirements.",
  },
  {
    q: "Can AI integrate with my existing software?",
    a: "Often, yes. AI applications can connect with websites, CRMs, databases, communication tools, business applications, and other platforms through APIs and supported integrations.",
  },
  {
    q: "How long does AI implementation take?",
    a: "There is no credible universal timeline. A straightforward automation can be considerably faster than a custom knowledge system or complex multi-platform implementation. We assess the requirements before defining scope and timelines.",
  },
  {
    q: "Is AI secure for business use?",
    a: "AI can be implemented with appropriate safeguards, but security depends on the architecture, platforms, data being processed, permissions, and use case. These considerations should be addressed during solution design rather than treated as an afterthought.",
  },
  {
    q: "Do you offer custom AI solutions?",
    a: "Yes. We build AI systems around specific business workflows, data sources, integrations, and user requirements rather than limiting clients to pre-built tools.",
  },
  {
    q: "What does AI implementation cost?",
    a: "Cost depends on complexity, integrations, data requirements, models, infrastructure, and ongoing support. A discovery session allows us to understand the requirement before recommending an appropriate scope.",
  },
  {
    q: "Do you provide training and support?",
    a: "Yes. Training, documentation, technical assistance, and ongoing optimization can be included so your team understands how to use the solution effectively.",
  },
  {
    q: "Why choose DigiClicks for AI solutions?",
    a: "DigiClicks combines <strong>AI Chatbot Development</strong>, automation, development, integration, and broader digital expertise under one team. That allows us to consider how AI fits into the wider business environment instead of treating it as a standalone technology project.",
  },
];

/* §13 — Closing CTA */
export const CLOSING = {
  title: "You Don't Need an AI Strategy Yet. Start With the Problem.",
  copy: "Tell us where your team is losing time, where processes are breaking down, or where you believe AI could create an advantage. We'll help you determine what is worth automating, what should remain human, and what a practical implementation could look like.",
} as const;

/* §14 — Intake form options.
   The brief asks for phone, a separate website, and the tools the
   business already runs. Those come through ContactForm's optional
   `extraFields`, so only this page renders them — every other page
   passes none and keeps the form it already had. The "what would you
   like to improve or automate?" question maps onto the service chips. */
export const FORM_EXTRA_FIELDS = [
  {
    key: "phone",
    label: "Phone number",
    type: "tel",
    placeholder: "(647) 000-0000",
    autoComplete: "tel",
  },
  {
    key: "website",
    label: "Website",
    type: "url",
    placeholder: "company.com",
    autoComplete: "url",
  },
  {
    key: "tools",
    label: "Current tools / platforms",
    placeholder: "CRM, helpdesk, spreadsheets, internal apps…",
    wide: true,
  },
] as const;

export const FORM_SERVICES = [
  "AI business automation",
  "AI chatbot / assistant",
  "AI workflow automation",
  "AI content generation",
  "AI customer support",
  "AI data analytics",
  "AI integration with existing tools",
  "Custom AI development",
  "AI strategy & consulting",
  "Not sure yet",
] as const;

export const FORM_BUDGETS = [
  "Under $5k",
  "$5k – $15k",
  "$15k – $40k",
  "$40k+",
  "Not sure yet",
] as const;

/* Contact details live with the shared intake form — see
   components/contact/ContactForm.tsx. */
