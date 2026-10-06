import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { Hero } from "./components/studio/Hero";
import { WorkStory } from "./components/studio/WorkStory";
import { ServiceExplorer } from "./components/studio/ServiceExplorer";
import { EngineeringExplorer } from "./components/studio/EngineeringExplorer";
import { BriefBuilder } from "./components/studio/BriefBuilder";
import { projects } from "./lib/studio";

const selectedWork = [
  "spatial-engine",
  "guild",
  "oppy",
].map((slug) => projects.find((project) => project.slug === slug)!);

const faqs = [
  { question: "What can we build together?", answer: "A web or mobile product, an AI workflow, a spatial experience, or an interface improvement. We define the work around the problem, your current systems, and the outcome you need." },
  { question: "How do we define the scope?", answer: "We agree the core workflows, deliverables, integrations, access, and acceptance criteria before work begins. Larger products can be split into separately scoped releases." },
  { question: "Can you work with an existing product or team?", answer: "Yes. We can modernize an interface, improve performance, add an AI workflow, or build a spatial experience around an existing product. The work is scoped against your current systems and integration requirements." },
  { question: "How will we review progress?", answer: "We share working previews so you can review behavior and direction. Review milestones and acceptance criteria are agreed during scoping, with remote, asynchronous communication from Bengaluru." },
  { question: "What happens at handover?", answer: "The agreed source code, repositories, deployment configuration, documentation, and applicable master 3D assets are handed over under the project terms. You can continue with your own team." },
  { question: "What support follows delivery?", answer: "Projects include a technical defect warranty. Further development can be scoped separately or through an ongoing engineering engagement. The agreed project terms define the coverage." },
];

const milestones = [
  {
    name: "Agree the scope.",
    phase: "BRIEF",
    description:
      "A clear problem. An achievable scope. Shared acceptance criteria.",
    detail:
      "We define the deliverables, architecture, integrations, access, and review points before kickoff.",
  },
  {
    name: "Make it work.",
    phase: "BUILD",
    description:
      "A working preview of the core experience, ready for your review.",
    detail:
      "The core flows take shape in a working environment so you can review behavior and direction.",
  },
  {
    name: "Connect the pieces.",
    phase: "REFINE",
    description:
      "Agreed workflows and integrations, tested together as a system.",
    detail:
      "We integrate the agreed tools and data, verify the product against the acceptance criteria, and address review feedback within scope.",
  },
  {
    name: "Put it in your hands.",
    phase: "LAUNCH",
    description: "Production delivery, documentation, and source handover.",
    detail:
      "Final delivery includes the agreed source code, deployment configuration, documentation, and applicable master assets. Handover and support follow the project terms.",
  },
];

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <section className="work-section section" id="work">
        <div className="section-heading container" data-reveal>
          <div>
            <span className="eyebrow section-kicker">
              <span>01</span> SELECTED WORK
            </span>
            <h2>
              Products, tools, and systems we’ve built<span className="accent">.</span>
            </h2>
          </div>
          <div className="section-heading-aside">
            <p>
              Explore the problem, our approach, and the evidence behind each
              project.
            </p>
            <Link className="text-link" href="/work">
              Explore all projects <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <WorkStory projects={selectedWork} />
      </section>
      <section className="services-section section" id="services">
        <div className="container">
          <div className="section-heading" data-reveal>
            <div>
              <span className="eyebrow section-kicker">
                <span>02</span> WHAT WE DO
              </span>
              <h2>
                Four disciplines. One engineering team<span className="accent">.</span>
              </h2>
            </div>
            <div className="section-heading-aside">
              <p>
                Product engineering, AI workflows, spatial 3D, and interface
                design—scoped around what you need to build.
              </p>
            </div>
          </div>
          <ServiceExplorer showPricing={false} />
        </div>
      </section>
      <section className="process-section section container" id="process">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow section-kicker">
              <span>03</span> HOW WE BUILD
            </span>
            <h2>
              From agreed scope to source handover<span className="accent">.</span>
            </h2>
          </div>
          <div className="section-heading-aside">
            <p>
              Agree the deliverables, review working previews, and receive the
              source and documentation at handover.
            </p>
          </div>
        </div>
        <div className="process-grid">
          {milestones.map((milestone, index) => (
            <article className="milestone" key={milestone.name} data-reveal>
              <details open={index === 0}>
                <summary>
                  <span className="milestone-top">
                    0{index + 1} / {milestone.phase}
                  </span>
                  <h3>{milestone.name}</h3>
                  <Plus size={14} aria-hidden="true" />
                </summary>
                <p className="milestone-description">{milestone.description}</p>
                <p>{milestone.detail}</p>
              </details>
            </article>
          ))}
        </div>
        <div className="process-note">
          <span className="small-square" />
          <p>Scope, review milestones, and handover are agreed before work begins.</p>
        </div>
      </section>
      <section className="engineering-section section">
        <div className="container">
          <div className="section-heading" data-reveal>
            <div>
              <span className="eyebrow section-kicker">
                <span>04</span> UNDER THE SURFACE
              </span>
              <h2>
                Inside the engineering<span className="accent">.</span>
              </h2>
            </div>
            <div className="section-heading-aside">
              <p>
                Explore how the interface, APIs, data, and deployment fit
                together.
              </p>
            </div>
          </div>
          <EngineeringExplorer />
        </div>
      </section>
      <section className="studio-section section" id="studio">
        <div className="container studio-grid">
          <div data-reveal>
            <span className="eyebrow section-kicker">
              <span>05</span> THE COLLECTIVE
            </span>
            <div className="studio-sanskrit" lang="sa">
              अन्वय
            </div>
            <div className="studio-definition">
              anvaya / connection, continuity, systematic order
            </div>
          </div>
          <div data-reveal>
            <h2>
              An engineering collective in Bengaluru<span className="accent">.</span>
            </h2>
            <p>
              Our collective brings specialists in full-stack systems, AI
              infrastructure, spatial 3D, and robotics into the same project.
              We work remotely with founders and teams across the world.
            </p>
            <p>
              अन्वय means connection, continuity, and systematic order. It
              reflects how we bring the disciplines a project needs into a
              shared plan, from the first scope to the final handover.
            </p>
            <div className="studio-mantra">
              <span>Learn.</span>
              <ArrowRight size={16} aria-hidden="true" />
              <span>Build.</span>
              <ArrowRight size={16} aria-hidden="true" />
              <span>Ship.</span>
              <ArrowRight size={16} aria-hidden="true" />
              <span>Sell.</span>
            </div>
            <span className="eyebrow studio-global">
              BENGALURU, INDIA · WORKING GLOBALLY
            </span>
            <Link href="/project" className="studio-circle">
              Start a project{" "}
              <ArrowUpRight size={19} strokeWidth={1} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className="faq-section section container" id="faq">
        <div className="faq-layout">
          <div data-reveal>
            <span className="eyebrow section-kicker">
              <span>06</span> GOOD QUESTIONS
            </span>
            <h2>
              Working with Anvaya<span className="accent">.</span>
            </h2>
            <p>
              The practical details of working with Anvaya.
            </p>
          </div>
          <div className="faq-list" data-reveal>
            {faqs.map((faq, index) => (
              <details className="faq-item" key={faq.question}>
                <summary>
                  <span className="faq-index">0{index + 1}</span>
                  <span>{faq.question}</span>
                  <Plus size={19} strokeWidth={1.5} aria-hidden="true" />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="project-section section" id="project">
        <div className="container">
          <div className="section-heading" data-reveal>
            <div>
              <span className="eyebrow section-kicker">
                <span>07</span> YOUR PROJECT
              </span>
              <h2>
                Prepare your project brief<span className="accent">.</span>
              </h2>
            </div>
            <div className="section-heading-aside">
              <p>
                Outline your project, current context, and timeline. Prepare a brief you
                can copy or download; nothing is sent from this site.
              </p>
            </div>
          </div>
          <BriefBuilder showPricing={false} />
        </div>
      </section>
    </main>
  );
}
