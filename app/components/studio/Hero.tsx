import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, ArrowRight } from "lucide-react";
import styles from "./Hero.module.css";

const solutions = [
  { id: "product", name: "Product engineering", solution: "Build a web or mobile product, from interface to backend and deployment." },
  { id: "automation", name: "AI workflows", solution: "Connect tools and documents to automate a defined operational task." },
  { id: "spatial", name: "Spatial 3D", solution: "Help people explore spaces, configure products, and understand what they’re seeing." },
  { id: "interface", name: "Interface design", solution: "Improve an existing product’s usability and frontend performance." },
];

const strengths = [
  { title: "The disciplines, together", text: "Product, AI, spatial, and interface specialists work around one agreed project scope." },
  { title: "Built around your context", text: "Your existing product, tools, data, and constraints shape the solution." },
  { title: "Work you can review", text: "Working previews make progress visible. Agreed deliverables guide review and handover." },
];

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading" data-cinematic-hero>
      <div className={`${styles.content} container`}>
        <div className={styles.overview}>
          <div className={styles.statement}>
            <div className={styles.overline}>
              <span className={styles.indic} lang="sa">अन्वय</span>
              <span>ENGINEERING COLLECTIVE</span>
            </div>
            <h1 id="hero-heading" className={styles.headline}>
              <span className={styles.line} data-hero-word>Engineering,</span>{" "}
              <span className={styles.line} data-hero-word>connected.</span>
            </h1>
            <p className={styles.introduction}>
              We help founders and CTOs build software, connect AI workflows,
              bring spaces into the browser, and improve interfaces.
            </p>
            <div className={styles.actions}>
              <Link href="/project" className={styles.primary}>
                Start a project <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link href="#work" className={styles.secondary}>
                Explore our work <ArrowDown size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.artwork}>
              <Image
                src="/art/anvaya-connectors-editorial.webp"
                alt=""
                width={1190}
                height={595}
                sizes="(max-width: 800px) calc(100vw - 40px), (max-width: 1440px) 44vw, 595px"
                loading="eager"
                data-hero-image
              />
            </div>
          </div>
          <div className={styles.services} aria-labelledby="hero-services">
            <h2 id="hero-services" className={styles.label}>Services & solutions</h2>
            <div className={styles.solutionGrid}>
              {solutions.map((service, index) => (
                <Link key={service.id} href={`/services/${service.id}`} className={styles.solution}>
                  <span className={styles.serviceNumber} aria-hidden="true">0{index + 1}</span>
                  <div>
                  <div className={styles.solutionHeading}>
                    <h3>{service.name}</h3>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </div>
                  <p>{service.solution}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.expectations} aria-labelledby="hero-expectations">
          <h2 id="hero-expectations" className={styles.label}>What to expect</h2>
          <ol>
            {["A clear, agreed scope", "Working previews and reviews", "Source and documentation at handover"].map((step, index) => (
              <li key={step}>
                <span className={styles.stepNumber} aria-hidden="true">0{index + 1}</span>
                <span>{step}</span>
                {index < 2 && <ArrowRight size={16} aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.strengths} aria-labelledby="hero-strengths">
          <h2 id="hero-strengths" className={styles.label}>Why choose Anvaya</h2>
          <div className={styles.strengthGrid}>
            {strengths.map((strength) => (
              <div key={strength.title}>
                <h3>{strength.title}</h3>
                <p>{strength.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
