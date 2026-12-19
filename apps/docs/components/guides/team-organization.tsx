import { Connectors, Diagram, Label, Node } from "../diagram";
import styles from "./team-organization.module.css";

const coreDescription =
  "Work moves from Steward to Engineer to Reviewer to Gatekeeper to Sentinel. Steward files and sizes issues and hands small, settled ones to Engineer. Engineer has workers implement them and hands ready pull requests to Reviewer. Reviewer posts a comment review at the exact head commit, sends findings back to Engineer, and hands clean pull requests to Gatekeeper. Gatekeeper merges low-risk pull requests your policy allows. Sentinel watches production deploys and hands bounded fixes back to Engineer. Steward, Gatekeeper, and Sentinel raise owner decision gates as Needs you items for scope, high-risk merges, and incidents outside policy.";

const optionalDescription =
  "Optional relationships, not automatic handoffs: Designer shares UI prototypes and critique with Engineer on request. Copywriter provides product copy to Engineer on request, for Engineer to implement after owner approval. Copywriter can also share drafts with Designer to try in context. Team activity across all five delivery roles is read-only input to Observer. Observer sends findings and proposed fixes to the owner, who decides what to act on. The responsible bot makes approved fixes, and pull requests do not wait for Observer.";

export function TeamOrganization() {
  const id = "team-organization";
  return (
    <Diagram
      id={id}
      title="Agent team pipeline"
      height={510}
      scrollClassName={styles.scrollRegion}
      description={`${coreDescription} ${optionalDescription}`}
      caption={
        <>
          Solid arrows are handoffs. Dashed lines are owner decision gates: Needs you items with a
          recommended choice. Findings from Reviewer and fixes from Sentinel are the only backward
          handoffs.
          <p className={`${styles.key} mt-2 flex items-baseline gap-2`}>
            <svg
              className="flex-none overflow-visible"
              width="34"
              height="12"
              viewBox="0 0 34 12"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M 1 6 H 32" className={styles.route} />
              <path d="M 24 1.75 L 32 6 L 24 10.25" className={styles.chevron} />
            </svg>
            <span>
              Dotted arrows with open heads show optional input or observation, not automatic
              handoffs.
            </span>
          </p>
        </>
      }
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="5 4"
        strokeLinejoin="round"
      >
        <path d="M 78 108 H 682" />
        <path d="M 380 108 V 78" markerEnd={`url(#${id}-arrow)`} />
        <path d="M 78 108 V 148" markerEnd={`url(#${id}-arrow)`} />
        <path d="M 531 108 V 148" markerEnd={`url(#${id}-arrow)`} />
        <path d="M 682 108 V 148" markerEnd={`url(#${id}-arrow)`} />
      </g>
      <Connectors id={id}>
        <path d="M 140 183 H 165" />
        <path d="M 291 183 H 316" />
        <path d="M 442 183 H 467" />
        <path d="M 593 183 H 618" />
        <path d="M 380 216 V 240 H 247 V 218" />
        <path d="M 682 216 V 272 H 211 V 218" />
      </Connectors>
      <Label x={380} y={98}>
        Needs you
      </Label>
      <Label x={78} y={133}>
        Scope
      </Label>
      <Label x={531} y={133}>
        High-risk merge
      </Label>
      <Label x={682} y={133}>
        Incident
      </Label>
      <Label x={314} y={244}>
        Findings
      </Label>
      <Label x={531} y={276}>
        Fix handoff
      </Label>
      <Node x={280} y={10} title="Owner" lines={["Requests and decisions"]} accent />
      <Node x={16} y={150} width={124} title="Steward" lines={["Intake and sizing"]} />
      <Node x={167} y={150} width={124} title="Engineer" lines={["Workers and PRs"]} />
      <Node x={318} y={150} width={124} title="Reviewer" lines={["Code review"]} />
      <Node x={469} y={150} width={124} title="Gatekeeper" lines={["Risk and merge"]} />
      <Node x={620} y={150} width={124} title="Sentinel" lines={["Deploy watch"]} />
      <OptionalRelationships markerId={`${id}-optional-arrow`} />
    </Diagram>
  );
}

function OptionalRelationships({ markerId }: { markerId: string }) {
  return (
    <g className={styles.band} aria-hidden="true">
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 12"
          refX="9"
          refY="6"
          markerWidth="10"
          markerHeight="12"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path d="M 1 1.75 L 9 6 L 1 10.25" className={styles.chevron} />
        </marker>
      </defs>
      {/* Span all five core roles, leaving a single gap for the two Engineer inputs. */}
      <path d="M 16 298 V 308 H 169 M 204 308 H 744 V 298" fill="none" className={styles.scope} />
      <text
        x="510"
        y="312"
        textAnchor="middle"
        fontSize="15"
        fontWeight="600"
        className={`fill-fd-foreground ${styles.scopeLabel}`}
      >
        Team activity (all five roles)
      </text>

      <g markerEnd={`url(#${markerId})`}>
        <path className={styles.route} d="M 77 402 V 372 H 178 V 218" />
        <path className={styles.route} d="M 276 402 V 384 H 195 V 218" />
        <path className={styles.route} d="M 216 450 H 140" />
        <path className={styles.route} d="M 662 308 V 400" />
        <path className={styles.route} d="M 734 435 H 753 V 42 H 482" />
      </g>

      <g className={styles.label} fontSize="14">
        <text x="87" y="331">
          Prototypes
          <tspan x="87" dy="17">
            and critique
          </tspan>
          <tspan x="87" dy="17">
            on request
          </tspan>
        </text>
        <text x="208" y="347">
          Product copy
          <tspan x="208" dy="17">
            on request
          </tspan>
        </text>
        <text x="177" y="415" textAnchor="middle">
          Try drafts
          <tspan x="177" dy="17">
            in context
          </tspan>
        </text>
        <text x="650" y="361" textAnchor="end">
          Read-only
        </text>
        <text x="620" y="30" textAnchor="middle">
          Findings and proposed fixes
        </text>
      </g>

      <OptionalNode x={16} width={122} title="Designer" detail="UI/UX design" />
      <OptionalNode x={216} width={120} title="Copywriter" detail="Product copy" />
      <OptionalNode x={590} width={144} title="Observer" detail="Operational review" />
      <text x="662" y="490" textAnchor="middle" fontSize="14" className="fill-fd-muted-foreground">
        Owner decides
      </text>
    </g>
  );
}

function OptionalNode({
  x,
  width,
  title,
  detail,
}: {
  x: number;
  width: number;
  title: string;
  detail: string;
}) {
  return (
    <g transform={`translate(${x} 402)`}>
      <rect width={width} height="66" rx="6" className={`fill-fd-card ${styles.outline}`} />
      <text
        x={width / 2}
        y="27"
        textAnchor="middle"
        fontSize="15"
        fontWeight="600"
        className="fill-fd-foreground"
      >
        {title}
      </text>
      <text
        x={width / 2}
        y="48"
        textAnchor="middle"
        fontSize="13"
        className="fill-fd-muted-foreground"
      >
        {detail}
      </text>
    </g>
  );
}
