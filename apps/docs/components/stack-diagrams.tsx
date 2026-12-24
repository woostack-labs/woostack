import { Connectors, Diagram, Group, Label, Node } from "./diagram";

// Callers supply a page-unique id so SVG markers and accessible names never collide.
export function StackRuntimeDiagram({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="One account, one Worker per app"
      height={670}
      description="The browser visits example.com for the public site or app.example.com for the app. Each has its own Worker in the project's own Cloudflare account. The public site Worker serves Astro HTML and files. The app Worker serves the React app's files, and runs the API for every path under /api/. The API is built with Hono, oRPC, and Zod, and uses Drizzle and pg through Hyperdrive to reach the external Neon PostgreSQL database. Optional extra Workers, such as a Cher Ami feedback board on feedback.example.com, live in the same account. The app uses managed Neon Auth for sign-in and sessions."
      caption="Solid arrows show request and data flow; the dashed arrow shows sign-in. The app and its API share one Worker and one origin. The API checks sessions and permissions, and the browser never connects directly to the database."
    >
      <Group y={246} height={274} title="Project account" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        markerEnd={`url(#${id}-arrow)`}
      >
        <path d="M 260 92 V 114 H 158 V 150" />
        <path d="M 300 92 V 114 H 562 V 150" />
        <path d="M 662 150 V 92" strokeDasharray="5 4" markerStart={`url(#${id}-arrow)`} />
        <path d="M 158 216 V 300" />
        <path d="M 596 216 V 300" />
        <path d="M 596 382 V 420" />
        <path d="M 596 486 V 584" />
      </g>
      <Label x={701} y={126}>
        sign-in
      </Label>
      <Label x={624} y={406}>
        SQL
      </Label>
      <Label x={596} y={540}>
        pooled SQL
      </Label>
      <Node x={150} y={26} width={220} title="Browser" lines={["Visitors and app users"]} />
      <Node
        x={500}
        y={26}
        width={212}
        title="Managed Neon Auth"
        lines={["External authentication"]}
      />
      <Node x={48} y={150} width={220} title="example.com" lines={["Public site + blog"]} />
      <Node
        x={480}
        y={150}
        width={232}
        title="app.example.com"
        lines={["App screens + API calls"]}
      />
      <Node
        x={48}
        y={300}
        width={220}
        height={82}
        title="Public site Worker"
        lines={["Astro static files"]}
        accent
      />
      <Node
        x={480}
        y={300}
        width={232}
        height={82}
        title="App Worker"
        lines={["React app files", "/api/*: Hono, oRPC, Zod, Drizzle"]}
        accent
      />
      <Node
        x={48}
        y={420}
        width={220}
        height={82}
        title="Optional extra Workers"
        lines={["Such as a feedback board", "feedback.example.com"]}
      />
      <Node x={496} y={420} title="Hyperdrive" lines={["Connection pooling"]} />
      <Node x={496} y={584} title="Neon PostgreSQL" lines={["External database"]} />
    </Diagram>
  );
}

export function StackDeliveryDiagram({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="Three source apps, two Workers"
      height={596}
      description="Three pnpm workspace apps feed one GitHub Actions release workflow: apps/site contains the Astro public site; apps/app contains React, Vite, TanStack Router, Query, and the oRPC client; apps/api contains Hono and its routes. GitHub Actions checks, builds, and verifies every app. Wrangler then deploys two Workers with an API token scoped to the project's account. The app Worker carries the app's files and the API, on app.example.com. The public site Worker serves example.com."
      caption="One workflow deploys both Workers, and you can roll back either one without the other. Shared UI packages are optional. After the deploy, a script checks production. Drizzle Kit migrations are a separate release step."
    >
      <Group y={20} height={144} title="pnpm workspace sources" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        markerEnd={`url(#${id}-arrow)`}
      >
        <path d="M 148 142 V 190 H 296 V 228" />
        <path d="M 380 142 V 228" />
        <path d="M 612 142 V 190 H 464 V 228" />
        <path d="M 380 296 V 350" />
        <path d="M 330 416 V 450 H 228 V 490" />
        <path d="M 430 416 V 450 H 532 V 490" />
      </g>
      <Node x={48} y={76} title="apps/site" lines={["Astro public site"]} />
      <Node x={280} y={76} title="apps/app" lines={["React + TanStack Router"]} />
      <Node x={512} y={76} title="apps/api" lines={["Hono + oRPC"]} />
      <Node
        x={238}
        y={228}
        width={284}
        height={68}
        title="GitHub Actions"
        lines={["Check · build · verify · deploy"]}
        accent
      />
      <Node x={250} y={350} width={260} title="Wrangler" lines={["Token scoped to this account"]} />
      <Node
        x={112}
        y={490}
        width={232}
        height={82}
        title="Public site Worker"
        lines={["example.com"]}
        accent
      />
      <Node
        x={416}
        y={490}
        width={232}
        height={82}
        title="App Worker"
        lines={["app.example.com", "App files + /api/*"]}
        accent
      />
    </Diagram>
  );
}

export function RunnerPoolDiagram({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="One fresh runner per job"
      height={420}
      description="GitHub holds queued jobs. CI jobs carry the label app-ci plus their run ID. The broker on your host watches the queue and starts a slot for each job. A slot is a runner that takes one job, together with its own Docker daemon. Two slots run two jobs at once and share nothing. When a job ends, its containers are removed. The slot's workspace and /tmp are emptied before the next job, but its caches stay. Release jobs carry a different label, app-release, that the pool never lists, so only a separate release runner with the deploy credentials takes them."
      caption="Labels decide which runner takes a job, so CI and release jobs never share one."
    >
      <Group x={24} y={150} width={476} height={246} title="CI host" />
      <Group x={524} y={150} width={212} height={246} title="Release host" />
      <Connectors id={id}>
        <path d="M 262 92 V 194" />
        <path d="M 210 260 V 286 H 142 V 304" />
        <path d="M 314 260 V 286 H 382 V 304" />
        <path d="M 630 92 V 238" />
      </Connectors>
      <Label x={262} y={126}>
        {"label app-ci--<run ID>"}
      </Label>
      <Label x={630} y={126}>
        label app-release
      </Label>
      <Node x={142} y={26} width={240} title="Queued CI jobs" lines={["GitHub Actions"]} />
      <Node x={530} y={26} width={200} title="Queued release" lines={["GitHub Actions"]} />
      <Node x={162} y={194} title="Broker" lines={["Starts one slot per job"]} accent />
      <Node x={42} y={304} title="Slot 1" lines={["Runner + own Docker"]} />
      <Node x={282} y={304} title="Slot 2" lines={["Runner + own Docker"]} />
      <Node
        x={540}
        y={238}
        width={180}
        title="Release runner"
        lines={["Deploy credentials"]}
        accent
      />
    </Diagram>
  );
}

export function PrototypeAccessDiagram({ id }: { id: string }) {
  return (
    <Diagram
      id={id}
      title="From a link to a prototype"
      height={300}
      description="A visitor opens the prototype link. Cloudflare Access stops the request and asks for an email. If the address is in your policy, Access emails a code; with the right code, the visitor reaches the prototypes Worker and sees that version. If the address is not in the policy, no code is sent and the visitor never reaches the Worker."
      caption="Access stands in front of every address of the Worker, so a forwarded link is useless to someone who isn't listed."
    >
      <Connectors id={id}>
        <path d="M 224 73 H 280" />
        <path d="M 480 73 H 536" />
        <path d="M 380 106 V 204" />
      </Connectors>
      <Label x={508} y={30}>
        listed + code
      </Label>
      <Label x={380} y={160}>
        not listed
      </Label>
      <Node x={24} y={40} title="Visitor" lines={["Opens the link"]} />
      <Node x={280} y={40} title="Cloudflare Access" lines={["Asks for email and code"]} accent />
      <Node x={536} y={40} title="Prototypes Worker" lines={["Shows that version"]} />
      <Node x={280} y={204} title="Stopped" lines={["No code is sent"]} />
    </Diagram>
  );
}
