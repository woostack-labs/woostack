import { useRef, useState, type KeyboardEvent } from "react";
import styles from "./home.module.css";

const steps = [
  {
    name: "Scope",
    number: "01 / STEWARD",
    status: "Asks if unclear",
    title: "Turn the idea into an issue.",
    copy: "Steward checks for duplicates and writes down what must be true when the work is done. If a product choice is still open, it asks you first.",
    also: "acme/api: a fix is in review",
  },
  {
    name: "Build",
    number: "02 / ENGINEER",
    status: "Own worktree",
    title: "Build the change and get CI passing.",
    copy: "Engineer starts a worker in its own worktree and stays with the pull request until checks pass. Then it hands the pull request to Reviewer.",
    also: "acme/api: the fix is merged",
  },
  {
    name: "Review",
    number: "03 / REVIEWER",
    status: "Can send it back",
    title: "Review the diff.",
    copy: "Reviewer reviews one exact commit and sends anything that needs fixing back to Engineer. If the code changes, it reviews the new commit.",
    also: "acme/docs: a new page is being built",
  },
  {
    name: "Merge",
    number: "04 / GATEKEEPER",
    status: "Low risk only",
    title: "Decide whether it can merge.",
    copy: "Gatekeeper judges what could go wrong. It merges low-risk changes if you've allowed that, and brings you the rest.",
    also: "acme/api: the fix is live",
  },
  {
    name: "Watch",
    number: "05 / SENTINEL",
    status: "Acts on failure",
    title: "Monitor the deploy.",
    copy: "If the deploy fails, Sentinel finds the cause and files an issue with the evidence. The fix goes through the same steps.",
    also: "acme/docs: the new page is in review",
  },
];

export function Workflow() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = steps[selected];

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % steps.length;
        break;
      case "ArrowLeft":
        next = (index + steps.length - 1) % steps.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = steps.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={styles.workbench}>
      <div className={styles.workbenchHeader}>
        <code>acme/app</code>
        <span className={styles.status}>Example</span>
      </div>
      <blockquote>“Add CSV export to the reports page.”</blockquote>
      <div role="tablist" aria-label="Follow one change through the bots" className={styles.tabs}>
        {steps.map((item, index) => (
          <button
            key={item.name}
            ref={(node) => {
              tabs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`workflow-tab-${index}`}
            aria-controls="workflow-panel"
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div
        id="workflow-panel"
        role="tabpanel"
        aria-labelledby={`workflow-tab-${selected}`}
        tabIndex={0}
        className={styles.panel}
      >
        <div className={styles.stepLabel}>
          <span>{step.number}</span>
          <span className={`${styles.status} ${styles.neutral}`}>{step.status}</span>
        </div>
        <h3>{step.title}</h3>
        <p>{step.copy}</p>
        <div className={styles.record}>
          <span>Also</span>
          <code>{step.also}</code>
        </div>
      </div>
      <p className={styles.note}>Illustration only. No bots run on this page.</p>
    </div>
  );
}
