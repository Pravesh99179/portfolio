/*
 * Case studies are plain data. Add `blocks` to give an entry its own page;
 * entries without blocks show as short rows under "More work".
 * Covers and images go in /public/work/<slug>/ and are referenced as "/work/<slug>/file.webp".
 */

import type { TimelineRow } from "../components/Timeline";

export type Fact = { label: string; value: string };

export type Block =
  | { type: "text"; heading: string; body: string[] }
  | { type: "list"; heading: string; intro?: string; items: { title: string; body: string }[] }
  | { type: "sequence"; heading: string; intro?: string; steps: { label: string; title: string; body: string }[] }
  | { type: "timeline"; heading: string; intro?: string; rows: TimelineRow[]; caption?: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "video"; src: string; poster?: string; label: string; caption?: string };

export type CaseStudy = {
  slug: string;
  project: string;
  company: string;
  period: string;
  title: string;
  summary: string;
  facts: Fact[];
  href?: string;
  // Optional image for the study's plate page in the selected-work book, for example "/work/aftershoot-galleries/cover.webp".
  cover?: string;
  blocks?: Block[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "aftershoot-galleries",
    project: "Aftershoot Galleries",
    company: "Aftershoot",
    period: "2023 to now",
    title: "Turning photo delivery into a way to get paid",
    summary:
      "I designed and defined Aftershoot Galleries from 0→1, a gallery delivery and print monetization platform for photographers, as sole designer and de facto PM.",
    facts: [
      { label: "Role", value: "Sole designer, de facto PM" },
      { label: "Scope", value: "Reset twice by research" },
      { label: "Status", value: "Live at aftershoot.com" },
    ],
    href: "https://aftershoot.com",
    blocks: [
      {
        type: "video",
        src: "/work/aftershoot-galleries/galleries-overview.webm",
        poster: "/work/aftershoot-galleries/galleries-overview-poster.jpg",
        label: "Aftershoot Galleries product overview",
        caption: "A product overview of Aftershoot Galleries.",
      },
      {
        type: "text",
        heading: "The problem",
        body: [
          "Aftershoot helps photographers turn a shoot into finished work. Delivering that work to clients was treated as a hand-off: the job ended when the gallery link was sent.",
          "The question I set out to answer was whether delivery could become part of how photographers get paid, rather than the last step before they move on.",
        ],
      },
      {
        type: "text",
        heading: "My role",
        body: [
          "I was the only designer on Galleries from kickoff, and I also did the product management work: I ran the research, set and reset scope, and wrote the specs, PRDs, and decision documents that aligned engineering, leadership, and go-to-market.",
        ],
      },
      {
        type: "sequence",
        heading: "How the scope changed",
        intro: "The plan we launched was not the plan we started with. Each change came from what photographers told us.",
        steps: [
          { label: "Kickoff", title: "A basic gallery editor", body: "The first brief was a place to assemble and share galleries." },
          { label: "Research", title: "Teardowns, interviews, surveys", body: "Competitor teardowns, photographer interviews, and surveys showed what photographers actually needed from delivery." },
          { label: "Two resets", title: "From editor to monetization platform", body: "Findings reset scope twice, moving Galleries from a basic editor to a full print monetization platform." },
          { label: "Founders beta", title: "Tested with early photographers", body: "A Founders beta put the product in real workflows before public launch." },
          { label: "Launch", title: "Public launch, then ownership", body: "Galleries launched publicly. I was promoted to Product Designer 2 and now own its design post-launch." },
        ],
      },
      {
        type: "list",
        heading: "What shipped",
        items: [
          { title: "Gallery editor", body: "Where photographers assemble, arrange, and publish client galleries." },
          { title: "Face detection photo access", body: "AI face detection lets clients find the photos they appear in, instead of scrolling a whole event." },
          { title: "WHCC print lab integration", body: "Clients can order prints directly from a gallery, which turns delivery into revenue for the photographer." },
        ],
      },
      {
        type: "text",
        heading: "Outcome",
        body: [
          "Galleries is live at aftershoot.com. The print lab integration is what changed its role: delivery became a way to get paid, not just a hand-off.",
          "Leading Galleries from 0→1 through its Founders beta and public launch led to my promotion from Product Designer 1 to Product Designer 2.",
        ],
      },
    ],
  },
  {
    slug: "profile-versioning",
    project: "Profile versioning",
    company: "Aftershoot",
    period: "2023 to 2026",
    title: "Giving photographers a way back to the AI profile that worked",
    summary:
      "I designed a concept for versioning Custom AI Profiles in Aftershoot, so photographers can compare past versions of their editing model and roll back when a retrain makes it worse.",
    facts: [
      { label: "Role", value: "Product designer" },
      { label: "Scope", value: "Research to high-fidelity concept" },
      { label: "Status", value: "Concept, written up on Medium" },
    ],
    href: "https://medium.com/design-bootcamp/empowering-users-with-control-designing-the-profile-versioning-feature-for-aftershoot-conceptual-84c0165c8e44",
    blocks: [
      {
        type: "text",
        heading: "The context",
        body: [
          "Aftershoot uses AI to take the repetitive work of culling and editing off photographers' plates. Its Custom AI Profile learns a photographer's editing style from their past Lightroom Classic or Capture One catalogs, and keeps learning as they upload more.",
          "That learning only went one way. Each retrain replaced the profile, and there was no way back if the new one edited worse than the old one.",
        ],
      },
      {
        type: "list",
        heading: "Listening to users",
        intro:
          "While reviewing feedback with my manager, we kept seeing the same request in support tickets: photographers wanted to undo a profile update that hadn't gone the way they expected.",
        items: [
          { title: "Undo a retrain", body: "“Is there a way to undo changes from yesterday? Or do I have to make a new profile if the current one is worse?”" },
          { title: "Unclear results", body: "“I do not see any changes using my profile, still too yellow skin tones.”" },
          { title: "Unclear controls", body: "“Does the ‘edit again’ button undo the most recent edit?”" },
          { title: "Wrong training data", body: "“Help! Can I undo an edit of a catalog? I must’ve accidentally selected the wrong albums…”" },
        ],
      },
      {
        type: "text",
        heading: "The problem",
        body: [
          "The common thread was control. Photographers had no way to reverse an unintended change to the model they rely on for every edit.",
          "We framed it from the user's side: “I’m stuck with the current profile version and can’t go back to a previous one that worked better for me.” Our hypothesis was that letting users switch to an older version, and retrain from there with a new dataset, would keep profiles in step with how their style actually evolves.",
        ],
      },
      {
        type: "list",
        heading: "The proposed solution",
        intro: "A versioning system for Custom AI Profiles, built around two jobs.",
        items: [
          { title: "View and compare versions", body: "See every version of a profile side by side and choose the one that fits, which makes an opaque model more transparent." },
          { title: "Roll back in one step", body: "Restore an earlier version directly, instead of rebuilding a profile from scratch or writing to support." },
        ],
      },
      {
        type: "list",
        heading: "Design decisions",
        intro:
          "I mapped the user flow and took it to high-fidelity screens inside the existing Aftershoot UI, including explorations of a graph showing how slider values changed across versions. Each version card answers what changed and why.",
        items: [
          { title: "Date updated", body: "When this version was created or last modified." },
          { title: "Data sources", body: "Which catalogs trained this version, so a bad import is easy to spot." },
          { title: "Training photos", body: "How many photos went into this version." },
        ],
      },
      {
        type: "list",
        heading: "Version states",
        intro: "Training takes time and can fail, so every version shows where it stands.",
        items: [
          { title: "Active", body: "The version currently used for editing." },
          { title: "Training", body: "A new version is being trained." },
          { title: "Completed", body: "Training has finished and the version is ready to use." },
          { title: "Staging", body: "Training is underway but hasn't met the criteria needed to become usable yet." },
          { title: "Error", body: "Something went wrong while creating the version." },
        ],
      },
      {
        type: "text",
        heading: "Working through edge cases with engineering",
        body: [
          "I worked with the development team on how versioning would fit Aftershoot's existing architecture, so no error state or edge case went undesigned.",
          "The most consequential one was branching. Editing an older version permanently deletes every version after it, so that action gets an explicit warning with a clear way to back out. We also designed error dialogs for Smart Preview failures and for problems during staging.",
        ],
      },
      {
        type: "list",
        heading: "How success would be measured",
        intro: "This was a concept, so these are the signals I proposed to track rather than results.",
        items: [
          { title: "Adoption", body: "How often users open versioning, and how many versions each user creates." },
          { title: "Support load", body: "The reduction in tickets asking to undo or revert a profile." },
          { title: "Satisfaction and retention", body: "Satisfaction scores, retention, and churn among Custom AI Profile users." },
        ],
      },
      {
        type: "text",
        heading: "What I learned",
        body: [
          "Giving users control over an AI model is only half the job; they also need to understand what each version did. Clear in-product explanation matters as much as the rollback itself.",
          "A feature like this improves through iteration, and regular feedback from photographers is what keeps it aligned with how they actually work.",
        ],
      },
    ],
  },
  {
    slug: "one-click-cull-edit",
    project: "One Click Cull & Edit",
    company: "Aftershoot",
    period: "2023 to 2026",
    title: "Culling and editing a whole shoot in one action",
    summary:
      "I designed One Click Cull & Edit, which lets photographers set their culling and editing preferences once and run both steps in a single flow instead of two separate jobs.",
    facts: [
      { label: "Role", value: "Product designer" },
      { label: "Scope", value: "Workflow and preferences flow" },
      { label: "Status", value: "Live in Aftershoot" },
    ],
    blocks: [
      {
        type: "text",
        heading: "The problem",
        body: [
          "After a shoot, the slowest part of a photographer's work is post-production: culling down to the best images, then editing them. In Aftershoot these were two separate tasks, and a photographer had to step in between them to start the second.",
          "That hand-off added time and complexity to every shoot, and it was a recurring source of frustration.",
        ],
      },
      {
        type: "text",
        heading: "Who it's for",
        body: [
          "I framed the problem around Elena, a persona for a professional wedding photographer. She spent hours configuring culling and editing for each shoot, and wanted to start both with one action so she could spend that time on the creative side of her work.",
        ],
      },
      {
        type: "sequence",
        heading: "From two jobs to one flow",
        intro: "The feature collapses the hand-off into a single setup step.",
        steps: [
          { label: "Before", title: "Cull, wait, then edit", body: "Photographers ran culling, came back when it finished, and set up editing as a second task." },
          { label: "Set up", title: "Preferences for both, up front", body: "A combined preferences screen captures how the photographer wants to cull and how they want to edit." },
          { label: "One click", title: "Both steps queued together", body: "A single action starts culling and hands the selected images straight into editing." },
        ],
      },
      {
        type: "list",
        heading: "What it changes",
        items: [
          { title: "Time back", body: "No more switching between culling and editing; one click sets the whole process in motion." },
          { title: "Less friction", body: "A simpler flow from selection to editing, whether it's a high-volume wedding or a small editorial job." },
          { title: "Still the photographer's workflow", body: "Culling and editing preferences are set upfront, so the automated run follows each photographer's own way of working." },
        ],
      },
      {
        type: "list",
        heading: "What's next",
        items: [
          { title: "AI masking and cropping", body: "More advanced automated cropping and masking, so more of the edit happens in the same run." },
          { title: "Complex shoots", body: "Support for setups like multi-camera shoots, with more granular controls." },
        ],
      },
    ],
  },
  {
    slug: "aftershoot-landing-pages",
    project: "Marketing landing pages",
    company: "Aftershoot",
    period: "2023 to 2026",
    title: "Marketing landing pages",
    summary: "High-converting landing pages, pitch decks, in-app banners, and launch creative that grew signups.",
    facts: [],
  },
  {
    slug: "razorpay-website",
    project: "Razorpay website",
    company: "Razorpay",
    period: "2023",
    title: "Razorpay website and brand",
    summary: "New website UI in Figma, landing pages in Unbounce, the monthly newsletter, and five brand case studies.",
    facts: [],
  },
  {
    slug: "avalara-accessibility",
    project: "Accessibility audit",
    company: "Avalara",
    period: "2022",
    title: "WCAG accessibility audit",
    summary: "Audited the site against WCAG 2.0, ran empathy mapping workshops, and cross-browser QA before launch.",
    facts: [],
  },
];

export const featured = caseStudies.filter((c) => c.blocks);
export const moreWork = caseStudies.filter((c) => !c.blocks);
export const findCaseStudy = (slug?: string) => featured.find((c) => c.slug === slug);
