import type { ReactNode } from "react";
import { Connectors, Diagram, Group, Label, Node } from "./diagram";

// Dashed lines mark questions, events and feedback; solid lines move work.
function Dashed({ id, children }: { id: string; children: ReactNode }) {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="5 4"
      strokeLinejoin="round"
      markerEnd={`url(#${id}-arrow)`}
    >
      {children}
    </g>
  );
}

export function FactoryLoop({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="From request to monitored deploy"
      height={436}
      description="You send a request to Steward. Steward writes the issue and hands it to Engineer, or to Designer first when people will see something new. Designer and Copywriter settle layout and words together, and Designer hands the approved prototype to Engineer. Engineer has workers build it and hands the ready pull request to Reviewer. Reviewer hands a clean pull request to Gatekeeper, which merges it. Sentinel watches what happens after the merge. Three paths run back to Engineer: findings from Reviewer, conflicts and red checks from Gatekeeper, and failures from Sentinel. Steward asks you about scope, Gatekeeper about high-risk merges, and Sentinel when recovery needs your access or could lose data. Observer reads all of it and proposes fixes to you."
      caption="Solid arrows move work to a new owner. Dashed arrows are questions that wait for you."
    >
      <Dashed id={id}>
        <path d="M 106 150 V 108 H 372 V 78" />
        <path d="M 531 150 V 108 H 388 V 78" />
        <path d="M 682 150 V 92 H 430 V 78" />
      </Dashed>
      <Connectors id={id}>
        <path d="M 280 44 H 50 V 148" />
        <path d="M 140 183 H 165" />
        <path d="M 291 183 H 316" />
        <path d="M 442 183 H 467" />
        <path d="M 593 183 H 618" />
        <path d="M 380 216 V 240 H 262 V 218" />
        <path d="M 531 216 V 264 H 240 V 218" />
        <path d="M 682 216 V 288 H 218 V 218" />
        <path d="M 78 216 V 334" />
        <path d="M 140 356 H 190 V 218" />
        <path d="M 240 382 H 142" />
      </Connectors>
      <Label x={165} y={49}>
        Request
      </Label>
      <Label x={106} y={133}>
        Scope
      </Label>
      <Label x={531} y={133}>
        High risk
      </Label>
      <Label x={682} y={133}>
        Recovery
      </Label>
      <Label x={330} y={244}>
        Findings
      </Label>
      <Label x={450} y={268}>
        Conflicts, red checks
      </Label>
      <Label x={605} y={292}>
        Failures
      </Label>
      <Label x={78} y={280}>
        New visible UI
      </Label>
      <Node x={280} y={10} title="You" lines={["Direction and decisions"]} accent />
      <Node x={16} y={150} width={124} title="Steward" lines={["What and why"]} />
      <Node x={167} y={150} width={124} title="Engineer" lines={["Workers and PRs"]} />
      <Node x={318} y={150} width={124} title="Reviewer" lines={["Is it correct?"]} />
      <Node x={469} y={150} width={124} title="Gatekeeper" lines={["Can it merge?"]} />
      <Node x={620} y={150} width={124} title="Sentinel" lines={["Is it healthy?"]} />
      <Node x={16} y={336} width={124} title="Designer" lines={["Look, behavior"]} />
      <Node x={240} y={336} width={124} title="Copywriter" lines={["Words"]} />
      <Node
        x={520}
        y={336}
        width={224}
        height={84}
        title="Observer"
        lines={["Reads every bot's work,", "proposes fixes to you"]}
      />
    </Diagram>
  );
}

const lanes = [
  ["Worker", 66],
  ["Engineer", 192],
  ["Reviewer", 318],
  ["Gatekeeper", 444],
  ["Sentinel", 570],
  ["GitHub", 696],
] as const;

export function PullRequestSequence({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="One pull request, one owner at a time"
      height={544}
      description="Engineer starts a worker with the goal and the done condition. The worker reports a ready pull request with green checks. Engineer hands it to Reviewer at head a1b2c3d. Reviewer hands a finding back to Engineer, Engineer sends the fix to the worker, and hands the new head d4e5f6a to Reviewer. Reviewer hands the clean head to Gatekeeper, and Gatekeeper merges exactly that head on GitHub. GitHub then sends two events: the merge wakes Engineer to clean up, and a failed production deploy wakes Sentinel."
      caption="Solid arrows are messages or commands. Dashed arrows are GitHub events that wake a bot; nobody polls."
    >
      <g stroke="currentColor" strokeWidth="1" strokeDasharray="2 5" opacity="0.6">
        {lanes.map(([name, x]) => (
          <path key={name} d={`M ${x} 62 V 530`} />
        ))}
      </g>
      {lanes.map(([name, x]) => (
        <Node key={name} x={x - 56} y={18} width={112} height={42} title={name} />
      ))}
      <Connectors id={id}>
        <path d="M 192 104 H 68" />
        <path d="M 66 152 H 190" />
        <path d="M 192 200 H 316" />
        <path d="M 318 248 H 194" />
        <path d="M 192 296 H 68" />
        <path d="M 192 344 H 316" />
        <path d="M 318 392 H 442" />
        <path d="M 444 440 H 694" />
      </Connectors>
      <Dashed id={id}>
        <path d="M 696 484 H 194" />
        <path d="M 696 520 H 572" />
      </Dashed>
      <Label x={129} y={97}>
        Goal, done condition
      </Label>
      <Label x={129} y={145}>
        Ready and green
      </Label>
      <Label x={255} y={193}>
        Review a1b2c3d
      </Label>
      <Label x={255} y={241}>
        One finding
      </Label>
      <Label x={129} y={289}>
        Fix it
      </Label>
      <Label x={255} y={337}>
        Review d4e5f6a
      </Label>
      <Label x={381} y={385}>
        Clean at d4e5f6a
      </Label>
      <Label x={570} y={433}>
        Merge only d4e5f6a
      </Label>
      <Label x={381} y={477}>
        Merged: close the item, remove the worktree
      </Label>
      <Label x={633} y={513}>
        Deploy failed
      </Label>
    </Diagram>
  );
}

export function SharedLimits({ id }: { id: string }) {
  const projects = [
    ["acme/app", "3 workers, one stack"],
    ["acme/site", "1 worker"],
    ["acme/api", "2 workers"],
  ] as const;
  return (
    <Diagram
      id={id}
      title="Projects run apart and meet at three limits"
      height={344}
      description="Engineer has one chat for each project: acme/app, acme/site and acme/api. Each chat runs its own workers in separate worktrees: three in one stack, one, and two. All six feed the same three shared limits: CI runners, review, and you. Adding workers does not widen any of the three."
      caption="Chats and worktrees keep projects apart. Every project still draws on the same runners, the same review capacity and the same person."
    >
      <Group x={16} y={12} width={440} height={316} title="Separate for each project" />
      <Group x={512} y={12} width={232} height={316} title="Shared by all of them" />
      <Connectors id={id}>
        {projects.map(([name], index) => (
          <path key={name} d={`M 226 ${89 + index * 90} H 250`} />
        ))}
      </Connectors>
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M 440 89 H 484 M 440 179 H 484 M 440 269 H 484 M 484 89 V 269" />
      </g>
      <Connectors id={id}>
        <path d="M 484 89 H 526" />
        <path d="M 484 179 H 526" />
        <path d="M 484 269 H 526" />
      </Connectors>
      {projects.map(([name, workers], index) => (
        <g key={name}>
          <Node
            x={32}
            y={56 + index * 90}
            width={194}
            title={name}
            lines={["Its own Engineer chat"]}
          />
          <Node x={252} y={56 + index * 90} width={188} title="Worktrees" lines={[workers]} />
        </g>
      ))}
      <Node x={528} y={56} title="CI runners" lines={["Jobs queue"]} />
      <Node x={528} y={146} title="Review" lines={["Ready PRs queue"]} />
      <Node x={528} y={236} title="You" lines={["Decisions queue"]} accent />
    </Diagram>
  );
}

export function ItemStates({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="What each item state asks of you"
      height={300}
      description="An item starts as Planned and moves to In progress when work starts. From In progress it moves to Needs you when the bot has a question, and back when you answer. It moves to Waiting when something outside the bot, its workers and you must happen, and back when that event wakes the bot. It ends as Done when its done condition is met, or Canceled with a reason."
      caption="Only Needs you asks for your time. Waiting names the event that will wake the bot."
    >
      <Connectors id={id}>
        <path d="M 180 150 H 270" />
        <path d="M 450 150 H 556" />
        <path d="M 500 150 V 236 H 556" />
        <path d="M 340 117 V 78" />
        <path d="M 380 76 V 115" />
        <path d="M 340 183 V 222" />
        <path d="M 380 224 V 185" />
      </Connectors>
      <Label x={304} y={102}>
        Question
      </Label>
      <Label x={410} y={102}>
        Answer
      </Label>
      <Label x={296} y={208}>
        Outside wait
      </Label>
      <Label x={408} y={208}>
        Event
      </Label>
      <Node x={16} y={117} width={164} title="Planned" lines={["Accepted, not started"]} />
      <Node x={272} y={117} width={178} title="In progress" lines={["A bot or worker is on it"]} />
      <Node
        x={272}
        y={10}
        width={178}
        title="Needs you"
        lines={["Your answer unblocks it"]}
        accent
      />
      <Node x={272} y={224} width={178} title="Waiting" lines={["CI, deploy, a person"]} />
      <Node x={558} y={117} width={186} title="Done" lines={["Done condition met"]} />
      <Node x={558} y={204} width={186} title="Canceled" lines={["With a reason"]} />
    </Diagram>
  );
}

const trail = [
  ["Steward", "Issue #212: 12 rows expected, 10 exported"],
  ["Worker", "Test fails before the fix, passes after; before and after files"],
  ["CI", "Gate confirms all four jobs ran and passed at d4e5f6a"],
  ["Checker", "Exports a refunds-only account in the preview: 3 of 3 rows"],
  ["Reviewer", "Cause fixed in the right place, no test weakened"],
  ["Gatekeeper", "Same head, checks green, low risk; merge 9f8e7d6"],
  ["Sentinel", "Deployed 9f8e7d6; production export has all 12 rows"],
] as const;

export function EvidenceTrail({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="The evidence behind one small fix"
      height={620}
      description="Seven stages, each adding evidence. Steward: issue 212 says 12 rows are expected and 10 are exported. Worker: a test fails before the fix and passes after, with before and after files. CI: a gate confirms all four jobs ran and passed at head d4e5f6a. Checker: exports a refunds-only account in the preview and gets 3 of 3 rows; its first attempt failed and went back to the worker. Reviewer: the cause is fixed in the right place and no test was weakened. Gatekeeper: same head, checks green, low risk, merged as 9f8e7d6. Sentinel: 9f8e7d6 is deployed and a production export has all 12 rows."
      caption="Each stage adds something the one before it could not show. A failed check goes back to the worker; it never moves down with a note."
    >
      <Connectors id={id}>
        {trail.slice(1).map(([name], index) => (
          <path key={name} d={`M 142 ${68 + index * 86} V ${106 + index * 86}`} />
        ))}
        <path d="M 62 311 H 34 V 139 H 60" />
      </Connectors>
      <Label x={36} y={229}>
        Round 1
      </Label>
      {trail.map(([name, evidence], index) => (
        <g key={name}>
          <Node x={64} y={22 + index * 86} width={156} height={46} title={name} />
          <path
            d={`M 220 ${45 + index * 86} H 244`}
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <text x="254" y={50 + index * 86} fontSize="14" className="fill-fd-foreground">
            {evidence}
          </text>
        </g>
      ))}
    </Diagram>
  );
}

export function MergeDecision({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="Two questions before a merge"
      height={356}
      description="A pull request reviewed at an exact head reaches the first question: is it correct, meaning the review and every expected check hold at this head? If not, it goes to Engineer. If yes, the second question is how bad it would be if that answer is wrong, judged by reach, severity and how easily it can be undone. Low risk merges at that head. High risk, which includes unclear risk, goes to you, and your yes merges it. After the merge, incidents and reverts feed back into how risk is judged."
      caption="A correct change can still be risky. The dashed line is feedback: outcomes in production change the policy."
    >
      <Connectors id={id}>
        <path d="M 196 63 H 270" />
        <path d="M 380 96 V 156" />
        <path d="M 490 63 H 562" />
        <path d="M 490 191 H 562" />
        <path d="M 270 191 H 198" />
        <path d="M 654 224 V 278" />
        <path d="M 106 224 V 250 H 610 V 226" />
      </Connectors>
      <Dashed id={id}>
        <path d="M 548 316 H 380 V 226" />
      </Dashed>
      <Label x={526} y={56}>
        No
      </Label>
      <Label x={398} y={132}>
        Yes
      </Label>
      <Label x={526} y={184}>
        Low
      </Label>
      <Label x={234} y={184}>
        High
      </Label>
      <Label x={300} y={255}>
        Your yes
      </Label>
      <Label x={452} y={320}>
        Incidents, reverts
      </Label>
      <Node x={16} y={30} width={180} title="Reviewed head" lines={["d4e5f6a"]} />
      <Node x={272} y={30} width={218} title="Is it correct?" lines={["Review and checks hold"]} />
      <Node x={564} y={30} width={180} title="Engineer" lines={["Fix, then a new head"]} />
      <Node
        x={272}
        y={158}
        width={218}
        title="What if it is wrong?"
        lines={["Reach, severity, undo"]}
      />
      <Node x={16} y={158} width={180} title="You" lines={["One question"]} accent />
      <Node x={564} y={158} width={180} title="Merge" lines={["Only that head"]} />
      <Node x={550} y={280} width={194} title="Production" lines={["Watched by Sentinel"]} />
    </Diagram>
  );
}

export function LargeTaskPlan({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="Team invitations: one stack and one separate change"
      height={446}
      description="Steward's approved scope splits into four pull requests. Three form a stack, from the bottom: 301 adds the invitations table and is high risk, 302 adds the API and builds on 301, and 303 adds the screens and builds on 302. Pull request 304, the email template, is independent and runs at the same time. The preview of 303 merged with 304 is checked as one flow. The stack then merges from the bottom, the feature flag is turned on, and Sentinel confirms the flow in production."
      caption="Stack only what depends on the layer below. Everything else runs beside it. The whole flow is checked before the first layer merges."
    >
      <Group x={16} y={112} width={350} height={234} title="Stack, merges from the bottom" />
      <Connectors id={id}>
        <path d="M 340 78 V 94 H 190 V 110" />
        <path d="M 420 78 V 94 H 570 V 148" />
        <path d="M 366 180 H 420 V 256 H 470" />
        <path d="M 570 216 V 238" />
        <path d="M 570 308 V 368" />
        <path d="M 470 402 H 292" />
      </Connectors>
      <Node x={280} y={12} width={200} title="Approved scope" lines={["Four issues"]} accent />
      <Node
        x={36}
        y={150}
        width={310}
        height={56}
        title="#303 Invite and accept screens"
        lines={["Builds on #302"]}
      />
      <Node
        x={36}
        y={212}
        width={310}
        height={56}
        title="#302 Invitations API"
        lines={["Builds on #301"]}
      />
      <Node
        x={36}
        y={274}
        width={310}
        height={56}
        title="#301 Invitations table"
        lines={["High risk: migration"]}
      />
      <Node x={472} y={150} width={196} title="#304 Email template" lines={["Independent"]} />
      <Node
        x={472}
        y={240}
        width={196}
        title="Combined check"
        lines={["#303 with #304, one flow"]}
      />
      <Node x={472} y={370} width={196} title="Merge" lines={["#304, then the stack"]} />
      <Node x={90} y={370} width={200} title="Flag on, then live" lines={["Sentinel confirms"]} />
    </Diagram>
  );
}
