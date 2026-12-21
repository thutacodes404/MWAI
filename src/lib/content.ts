import { z } from "zod";

export const pageTemplateSchema = z.enum(["H", "L", "S", "P", "I", "C", "R", "A"]);
export type PageTemplate = z.infer<typeof pageTemplateSchema>;

export const maturitySchema = z.enum([
  "staged-for-review",
  "demo-led",
  "pilot",
  "assessment",
  "consultative",
  "developing",
  "research-prototype",
  "evidence-led",
  "editorial",
  "corporate-review"
]);
export type Maturity = z.infer<typeof maturitySchema>;

const faqSchema = z.object({ question: z.string().min(3), answer: z.string().min(3) });

export const pageSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  path: z.string().regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/),
  parentPath: z.string().optional(),
  template: pageTemplateSchema,
  title: z.string().min(2),
  seoTitle: z.string().min(5).max(70),
  description: z.string().min(30).max(180),
  canonicalOverride: z.string().url().nullable().optional(),
  headline: z.string().min(5),
  intro: z.string().min(20),
  maturity: maturitySchema,
  keyCapabilities: z.array(z.string().min(3)),
  challenge: z.string().optional(),
  overview: z.string().optional(),
  process: z.string().optional(),
  illustrative: z.string().optional(),
  faqs: z.array(faqSchema),
  cardPaths: z.array(z.string()),
  relatedPaths: z.array(z.string()),
  primaryCta: z.string().min(3),
  secondaryCta: z.string().min(3),
  releaseState: z.literal("staged")
});

export type SitePage = z.infer<typeof pageSchema>;
type DetailInput = Omit<SitePage, "id" | "releaseState" | "seoTitle" | "cardPaths"> & {
  seoTitle?: string;
  cardPaths?: string[];
};

const makeDetail = (input: DetailInput): SitePage =>
  pageSchema.parse({
    ...input,
    cardPaths: input.cardPaths ?? [],
    id: input.path.split("/").filter(Boolean).join("-") || "home",
    seoTitle: input.seoTitle ?? `${input.title} – Myanmar World Telecom`,
    releaseState: "staged"
  });

const makeLanding = (input: {
  path: string;
  title: string;
  headline: string;
  intro: string;
  description: string;
  cards: string[];
  primaryCta: string;
  secondaryCta: string;
}): SitePage =>
  pageSchema.parse({
    id: input.path.slice(1),
    path: input.path,
    template: "L",
    title: input.title,
    seoTitle: `${input.title} – Myanmar World Telecom`,
    description: input.description,
    headline: input.headline,
    intro: input.intro,
    maturity: "staged-for-review",
    keyCapabilities: [],
    faqs: [],
    cardPaths: input.cards,
    relatedPaths: ["/about/contact-us"],
    primaryCta: input.primaryCta,
    secondaryCta: input.secondaryCta,
    releaseState: "staged"
  });

const solutions = [
  makeDetail({
    path: "/solutions/enterprise-ai", parentPath: "/solutions", template: "S", title: "Enterprise AI",
    description: "Put useful AI into the hands of your people while designing deployment around your organisation's information, workflows and control requirements.",
    headline: "Your business knowledge, powered by AI",
    intro: "Put useful AI into the hands of your people while designing deployment around your organisation's information, workflows and control requirements.",
    maturity: "demo-led",
    challenge: "Staff spend time searching policies, reports and procedures. Public AI tools may not meet internal data-control needs.",
    overview: "Myanmar World designs enterprise AI solutions around private model deployment, knowledge retrieval and practical employee workflows. Start with an agreed demonstration or controlled pilot.",
    keyCapabilities: ["Knowledge assistants for approved documents and internal policies", "Private deployment options and role-based access design", "Document intelligence for searchable, structured content", "Evaluation of answer quality, sources and response time"],
    process: "Select a high-value use case; establish approved sources and access; configure retrieval and model deployment; test against business questions before rollout.",
    illustrative: "Illustrative scenario: an HR team could use an internal assistant to locate approved leave policies and procedures, with a source reference for staff to verify.",
    faqs: [
      { question: "Can we use our own documents?", answer: "Yes, subject to ingestion, access and quality checks during scoping." },
      { question: "Can AI run privately?", answer: "Private deployment can be evaluated against your hardware, model, security and user requirements." }
    ],
    cardPaths: [], relatedPaths: ["/products/world-enterprise-ai", "/capabilities/ai-engineering", "/about/contact-us"],
    primaryCta: "Request a Private AI Demo", secondaryCta: "Talk to an AI Solution Engineer"
  }),
  makeDetail({
    path: "/solutions/data-engineering-analytics", parentPath: "/solutions", template: "S", title: "Data Engineering & Analytics",
    description: "Establish a reusable data foundation that connects business systems, improves data quality and supports analytics and AI.",
    headline: "Turn fragmented data into trusted business intelligence",
    intro: "Establish a reusable data foundation that connects business systems, improves data quality and supports analytics and AI.",
    maturity: "pilot",
    challenge: "Separate spreadsheets, CRM exports and departmental applications make consistent reporting difficult. Duplicate records and changing definitions reduce trust.",
    overview: "We help organisations assess their data landscape, define standards and design pipelines that prepare trusted datasets. Begin with a focused data-engineering pilot and agreed acceptance criteria.",
    keyCapabilities: ["Batch ingestion and incremental update design", "Data cleaning, validation and standardisation", "Lakehouse architecture using Bronze, Silver and Gold layers", "Analytics-ready datasets, governance and data dictionaries"],
    process: "Inventory sources and owners; define keys and standards; ingest and validate raw records; transform into reusable datasets; test reporting and reconcile changes.",
    illustrative: "Illustrative scenario: an education or retail organisation could unify CRM records and transaction data into a controlled dataset for management review.",
    faqs: [
      { question: "Can you connect our existing systems?", answer: "We assess available APIs, files and access before defining connectors." },
      { question: "Will we need to replace our CRM?", answer: "A pilot can begin with approved exports while preserving the existing operational system." }
    ],
    cardPaths: [], relatedPaths: ["/products", "/capabilities/data-engineering", "/about/contact-us"],
    primaryCta: "Request a Data Readiness Assessment", secondaryCta: "Discuss a Data Pilot"
  }),
  makeDetail({
    path: "/solutions/cloud-data-centre", parentPath: "/solutions", template: "S", title: "Cloud & Data Centre",
    description: "Host and operate business systems on infrastructure designed around capacity, connectivity, availability and data-location requirements.",
    headline: "A reliable foundation for your critical applications",
    intro: "Host and operate business systems on infrastructure designed around capacity, connectivity, availability and data-location requirements.",
    maturity: "assessment",
    challenge: "Legacy servers, limited internal capacity and inconsistent support can make hosting difficult to manage.",
    overview: "Myanmar World brings together local hosting infrastructure, virtual servers, co-location and connectivity planning to help enterprises evaluate a suitable operating environment.",
    keyCapabilities: ["Virtual private servers for applications and websites", "Co-location for customer-owned equipment", "Managed hosting and infrastructure support options", "Hybrid cloud architecture assessment"],
    process: "Assess workload, capacity and risk; agree hosting location and connectivity; define service scope and recovery requirements; provision and validate the environment.",
    illustrative: "Illustrative scenario: a growing business could move selected internal applications to a suitable hosted environment while retaining existing integrations.",
    faqs: [
      { question: "Can we host customer-owned equipment?", answer: "Co-location options are subject to space, power, network and service availability." },
      { question: "Can you help migrate an application?", answer: "Migration scope and testing are agreed after a technical assessment." }
    ],
    cardPaths: [], relatedPaths: ["/products/world-bizserver", "/products/co-location-plus", "/about/contact-us"],
    primaryCta: "Discuss Your Hosting Requirements", secondaryCta: "Explore Hosting Products"
  }),
  makeDetail({
    path: "/solutions/enterprise-connectivity", parentPath: "/solutions", template: "S", title: "Enterprise Connectivity",
    description: "Plan connectivity around your locations, applications and service requirements, from office access to private inter-site communication.",
    headline: "Connect your business with dependable enterprise networks",
    intro: "Plan connectivity around your locations, applications and service requirements, from office access to private inter-site communication.",
    maturity: "assessment",
    challenge: "Disconnected branches, inconsistent connectivity and unclear escalation procedures affect business operations.",
    overview: "Myanmar World can discuss local network capabilities and enterprise connectivity requirements to assess suitable links between people, locations and infrastructure.",
    keyCapabilities: ["Dedicated enterprise connectivity options subject to coverage", "Inter-site and private networking assessment", "Internet connectivity and IP service planning", "Network monitoring and support arrangements defined by contract"],
    process: "Review addresses and traffic needs; check coverage and last-mile feasibility; agree access design and service terms; install, test and hand over.",
    illustrative: "Illustrative scenario: a multi-branch company could assess connectivity between headquarters, branches and hosted systems to improve operational coordination.",
    faqs: [
      { question: "Is service available at my location?", answer: "Coverage and installation feasibility must be checked for each site." },
      { question: "Can I request a private link?", answer: "Topology, bandwidth, access options and service requirements are assessed for each request." }
    ],
    cardPaths: [], relatedPaths: ["/products", "/capabilities/network-infrastructure", "/about/contact-us"],
    primaryCta: "Request a Network Assessment", secondaryCta: "Speak to Our Connectivity Team"
  }),
  makeDetail({
    path: "/solutions/managed-it-security", parentPath: "/solutions", template: "S", title: "Managed IT & Security",
    description: "Build a support arrangement around your business systems, network, infrastructure and agreed security priorities.",
    headline: "Get practical IT support without managing every technology task alone",
    intro: "Build a support arrangement around your business systems, network, infrastructure and agreed security priorities.",
    maturity: "assessment",
    challenge: "Many teams lack the time or specialist skills to manage infrastructure, support incidents and maintain consistent basic controls.",
    overview: "Our managed IT approach combines technology assessment, support planning and agreed operating responsibilities. Services are scoped to your environment and risk profile.",
    keyCapabilities: ["IT infrastructure assessment and inventory", "Network and server monitoring options", "Agreed maintenance and support processes", "Security baseline review, access and escalation planning"],
    process: "Assess current systems; prioritise gaps; define responsibilities, support hours and escalation; agree monitoring and reporting.",
    illustrative: "Illustrative scenario: an SME with several branches could use a shared support arrangement for agreed networking, hosting and routine IT administration.",
    faqs: [
      { question: "Does managed IT replace my IT team?", answer: "It can supplement internal capability; responsibilities must be defined." },
      { question: "Is security guaranteed?", answer: "No. Security requires layered controls, testing and ongoing review appropriate to the environment." }
    ],
    cardPaths: [], relatedPaths: ["/products/virtual-it-department", "/capabilities/systems-integration", "/about/contact-us"],
    primaryCta: "Request an IT Infrastructure Review", secondaryCta: "Explore Virtual IT Department"
  }),
  makeDetail({
    path: "/solutions/business-continuity", parentPath: "/solutions", template: "S", title: "Business Continuity",
    description: "Identify important systems, agree recovery priorities and design backup and continuity arrangements around business needs.",
    headline: "Prepare your critical operations for disruption",
    intro: "Identify important systems, agree recovery priorities and design backup and continuity arrangements around business needs.",
    maturity: "assessment",
    challenge: "Equipment failure, connectivity interruptions or data loss may disrupt operations. A backup plan alone does not establish recovery capability.",
    overview: "Myanmar World can assess infrastructure dependencies and discuss continuity and recovery options, including hosting, connectivity, backup and recovery testing where agreed.",
    keyCapabilities: ["Business impact and recovery requirement assessment", "Backup and restoration design", "Network and hosting resilience options", "Documented recovery procedures and testing scope"],
    process: "Identify critical workloads; agree recovery objectives; design dependencies and backups; test restoration and document gaps before handover.",
    illustrative: "Illustrative scenario: a company could prioritise recovery of accounting, customer service and shared files after a disruption, according to agreed recovery objectives.",
    faqs: [
      { question: "What are RTO and RPO?", answer: "Recovery time objective and recovery point objective describe target downtime and tolerable data loss." },
      { question: "Does backup guarantee continuity?", answer: "No. Recovery objectives require a tested design and defined operating procedures." }
    ],
    cardPaths: [], relatedPaths: ["/products/co-location-plus", "/capabilities/cloud-engineering", "/about/contact-us"],
    primaryCta: "Request a Business Continuity Assessment", secondaryCta: "Discuss Recovery Requirements"
  })
];

const products = [
  makeDetail({
    path: "/products/world-enterprise-ai", parentPath: "/products", template: "P", title: "World Enterprise AI",
    description: "Explore a controlled AI deployment that can be tailored to organisational users, models and selected business tasks.",
    headline: "A private AI environment for your organisation",
    intro: "Explore a controlled AI deployment that can be tailored to organisational users, models and selected business tasks.",
    maturity: "demo-led", challenge: "Enterprises want AI productivity without losing visibility over how information is accessed and handled.",
    overview: "This product page describes a proposed private AI environment. Hosting location, models, licences, access controls, tested functionality and support all require confirmation.",
    keyCapabilities: ["Model hosting and inference configuration", "User workspace and access design", "Selected business use cases and integration options", "Performance and quality evaluation"],
    process: "Choose deployment constraints and priority task; configure model and workspace; test with authorised users; agree rollout scope and operation.",
    illustrative: "Illustrative scenario: a corporate team could pilot a private assistant for drafting and internal question answering using authorised information.",
    faqs: [{ question: "What hardware is required?", answer: "Requirements depend on model, traffic and latency needs; sizing is assessed." }, { question: "Does it support all models?", answer: "Supported models and licensing must be confirmed for each deployment." }],
    cardPaths: [], relatedPaths: ["/solutions/enterprise-ai", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a World Enterprise AI Demo", secondaryCta: "Discuss Private Deployment"
  }),
  makeDetail({
    path: "/products/world-knowledge-ai", parentPath: "/products", template: "P", title: "World Knowledge AI",
    description: "Make approved documents easier to search, summarise and use in everyday work, with references where the system supports them.",
    headline: "Find answers in your organisation's knowledge",
    intro: "Make approved documents easier to search, summarise and use in everyday work, with references where the system supports them.",
    maturity: "demo-led", challenge: "Employees often rely on manual searches across shared folders and policies, and answers can be outdated or inconsistent.",
    overview: "World Knowledge AI is a knowledge assistant concept built around retrieval-augmented generation (RAG). It uses selected sources to support answers and should be validated against real questions.",
    keyCapabilities: ["Document ingestion and indexing", "Natural-language retrieval across approved sources", "Answer generation with source references where supported", "Source freshness, permissions and quality testing"],
    process: "Select document collection; clean and index content; configure authorised access and retrieval; test answers and review source quality.",
    illustrative: "Illustrative scenario: an operations team could query procedures and staff instructions, then open the supporting document to confirm the answer.",
    faqs: [{ question: "Can it read scanned documents?", answer: "OCR can be evaluated for the document mix and language." }, { question: "Will it always be correct?", answer: "No. Answers should be verified against source material, with quality assessed in the pilot." }],
    cardPaths: [], relatedPaths: ["/solutions/enterprise-ai", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a Knowledge AI Demo", secondaryCta: "Discuss Your Document Collection"
  }),
  makeDetail({
    path: "/products/world-bizserver", parentPath: "/products", template: "P", title: "World BizServer",
    description: "Choose a virtual server configuration suited to your workload, capacity and support needs.",
    headline: "Virtual servers for business applications",
    intro: "Choose a virtual server configuration suited to your workload, capacity and support needs.",
    maturity: "assessment", challenge: "Managing physical servers internally can create procurement, administration and capacity challenges.",
    overview: "World BizServer describes virtual-server options, subject to configuration and availability. Compute resources and hosting support need to be scoped around the application and available platform.",
    keyCapabilities: ["Virtual compute, memory and storage options", "Network connectivity and IP options subject to scope", "Operating system and deployment assessment", "Backup and management options where contracted"],
    process: "Identify application and load; select compute, storage and network configuration; agree access, backup and support; provision and acceptance-test.",
    illustrative: "Illustrative scenario: a business could host a reporting application or internal portal on a sized virtual server with agreed backup requirements.",
    faqs: [{ question: "Which plans are available?", answer: "Ask for current verified configurations and pricing after the requirements are reviewed." }, { question: "Is management included?", answer: "Managed services depend on the selected plan and contract." }],
    cardPaths: [], relatedPaths: ["/solutions/cloud-data-centre", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a VPS Configuration", secondaryCta: "Ask for a Quotation"
  }),
  makeDetail({
    path: "/products/co-location-plus", parentPath: "/products", template: "P", title: "Co-Location Plus",
    description: "Discuss space, power, connectivity and operational arrangements for your customer-owned equipment.",
    headline: "Place your infrastructure in a suitable hosting environment",
    intro: "Discuss space, power, connectivity and operational arrangements for your customer-owned equipment.",
    maturity: "assessment", challenge: "Companies may need a suitable environment for their own equipment without expanding internal server rooms.",
    overview: "Co-Location Plus supports assessment of co-location requirements. Equipment dimensions, power, environmental needs, connectivity and access must be confirmed.",
    keyCapabilities: ["Rack space options subject to availability", "Power and network connectivity assessment", "Physical access and installation procedures", "Approved remote support or managed services where contracted"],
    process: "Review equipment, rack and power needs; confirm connectivity and access; agree service terms; coordinate installation and handover.",
    illustrative: "Illustrative scenario: an enterprise could locate selected servers close to network connectivity and arrange ongoing support within the agreed service scope.",
    faqs: [{ question: "Can we access equipment ourselves?", answer: "Access arrangements are subject to approved procedures." }, { question: "What power and space are available?", answer: "Capacity and specifications must be confirmed before a quotation." }],
    cardPaths: [], relatedPaths: ["/solutions/cloud-data-centre", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a Co-Location Assessment", secondaryCta: "Discuss Equipment Requirements"
  }),
  makeDetail({
    path: "/products/web-host-pro", parentPath: "/products", template: "P", title: "Web-Host Pro",
    description: "Discuss a hosting environment that fits your website, expected traffic and operational support requirements.",
    headline: "Practical hosting for your business website",
    intro: "Discuss a hosting environment that fits your website, expected traffic and operational support requirements.",
    maturity: "assessment", challenge: "Website owners need a manageable hosting environment with clear responsibilities, renewal arrangements and support.",
    overview: "This page describes a website hosting option to evaluate. Scope and availability depend on the site's platform, storage, traffic and required administration.",
    keyCapabilities: ["Website hosting capacity assessment", "Domain and DNS coordination where agreed", "SSL, backup and management requirements assessment", "Migration support options subject to scope"],
    process: "Review platform and hosting needs; agree plan and domain/DNS responsibilities; migrate or deploy; check site functionality and backup requirements.",
    illustrative: "Illustrative scenario: an SME could launch or migrate a corporate site with suitable hosting resources and a clear support contact.",
    faqs: [{ question: "Is domain registration included?", answer: "Domain and renewal arrangements depend on an approved plan." }, { question: "Can you migrate my website?", answer: "Migration is assessed for platform, data and downtime requirements." }],
    cardPaths: [], relatedPaths: ["/solutions/cloud-data-centre", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a Hosting Plan", secondaryCta: "Discuss Website Migration"
  }),
  makeDetail({
    path: "/products/virtual-it-department", parentPath: "/products", template: "P", title: "Virtual IT Department",
    description: "Access a managed support arrangement for agreed infrastructure and everyday IT needs without building every specialist function internally.",
    headline: "Extend your IT team",
    intro: "Access a managed support arrangement for agreed infrastructure and everyday IT needs without building every specialist function internally.",
    maturity: "assessment", challenge: "Small IT teams may struggle to cover support, network administration and infrastructure health while focusing on business priorities.",
    overview: "This page outlines a possible managed support arrangement to scope around a service catalogue, support process, ownership and reporting requirements.",
    keyCapabilities: ["Technology inventory and service assessment", "Agreed helpdesk and incident escalation", "Network and server support options", "Regular review of service activity and priorities"],
    process: "Assess the existing environment; define service catalogue and exclusions; agree reporting and escalation; onboard and review performance.",
    illustrative: "Illustrative scenario: a small business could establish support for agreed network, server and user-related tasks with a named escalation route.",
    faqs: [{ question: "Does it include on-site support?", answer: "On-site coverage depends on location and contract." }, { question: "Can we keep our internal IT staff?", answer: "Yes. Responsibilities and escalation can be shared with your staff." }],
    cardPaths: [], relatedPaths: ["/solutions/managed-it-security", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a Virtual IT Review", secondaryCta: "Discuss Service Scope"
  })
];

const industries = [
  makeDetail({
    path: "/industries/banking-financial-services", parentPath: "/industries", template: "I", title: "Banking & Financial Services",
    description: "Assess private AI, data, connectivity and continuity options around your institution's operational and risk requirements.",
    headline: "Technology foundations for trusted financial services",
    intro: "Assess private AI, data, connectivity and continuity options around your institution's operational and risk requirements.",
    maturity: "consultative", challenge: "Financial organisations handle sensitive information and operate systems with demanding access, reliability and audit requirements.",
    overview: "Myanmar World can help scope infrastructure, knowledge intelligence and data-engineering use cases for controlled evaluation. Deployment must follow institutional approvals and applicable requirements.",
    keyCapabilities: ["Private AI for approved internal knowledge", "Document intelligence pilots for administrative workflows", "Data quality and integration assessment", "Hosting, connectivity and continuity planning"],
    process: "Start with risk and data classification; select a bounded use case; define access, testing and recovery requirements; proceed only with authorised approval.",
    illustrative: "Illustrative scenario: an internal policy knowledge assistant could help authorised staff locate procedures while retaining source verification and review.",
    faqs: [{ question: "Can you guarantee regulatory compliance?", answer: "No. Compliance must be assessed by the institution and qualified advisers." }, { question: "Can AI support customer-facing decisions?", answer: "Begin with non-critical internal assistance and validate any expanded scope separately." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Discuss a Financial Services Use Case", secondaryCta: "Request an Infrastructure Review"
  }),
  makeDetail({
    path: "/industries/telecommunications", parentPath: "/industries", template: "I", title: "Telecommunications",
    description: "Explore AI, data and infrastructure capabilities that support telecom teams, operational knowledge and internal business systems.",
    headline: "Connect network operations with useful enterprise intelligence",
    intro: "Explore AI, data and infrastructure capabilities that support telecom teams, operational knowledge and internal business systems.",
    maturity: "consultative", challenge: "Network and operations teams handle fragmented logs, procedures, reports and data across multiple systems.",
    overview: "Myanmar World brings network engineering experience alongside developing AI and data engineering capabilities. Focus on use cases with defined data access and measurable acceptance tests.",
    keyCapabilities: ["Internal knowledge assistants for approved operational procedures", "Operational data ingestion and quality pilots", "Network connectivity and hosting options", "Management reporting and workflow support assessment"],
    process: "Identify a business or network reporting need; map authorised data sources; build a test dataset or assistant; validate against operator requirements.",
    illustrative: "Illustrative scenario: a network team could pilot an assistant for locating internal procedures and troubleshooting references, without autonomous changes to production systems.",
    faqs: [{ question: "Can AI operate network equipment automatically?", answer: "Any automation requires separate engineering controls and approval." }, { question: "Can we begin with sample data?", answer: "Yes, subject to approved access and anonymisation." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Discuss a Telecom AI or Data Use Case", secondaryCta: "Request a Network Assessment"
  }),
  makeDetail({
    path: "/industries/education", parentPath: "/industries", template: "I", title: "Education",
    description: "Improve visibility across student administration, admissions, academic operations and institutional knowledge through carefully scoped data and AI pilots.",
    headline: "Build a connected data foundation for education",
    intro: "Improve visibility across student administration, admissions, academic operations and institutional knowledge through carefully scoped data and AI pilots.",
    maturity: "consultative", challenge: "Education institutions often maintain admissions, registration and administrative data across disconnected files and systems.",
    overview: "We can help assess reusable education data, standardised identifiers and knowledge workflows. Begin with approved administrative datasets and avoid exposing personal student data.",
    keyCapabilities: ["Admissions and CRM data integration assessment", "Data standards and quality validation", "Institutional knowledge assistants", "Hosting, network and managed IT options"],
    process: "Choose one department and approved dataset; define identifiers and standards; demonstrate ingestion and validation; assess expansion with institution owners.",
    illustrative: "Illustrative scenario: an admissions team could compare approved CRM snapshots and reconcile new records and stage changes before building a dashboard.",
    faqs: [{ question: "Can systems process student information?", answer: "Only after institutional authorisation and privacy controls." }, { question: "Do you offer a finished student platform?", answer: "The initial engagement is scoped to the available data, use case and verified solution maturity." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Request an Education Data Assessment", secondaryCta: "Discuss an Institutional AI Demo"
  }),
  makeDetail({
    path: "/industries/healthcare", parentPath: "/industries", template: "I", title: "Healthcare",
    description: "Explore administrative knowledge, document processing and hosting solutions designed around access, privacy and operational needs.",
    headline: "Support healthcare administration with reliable digital infrastructure",
    intro: "Explore administrative knowledge, document processing and hosting solutions designed around access, privacy and operational needs.",
    maturity: "consultative", challenge: "Healthcare organisations manage large volumes of administrative information and critical systems, while sensitive information requires additional safeguards.",
    overview: "Focus on administrative and non-clinical use cases, with authorised access and human oversight. Hosting and continuity requirements are evaluated separately.",
    keyCapabilities: ["Internal administrative knowledge search", "Non-clinical document intelligence pilots", "Data and infrastructure readiness assessment", "Connectivity, hosting and recovery planning"],
    process: "Define administrative objective and approved sources; exclude patient-identifiable information from initial pilots where possible; test access and outputs; review before expansion.",
    illustrative: "Illustrative scenario: a hospital administration team could search approved procurement or HR procedures using a controlled knowledge assistant.",
    faqs: [{ question: "Does this provide clinical advice?", answer: "No. Initial offerings address administrative use cases, not clinical diagnosis or treatment." }, { question: "How is patient data handled?", answer: "Sensitive data requires explicit authorisation, approved safeguards and scoped controls." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Discuss Healthcare IT Requirements", secondaryCta: "Request an Administrative AI Assessment"
  }),
  makeDetail({
    path: "/industries/manufacturing", parentPath: "/industries", template: "I", title: "Manufacturing",
    description: "Connect operational information, approved knowledge and digital infrastructure to support practical technology improvement.",
    headline: "Create better visibility across manufacturing operations",
    intro: "Connect operational information, approved knowledge and digital infrastructure to support practical technology improvement.",
    maturity: "consultative", challenge: "Manufacturing teams may have operational data across equipment logs, spreadsheets, inventory and maintenance records.",
    overview: "We can help assess information flows and infrastructure needs before defining a limited analytics or knowledge pilot. Advanced vision and predictive applications require separate validation.",
    keyCapabilities: ["Operational data readiness and quality assessment", "Maintenance procedure knowledge search", "Connectivity and hosting for selected systems", "Exploration of vision and automation use cases through the Innovation Lab"],
    process: "Map process and available data; agree one operational question; test data preparation or knowledge access; measure results and validate safe boundaries.",
    illustrative: "Illustrative scenario: a maintenance team could retrieve approved equipment documentation and incident procedures, with human confirmation before action.",
    faqs: [{ question: "Do you provide production-line automation?", answer: "Such projects require separate technical and safety assessment." }, { question: "Can computer vision be trialled?", answer: "A lab evaluation may be scoped where suitable data and safeguards exist." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Request an Operational Technology Assessment", secondaryCta: "Discuss a Manufacturing Data Pilot"
  }),
  makeDetail({
    path: "/industries/retail-distribution", parentPath: "/industries", template: "I", title: "Retail & Distribution",
    description: "Assess data and connectivity solutions that help management understand operations across locations.",
    headline: "Connect sales, inventory and branch information",
    intro: "Assess data and connectivity solutions that help management understand operations across locations.",
    maturity: "consultative", challenge: "Sales, inventory and distribution records may be split among POS systems, spreadsheets and branch reports, making reconciliation time-consuming.",
    overview: "Myanmar World helps scope appropriate data integration, reporting and branch connectivity options. Begin with a limited dataset and clear business definitions.",
    keyCapabilities: ["Sales and inventory data integration assessment", "Branch connectivity and central hosting planning", "Management dashboard pilot", "Internal knowledge and workflow support exploration"],
    process: "Identify priority reports; define SKU, store and transaction keys; test ingestion and reconciliation; validate reporting with business owners.",
    illustrative: "Illustrative scenario: a distributor could consolidate approved branch sales reports to compare performance across locations using consistent definitions.",
    faqs: [{ question: "Can you connect our POS or ERP?", answer: "Connector feasibility depends on approved access and interfaces." }, { question: "Can we start with spreadsheets?", answer: "Yes, agreed exports can support a targeted pilot." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Request a Retail Data Assessment", secondaryCta: "Discuss Branch Connectivity"
  }),
  makeDetail({
    path: "/industries/public-sector", parentPath: "/industries", template: "I", title: "Public Sector",
    description: "Assess data standards, ingestion, interoperability and infrastructure requirements for scoped public-service use cases.",
    headline: "Prepare reusable data for better public-service workflows",
    intro: "Assess data standards, ingestion, interoperability and infrastructure requirements for scoped public-service use cases.",
    maturity: "consultative", challenge: "Departmental records may be fragmented between paper files, legacy systems and differing definitions. Sensitive records need strong governance.",
    overview: "Myanmar World can explore data engineering, document digitisation and interoperable architecture in controlled pilots, subject to authorisation, privacy and governance requirements.",
    keyCapabilities: ["Data inventory, definitions and standards assessment", "OCR and digitisation feasibility", "Secure exchange architecture exploration", "Data quality and access-control design"],
    process: "Agree mandate and data ownership; map approved sources; define standards and access; run a bounded pilot; review governance before any scale-up.",
    illustrative: "Illustrative scenario: a department could evaluate standardising a non-sensitive dataset and producing reusable reports without changing its existing system.",
    faqs: [{ question: "Can you build a national data exchange immediately?", answer: "Large-scale exchange requires legal, governance, architecture and operating decisions; begin with a bounded study." }, { question: "Can paper records be digitised?", answer: "OCR feasibility depends on document condition, language and required quality." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Discuss a Public-Service Data Pilot", secondaryCta: "Request a Data Standards Workshop"
  }),
  makeDetail({
    path: "/industries/smes", parentPath: "/industries", template: "I", title: "SMEs",
    description: "Start with the technology problem that matters most: connectivity, hosting, managed IT, information access or employee productivity.",
    headline: "Practical technology support for growing businesses",
    intro: "Start with the technology problem that matters most: connectivity, hosting, managed IT, information access or employee productivity.",
    maturity: "consultative", challenge: "Growing businesses often need reliable technology but may not have dedicated specialist teams or a defined IT roadmap.",
    overview: "Myanmar World can help review business needs and identify an appropriate combination of services, assessed against cost, readiness and support requirements.",
    keyCapabilities: ["Enterprise connectivity feasibility", "Website and business application hosting", "Virtual IT Department assessment", "Practical AI productivity demonstrations"],
    process: "Discuss priority needs and constraints; review current technology; recommend scoped options; agree pricing and implementation responsibilities.",
    illustrative: "Illustrative scenario: a growing SME could arrange business connectivity and hosted applications, then evaluate a knowledge assistant for approved documents.",
    faqs: [{ question: "Do I need a full digital transformation project?", answer: "No. Start with a clearly defined business requirement." }, { question: "Can we get a quotation first?", answer: "Yes, after the team understands scope, availability and configuration." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Request an Executive Technology Review", secondaryCta: "Explore Virtual IT Department"
  })
];

const capabilities = [
  makeDetail({
    path: "/capabilities/ai-engineering", parentPath: "/capabilities", template: "C", title: "AI Engineering",
    description: "Explore model deployment, knowledge retrieval and intelligent applications designed for controlled evaluation and measurable outcomes.",
    headline: "AI engineering built around practical business requirements",
    intro: "Explore model deployment, knowledge retrieval and intelligent applications designed for controlled evaluation and measurable outcomes.",
    maturity: "demo-led", challenge: "AI projects often fail when model performance, source quality, access and operating constraints are overlooked.",
    overview: "Our AI engineering work focuses on private model deployment, RAG, document intelligence and selected application integration. We evaluate feasibility and test results before production commitments.",
    keyCapabilities: ["Open-source model deployment and inference evaluation", "Knowledge ingestion, embeddings and retrieval", "Document processing and OCR feasibility", "Prompt, answer-quality and source-reference assessment"],
    process: "Define task and evaluation set; choose architecture; build a controlled prototype; test accuracy, source grounding, latency and access.",
    illustrative: "Illustrative scenario: evaluate an internal knowledge assistant against a fixed set of approved questions before expanding users.",
    faqs: [{ question: "What technologies do you use?", answer: "Model hosting and retrieval choices are selected based on verified requirements." }, { question: "Can the system automate decisions?", answer: "Decision automation needs independent controls and validation." }],
    cardPaths: [], relatedPaths: ["/solutions/enterprise-ai", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Discuss an AI Engineering Challenge", secondaryCta: "Explore Enterprise AI"
  }),
  makeDetail({
    path: "/capabilities/data-engineering", parentPath: "/capabilities", template: "C", title: "Data Engineering",
    description: "Build data pipelines and standards that help organisations make information accessible, consistent and useful for analytics and AI.",
    headline: "Engineer data that can be reused with confidence",
    intro: "Build data pipelines and standards that help organisations make information accessible, consistent and useful for analytics and AI.",
    maturity: "pilot", challenge: "Reliable analytics requires data definitions, identifiers, quality controls and a repeatable ingestion process.",
    overview: "Our developing data-engineering practice addresses batch ingestion, standards, data transformation and lakehouse design, with pilots used to demonstrate actual capabilities.",
    keyCapabilities: ["File and API ingestion assessment", "ETL/ELT development and incremental loads", "Data dictionaries, identifiers, anonymisation and quality validation", "Medallion lakehouse and analytics-ready datasets"],
    process: "Profile sources; define schemas and validation; process successive datasets; reconcile outputs and document governance.",
    illustrative: "Illustrative scenario: test new CRM leads and stage changes across two approved snapshots, preserving identifiers and verifying final records.",
    faqs: [{ question: "Can real-time streaming be included?", answer: "Streaming may be explored; readiness and operating requirements must be demonstrated." }, { question: "What are the lakehouse layers?", answer: "Bronze preserves raw inputs, Silver standardises and validates, and Gold prepares business-ready datasets." }],
    cardPaths: [], relatedPaths: ["/solutions/data-engineering-analytics", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Discuss a Data Engineering Pilot", secondaryCta: "Explore Data Engineering & Analytics"
  }),
  makeDetail({
    path: "/capabilities/cloud-engineering", parentPath: "/capabilities", template: "C", title: "Cloud Engineering",
    description: "Assess architecture, hosting, storage, networking and operational responsibilities before choosing the right deployment approach.",
    headline: "Design cloud environments around real workloads",
    intro: "Assess architecture, hosting, storage, networking and operational responsibilities before choosing the right deployment approach.",
    maturity: "developing", challenge: "Cloud adoption can add complexity if organisations underestimate dependencies, access controls, integration and operating costs.",
    overview: "Our cloud-engineering work combines existing hosting knowledge and developing cloud platform skills. We scope cloud, local and hybrid deployments based on technical constraints and validated capability.",
    keyCapabilities: ["Compute and storage architecture assessment", "Identity and access design", "Application hosting and integration planning", "Backup, monitoring and cloud-cost assessment"],
    process: "Review workload and data requirements; compare hosting and deployment options; map security and costs; validate in a test environment.",
    illustrative: "Illustrative scenario: an organisation could assess moving a selected reporting workload into a managed or hybrid environment.",
    faqs: [{ question: "Which cloud provider do you support?", answer: "Provider and region are confirmed per engagement, depending on demonstrated capability." }, { question: "Do you manage cloud operations?", answer: "Managed operations are defined in the agreed service scope." }],
    cardPaths: [], relatedPaths: ["/solutions/cloud-data-centre", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Discuss Cloud Architecture", secondaryCta: "Explore Cloud & Data Centre"
  }),
  makeDetail({
    path: "/capabilities/systems-integration", parentPath: "/capabilities", template: "C", title: "Systems Integration",
    description: "Reduce disconnected workflows by assessing how existing systems can exchange information safely and reliably.",
    headline: "Connect applications, data and infrastructure",
    intro: "Reduce disconnected workflows by assessing how existing systems can exchange information safely and reliably.",
    maturity: "assessment", challenge: "Applications built at different times may use incompatible interfaces, data definitions and access expectations.",
    overview: "Our systems integration approach maps operational boundaries and scopes APIs, databases, application interfaces and deployment requirements before implementation.",
    keyCapabilities: ["API and interface assessment", "Data mapping and integration design", "Web application and dashboard development assessment", "Testing, deployment and handover documentation"],
    process: "Map existing systems and interface owners; agree data contract and authorisation; build and test integration; document support and recovery.",
    illustrative: "Illustrative scenario: connect an approved enquiry form to a CRM with validation, lead assignment and failure-handling tests.",
    faqs: [{ question: "Can legacy systems be integrated?", answer: "Feasibility depends on access, formats and supported interfaces." }, { question: "Will integration require downtime?", answer: "Downtime and rollback are agreed during design and tested where possible." }],
    cardPaths: [], relatedPaths: ["/solutions/managed-it-security", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Discuss a Systems Integration Project", secondaryCta: "Request a Technical Discovery Meeting"
  }),
  makeDetail({
    path: "/capabilities/network-infrastructure", parentPath: "/capabilities", template: "C", title: "Network Infrastructure",
    description: "Explore network design, deployment, infrastructure connectivity and technical support arrangements for enterprise needs.",
    headline: "Infrastructure expertise from connectivity to hosting",
    intro: "Explore network design, deployment, infrastructure connectivity and technical support arrangements for enterprise needs.",
    maturity: "assessment", challenge: "Reliable enterprise services depend on the physical network, last-mile design, routing and operational processes.",
    overview: "This page outlines network, hosting and internet connectivity topics for assessment. Current services, coverage and performance require technical verification.",
    keyCapabilities: ["Metro fiber and enterprise access feasibility", "Private networking and inter-site topology design", "IP connectivity and routing assessment", "Monitoring and troubleshooting arrangements"],
    process: "Map sites and traffic requirements; assess route and equipment options; agree network design and contract; validate installed service.",
    illustrative: "Illustrative scenario: a company could assess connectivity between several offices and a hosted application environment.",
    faqs: [{ question: "Can you confirm coverage?", answer: "The network team checks each address." }, { question: "Can you share network performance figures?", answer: "Current figures and commitments are available only after technical and commercial approval." }],
    cardPaths: [], relatedPaths: ["/solutions/enterprise-connectivity", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a Network Design Review", secondaryCta: "Explore Enterprise Connectivity"
  }),
  makeDetail({
    path: "/capabilities/ai-innovation-lab", parentPath: "/capabilities", template: "C", title: "AI Innovation Lab",
    description: "Work with a defined business challenge, test an emerging technology and evaluate whether it is suitable for a future solution.",
    headline: "Explore emerging AI through controlled experimentation",
    intro: "Work with a defined business challenge, test an emerging technology and evaluate whether it is suitable for a future solution.",
    maturity: "research-prototype", challenge: "Emerging AI capabilities may not be reliable, cost-effective or ready for production in a particular organisation.",
    overview: "This page outlines a proposed route to experiment with agentic workflows, visual intelligence, edge AI and other emerging applications. Projects remain experimental until separately validated and accepted.",
    keyCapabilities: ["Agentic workflow and tool-use exploration", "Computer vision and visual inspection feasibility", "Edge and GPU performance testing", "Rapid prototypes with evaluation criteria and documented limitations"],
    process: "Agree a hypothesis and test dataset; define success and stop criteria; build a prototype; evaluate limitations and recommend whether to proceed.",
    illustrative: "Illustrative scenario: a team could assess a prototype that categorises approved documents or detects a defined visual feature in a controlled dataset.",
    faqs: [{ question: "Can I purchase production automation from the Lab?", answer: "Lab prototypes require separate validation and commercial acceptance." }, { question: "Are lab results guaranteed?", answer: "No. The purpose is to test feasibility and identify constraints." }],
    cardPaths: [], relatedPaths: ["/solutions/enterprise-ai", "/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Propose an Innovation Challenge", secondaryCta: "Discuss a Controlled AI Prototype"
  })
];

const resources = [
  makeDetail({
    path: "/resources/case-studies", parentPath: "/resources", template: "R", title: "Case Studies",
    description: "Explore verified project examples, defined problem statements and lessons from implementation as approved references become available.",
    headline: "See how technology challenges are approached",
    intro: "Explore verified project examples, defined problem statements and lessons from implementation as approved references become available.",
    maturity: "evidence-led", challenge: "Buyers need evidence of how a technology provider understands requirements, tests solutions and delivers value.",
    overview: "Projects are published only where the customer or internal owner authorises the reference and results can be substantiated. Ask about an approved example or a demonstration if no case is published.",
    keyCapabilities: ["Business challenge and project context", "Agreed scope and technical approach", "Verified results and lessons when available", "Clearly identified demonstration or pilot status"],
    process: "Validate facts, scope and permissions; prepare the case study; obtain technical, customer and business-development approval.",
    illustrative: "Request a relevant, approved project example or a demonstration so you can evaluate how an approach relates to your requirements.",
    faqs: [{ question: "Can you share customer references?", answer: "Available approved references can be discussed with the team." }, { question: "Are demonstrations case studies?", answer: "No. A demonstration or pilot is labelled separately from an accepted customer deployment." }],
    cardPaths: [], relatedPaths: ["/resources/solution-demonstrations", "/about/contact-us"],
    primaryCta: "Request a Relevant Reference", secondaryCta: "Explore Solution Demonstrations"
  }),
  makeDetail({
    path: "/resources/technology-insights", parentPath: "/resources", template: "R", title: "Technology Insights",
    description: "Read practical perspectives on technology choices, business use cases and the questions worth asking before implementation.",
    headline: "Understand enterprise AI, data and digital infrastructure",
    intro: "Read practical perspectives on technology choices, business use cases and the questions worth asking before implementation.",
    maturity: "editorial", challenge: "Decision-makers face complex terminology, competing solutions and rapidly changing developments.",
    overview: "This resource hub is intended to explain technology in practical business terms. Articles should reflect reviewed knowledge and distinguish general guidance from Myanmar World services.",
    keyCapabilities: ["Enterprise AI and private deployment considerations", "Data quality, governance and integration principles", "Hosting and connectivity decision criteria", "Continuity and technology investment planning"],
    process: "Publish articles after author and technical review; include a date, references where appropriate and a useful next step.",
    illustrative: "Editorial starting point: before deploying enterprise AI, identify the business task, approved sources, access rights and evaluation questions.",
    faqs: [{ question: "How often are articles updated?", answer: "Articles carry publication or revision dates; cadence is set by the content owner." }, { question: "Can I discuss a topic with your team?", answer: "Use the enquiry form to request a relevant discussion." }],
    cardPaths: [], relatedPaths: ["/solutions", "/about/contact-us"],
    primaryCta: "Ask a Technology Question", secondaryCta: "Explore Enterprise Solutions"
  }),
  makeDetail({
    path: "/resources/solution-demonstrations", parentPath: "/resources", template: "R", title: "Solution Demonstrations",
    description: "Request a focused demonstration based on your organisation's requirements and the features currently available for testing.",
    headline: "Evaluate the technology before deciding",
    intro: "Request a focused demonstration based on your organisation's requirements and the features currently available for testing.",
    maturity: "demo-led", challenge: "Technical descriptions alone may not establish whether a proposed solution fits an organisation's tasks and operating constraints.",
    overview: "A demonstration can use approved sample data and documented scenarios to show available functionality. Demonstrations are not guarantees of production performance.",
    keyCapabilities: ["Private AI model or workspace demonstration when validated", "Knowledge retrieval and source-reference demonstration", "Data pipeline pilot walkthrough when accepted", "Hosting or infrastructure consultation based on available services"],
    process: "Select an approved scenario; agree audience and data rules; show live functionality or approved recordings; record questions, gaps and next steps.",
    illustrative: "Illustrative scenario: request a Knowledge AI demonstration using authorised sample policies, with a discussion of accuracy, permissions and limitations.",
    faqs: [{ question: "Can we use our own documents?", answer: "Only after scoping, confidentiality and data-handling approval." }, { question: "Will a demonstration prove availability?", answer: "No. Production readiness requires separate acceptance and commercial terms." }],
    cardPaths: [], relatedPaths: ["/solutions", "/products/world-knowledge-ai", "/about/contact-us"],
    primaryCta: "Request a Solution Demo", secondaryCta: "Discuss Your Requirements"
  })
];

const company = [
  makeDetail({
    path: "/about/corporate-profile", parentPath: "/about", template: "A", title: "Corporate Profile",
    description: "Myanmar World Telecom is evolving its enterprise technology portfolio across connectivity, cloud, data engineering and AI.",
    headline: "Myanmar World: connecting infrastructure with enterprise intelligence",
    intro: "Myanmar World Telecom is evolving its enterprise technology portfolio across connectivity, cloud, data engineering and AI.",
    maturity: "corporate-review", challenge: "Organisations need a technology partner that understands existing infrastructure while evaluating opportunities presented by data and AI.",
    overview: "Our approach brings together network and infrastructure engineering with developing cloud, software, data and AI capabilities. We focus on understanding requirements, validating solutions and defining operating responsibilities.",
    keyCapabilities: ["Telecommunications and digital infrastructure foundation", "Enterprise solutions across hosting, connectivity and managed IT", "Developing AI and data engineering practice", "Cross-disciplinary engineering and business development"],
    process: "Understand the customer context; assess the solution; confirm delivery readiness and scope; implement and support according to agreed terms.",
    illustrative: "Illustrative scenario: an enterprise may begin with an infrastructure review and subsequently explore a targeted data or AI pilot.",
    faqs: [{ question: "Where are your services available?", answer: "Availability depends on location, selected service and technical assessment." }, { question: "How can we become a partner?", answer: "Contact the business-development team with a proposed area of collaboration." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Discuss a Business Partnership", secondaryCta: "Explore Our Solutions"
  }),
  makeDetail({
    path: "/about/infrastructure", parentPath: "/about", template: "A", title: "Infrastructure",
    description: "Explore the network, connectivity and hosting foundations behind Myanmar World's technology portfolio.",
    headline: "Digital infrastructure that supports enterprise solutions",
    intro: "Explore the network, connectivity and hosting foundations behind Myanmar World's technology portfolio.",
    maturity: "assessment", challenge: "Enterprise customers need transparency about infrastructure, dependencies, availability and service commitments.",
    overview: "This page outlines network and hosting topics for discussion. Requirements must be matched to approved technical specifications before any service is represented as available.",
    keyCapabilities: ["Metro fiber and access network capabilities, subject to confirmation", "Carrier-neutral hosting and co-location assessment", "Internet transit and IP connectivity planning", "Network and hosting support options"],
    process: "Review site, application and availability needs; provide approved specifications; agree scope and operating terms; coordinate deployment.",
    illustrative: "Illustrative scenario: a corporate customer could evaluate local hosting and network connectivity together to support business applications.",
    faqs: [{ question: "Can we visit your facilities?", answer: "Visits are subject to approval and facility access arrangements." }, { question: "How do I confirm infrastructure capacity?", answer: "Request an assessment and the relevant approved specifications." }],
    cardPaths: [], relatedPaths: ["/solutions/cloud-data-centre", "/capabilities/network-infrastructure", "/about/contact-us"],
    primaryCta: "Request an Infrastructure Review", secondaryCta: "Explore Cloud & Data Centre"
  }),
  makeDetail({
    path: "/about/engineering-teams", parentPath: "/about", template: "A", title: "Our Engineering Teams",
    description: "Work with teams spanning network engineering, infrastructure, integration, cloud, developing data engineering and AI.",
    headline: "Multidisciplinary engineering for enterprise technology projects",
    intro: "Work with teams spanning network engineering, infrastructure, integration, cloud, developing data engineering and AI.",
    maturity: "corporate-review", challenge: "Enterprise problems often cross several technical disciplines. Delivery requires coordination, evidence and defined ownership.",
    overview: "Teams assess challenges collaboratively and match each engagement to available skills, tested capabilities and agreed delivery responsibilities.",
    keyCapabilities: ["Network and infrastructure engineering", "Systems integration and application engineering", "Cloud and data engineering development", "AI engineering and controlled innovation"],
    process: "Business development frames the need; technical leads assess fit and scope; project owners define milestones and acceptance; support responsibility is agreed.",
    illustrative: "Illustrative scenario: a private knowledge assistant may require AI engineering, secure hosting, integration and network planning together.",
    faqs: [{ question: "Can we meet technical specialists?", answer: "The business-development team can arrange a discussion appropriate to your requirements." }, { question: "Are developing skills available for production delivery?", answer: "Only validated capabilities and agreed project scope are offered commercially." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities", "/about/contact-us"],
    primaryCta: "Meet a Solution Engineer", secondaryCta: "Explore Our Capabilities"
  }),
  makeDetail({
    path: "/about/careers", parentPath: "/about", template: "A", title: "Careers",
    description: "Explore opportunities to contribute to connectivity, cloud, data engineering, AI and business technology solutions as positions become available.",
    headline: "Build your career in enterprise technology",
    intro: "Explore opportunities to contribute to connectivity, cloud, data engineering, AI and business technology solutions as positions become available.",
    maturity: "corporate-review", challenge: "Technical careers require hands-on skills and the ability to understand business problems and collaborate responsibly.",
    overview: "Myanmar World aims to develop multidisciplinary technology talent through practical engineering work, responsible delivery and continued learning.",
    keyCapabilities: ["Network and infrastructure engineering roles where available", "Cloud, software and integration opportunities", "Data engineering and AI learning pathways as relevant", "Business development and support roles subject to vacancies"],
    process: "Review approved vacancy details; submit a relevant application through the approved HR channel; HR reviews skills and role fit.",
    illustrative: "Illustrative application: an applicant interested in data engineering could describe a relevant pipeline, project or portfolio and the role they seek.",
    faqs: [{ question: "Are positions currently available?", answer: "Only approved, current vacancy listings represent open roles." }, { question: "Can I submit an expression of interest?", answer: "A separate, approved HR application route is required before expressions of interest can be collected." }],
    cardPaths: [], relatedPaths: ["/capabilities", "/about/contact-us"],
    primaryCta: "View Current Opportunities", secondaryCta: "Submit an Expression of Interest"
  }),
  makeDetail({
    path: "/about/contact-us", parentPath: "/about", template: "A", title: "Contact Us",
    description: "Tell us about your business challenge or technology requirements so we can direct your enquiry to the appropriate team.",
    headline: "Talk to Myanmar World",
    intro: "Tell us about your business challenge or technology requirements so we can direct your enquiry to the appropriate team.",
    maturity: "corporate-review", challenge: "Customers need a clear way to reach the right service or engineering contact.",
    overview: "Whether you are exploring connectivity, hosting, managed IT, enterprise AI or data engineering, start with a short description of your organisation and requirements.",
    keyCapabilities: ["Request a technology assessment", "Discuss an available service or quotation", "Request a controlled demonstration", "Explore a business or technology partnership"],
    process: "Submit an enquiry with contact details and service interest; the team reviews and routes it to the relevant specialist.",
    illustrative: "Please do not include passwords, confidential documents, personal customer information or sensitive system details in your enquiry.",
    faqs: [{ question: "What information should I provide?", answer: "Your company, contact details, service interest and a brief non-sensitive description." }, { question: "How quickly will you respond?", answer: "The team will confirm the appropriate next step after reviewing your request." }],
    cardPaths: [], relatedPaths: ["/solutions", "/capabilities"],
    primaryCta: "Submit Your Enquiry", secondaryCta: "Request an Executive Technology Review"
  })
];

const landings = [
  makeLanding({
    path: "/solutions", title: "Solutions", headline: "Enterprise technology solutions for your next stage of growth",
    intro: "Choose a solution around a business requirement, from connectivity and hosting to developing AI and data capabilities. Start with a discussion of the outcomes, infrastructure and evidence your organisation needs.",
    description: "Enterprise technology solutions for your next stage of growth. Explore Myanmar World Telecom and discuss your requirements.",
    cards: solutions.map((page) => page.path), primaryCta: "Request an Executive Technology Review", secondaryCta: "Speak to a Solution Expert"
  }),
  makeLanding({
    path: "/products", title: "Products", headline: "Explore Myanmar World products and services",
    intro: "Explore named product pages for hosting, managed IT and enterprise AI concepts. Availability, specifications and pricing depend on configuration and approved commercial terms.",
    description: "Explore Myanmar World products and services. Discuss hosting, managed IT and AI requirements with our team.",
    cards: products.map((page) => page.path), primaryCta: "Discuss Product Requirements", secondaryCta: "Speak to a Solution Expert"
  }),
  makeLanding({
    path: "/industries", title: "Industries", headline: "Enterprise technology for different business environments",
    intro: "Every organisation faces a different combination of information, infrastructure and operational challenges. Explore illustrative scenarios and discuss what may be assessed for your sector.",
    description: "Explore enterprise technology scenarios for different industries and discuss your organisation's requirements.",
    cards: industries.map((page) => page.path), primaryCta: "Discuss an Industry Use Case", secondaryCta: "Speak to a Solution Expert"
  }),
  makeLanding({
    path: "/capabilities", title: "Our Capabilities", headline: "Engineering capabilities from infrastructure to intelligence",
    intro: "Explore the disciplines behind our enterprise technology work, including infrastructure, cloud, systems integration, data engineering and AI. Developing capabilities are presented through demonstrations, pilots or experimentation until commercial acceptance.",
    description: "Explore network, cloud, systems integration, data engineering and AI capabilities from Myanmar World Telecom.",
    cards: capabilities.map((page) => page.path), primaryCta: "Meet a Solution Engineer", secondaryCta: "Speak to a Solution Expert"
  }),
  makeLanding({
    path: "/resources", title: "Resources", headline: "Explore our technology expertise",
    intro: "Find approved project references, practical technology insights and opportunities to evaluate available solutions through a demonstration. Published references must be approved and substantiated.",
    description: "Find approved technology references, practical insights and opportunities to request a solution demonstration.",
    cards: resources.map((page) => page.path), primaryCta: "Request a Solution Demo", secondaryCta: "Speak to a Solution Expert"
  }),
  makeLanding({
    path: "/about", title: "About Us", headline: "Get to know Myanmar World Telecom",
    intro: "Myanmar World is developing a broader enterprise technology portfolio grounded in its telecommunications and infrastructure experience. Learn about our organisation, infrastructure and engineering disciplines.",
    description: "Myanmar World is developing an enterprise technology portfolio grounded in telecommunications and infrastructure experience.",
    cards: company.map((page) => page.path), primaryCta: "Contact Myanmar World", secondaryCta: "Speak to a Solution Expert"
  })
];

export const homePage = makeDetail({
  path: "/", template: "H", title: "Myanmar World Telecom",
  seoTitle: "Myanmar World Telecom – Enterprise AI, Data, Cloud & Connectivity",
  description: "Explore Myanmar World's enterprise AI, data engineering, cloud, hosting, connectivity and managed IT solutions. Discuss your technology needs.",
  headline: "Engineering the Intelligent Enterprise",
  intro: "Transform your business with enterprise AI, trusted data, scalable cloud and digital infrastructure. Explore technology options with a team that brings together infrastructure, engineering and solution design.",
  maturity: "staged-for-review",
  keyCapabilities: ["Enterprise AI — Your business knowledge, powered by AI.", "Data Engineering & Analytics — Turn fragmented data into trusted business intelligence.", "Cloud & Data Centre — A foundation for business applications.", "Enterprise Connectivity — Plan connections for people, locations and infrastructure.", "Managed IT & Security — Scope practical support and security priorities.", "Business Continuity — Prepare critical operations for disruption."],
  challenge: "Organisations need to understand the business problem, assess suitable technology and validate delivery capability before making a decision.",
  overview: "Explore connectivity, hosting and managed IT requirements. AI and data opportunities are assessed through demonstrations or scoped pilots; no customer outcomes or technical performance claims are implied.",
  illustrative: "Illustrative architecture: approved information can be connected to a knowledge retrieval workflow and an employee assistant for controlled evaluation.",
  faqs: [],
  cardPaths: [], relatedPaths: ["/about/corporate-profile", "/about/infrastructure"],
  primaryCta: "Request an Executive Technology Review", secondaryCta: "Explore Our Solutions"
});

export const pages: SitePage[] = [homePage, ...landings, ...solutions, ...products, ...industries, ...capabilities, ...resources, ...company];

const parsedPages = z.array(pageSchema).min(41).parse(pages);
const paths = new Set(parsedPages.map((page) => page.path));
if (paths.size !== parsedPages.length || parsedPages.length !== 41) {
  throw new Error("The staged content must contain exactly 41 pages with unique routes.");
}
for (const page of parsedPages) {
  for (const relatedPath of [...page.cardPaths, ...page.relatedPaths]) {
    if (!paths.has(relatedPath)) throw new Error(`Unknown related page ${relatedPath} on ${page.path}.`);
  }
}

export function getPage(path: string): SitePage | undefined {
  const normalised = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return parsedPages.find((page) => page.path === normalised);
}

export function getLandingFor(path: string): SitePage | undefined {
  const page = getPage(path);
  return page?.parentPath ? getPage(page.parentPath) : undefined;
}

export function getBreadcrumbs(page: SitePage): Array<{ title: string; path: string }> {
  const crumbs: Array<{ title: string; path: string }> = [];
  if (page.parentPath) {
    const parent = getPage(page.parentPath);
    if (parent) crumbs.push({ title: parent.title, path: parent.path });
  }
  crumbs.push({ title: page.title, path: page.path });
  return crumbs;
}

export const navigation = landings.map((landing) => ({
  title: landing.title === "Our Capabilities" ? "Our Capabilities" : landing.title,
  path: landing.path,
  children: landing.cardPaths.map((path) => {
    const child = getPage(path);
    if (!child) throw new Error(`Navigation destination ${path} is missing.`);
    return { title: child.title, path: child.path };
  })
}));

export const routeManifest = parsedPages.map(({ path, template, id, title, description, releaseState }) => ({
  path,
  template,
  contentId: id,
  title,
  status: releaseState,
  metadataComplete: Boolean(title && description),
  owner: "Unassigned — confirm with content governance",
  testResult: "Covered by route and content-model tests"
}));
