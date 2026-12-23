import { ArrowRight } from "lucide-react";
import { Brand, WMark } from "@/components/brand";
import { Workflow } from "./workflow";
import styles from "./home.module.css";

export function HomePage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="main-content">
        <div className={styles.heroText}>
          <h1 id="main-content" tabIndex={-1}>
            Ship several
            <br />
            <em>
              projects
              <br />
              at once.
            </em>
          </h1>
          <p className={styles.intro}>
            WooStack shows you how to run a software factory: a team of persistent bots that takes
            each idea from planning through deployment and monitoring. They work on your projects in
            parallel and hand work straight to each other, so it waits for you only when they need
            your decision or help. You bring the tool that runs them.
          </p>
          <div className={styles.actions}>
            <a href="/docs/setup" className={`${styles.button} ${styles.primary}`}>
              Set up your factory <ArrowRight aria-hidden="true" size={18} />
            </a>
            <a href="/docs" className={`${styles.button} ${styles.secondary}`}>
              See how it works <ArrowRight aria-hidden="true" size={18} />
            </a>
          </div>
        </div>
        <div className={styles.construction} aria-hidden="true">
          <div className={styles.grid} />
          <span className={`${styles.cross} ${styles.tl}`} />
          <span className={`${styles.cross} ${styles.tr}`} />
          <span className={`${styles.cross} ${styles.bl}`} />
          <span className={`${styles.cross} ${styles.br}`} />
          <WMark className={styles.mark} />
        </div>
      </section>
      <div className={styles.install}>
        <div>
          <span className={styles.installLabel}>Install the skills the bots use</span>
          <code>pnpx skills add woostack-labs/woostack</code>
        </div>
        <p>
          They also work without the bots.
          <br />
          <a href="/docs/skills">Browse the skills</a> or see the{" "}
          <a href="/docs/recommended-stack">recommended stack</a>.
        </p>
      </div>
      <section className={styles.workflow} id="workflow" aria-labelledby="workflow-title">
        <div className={styles.workflowIntro}>
          <h2 id="workflow-title">
            From idea to
            <br />
            monitored deploy
          </h2>
          <p>
            Several projects can be at different stages at the same time. In each one, the bot that
            writes a change isn't the one that reviews or merges it.
          </p>
          <p className={styles.muted}>
            At first, Gatekeeper asks you about every merge. Once you trust its calls, you can let
            it merge low-risk changes. Security changes, migrations and releases still come to you.
          </p>
          <a className={styles.textLink} href="/docs/roles">
            See what each bot owns <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
        <Workflow />
      </section>
      <footer className={styles.footer}>
        <a href="/" aria-label="WooStack home">
          <Brand />
        </a>
        <nav aria-label="Footer">
          <a href="/docs">Documentation</a>
          <a href="https://github.com/woostack-labs/woostack">GitHub</a>
        </nav>
      </footer>
    </div>
  );
}
