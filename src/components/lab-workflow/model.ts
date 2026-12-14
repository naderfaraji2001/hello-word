export type WorkflowState = 'before' | 'after';
export type SceneKind = 'constellation' | 'skyline';

export const sceneNames = {
  constellation: 'Systems Constellation',
  skyline: 'Operational Health Skyline',
};

type NodeSpec = {
  label: string;
  position: readonly [x: number, z: number];
  flat: readonly [x: number, y: number];
  state?: WorkflowState;
};

export const nodes: Record<NodeId, NodeSpec> = {
  lab: { label: 'Lab system', position: [-3.18, 2.02], flat: [83, 190] },
  spreadsheet: { label: 'Spreadsheet', position: [0, 3.02], flat: [270, 238], state: 'before' },
  service: { label: 'Customer service', position: [3.18, 2.02], flat: [457, 190] },
  clinical: { label: 'Clinical records', position: [-3.35, -2.42], flat: [73, 58] },
  billing: { label: 'Billing', position: [-1.1, -2.7], flat: [205, 49] },
  warehouse: { label: 'Data warehouse', position: [1.18, -2.7], flat: [340, 49], state: 'after' },
  reporting: { label: 'Reporting', position: [3.42, -2.42], flat: [467, 58] },
};

export type NodeId = 'clinical' | 'lab' | 'billing' | 'service' | 'spreadsheet' | 'warehouse' | 'reporting';

type RouteKind = 'existing' | 'manual' | 'missing' | 'improved';
type RouteStatus = { kind: RouteKind; detail: string };

type Route = {
  id: string;
  from: NodeId;
  to: NodeId;
  bend: readonly [x: number, z: number];
  states: Partial<Record<WorkflowState, RouteStatus>>;
};

const routes: Route[] = [
  {
    id: 'export', from: 'lab', to: 'spreadsheet', bend: [0, .18],
    states: { before: { kind: 'manual', detail: 'Staff put lab information into a spreadsheet for customer service.' } },
  },
  {
    id: 'manual-transfer', from: 'spreadsheet', to: 'service', bend: [0, .18],
    states: { before: { kind: 'manual', detail: 'Staff passed the spreadsheet to customer service manually.' } },
  },
  {
    id: 'customer-service', from: 'lab', to: 'service', bend: [0, -2.1],
    states: {
      before: { kind: 'missing', detail: 'The diagrammed handoff went through a spreadsheet, with no direct route from the lab system to customer service.' },
      after: { kind: 'improved', detail: 'The lab system sent information directly to customer service, reducing spreadsheet transfers.' },
    },
  },
  {
    id: 'clinical', from: 'clinical', to: 'lab', bend: [-.42, 0],
    states: {
      before: { kind: 'missing', detail: 'The clinical and lab workflows did not yet have the direct interface shown in After.' },
      after: { kind: 'improved', detail: 'Defined interfaces connected clinical records with the lab workflow.' },
    },
  },
  {
    id: 'billing', from: 'lab', to: 'billing', bend: [.26, 0],
    states: {
      before: { kind: 'missing', detail: 'Separate lab and billing systems did not yet have the interface shown in After.' },
      after: { kind: 'improved', detail: 'Lab and billing information moved through a direct interface.' },
    },
  },
  {
    id: 'reporting', from: 'warehouse', to: 'reporting', bend: [0, -.28],
    states: { after: { kind: 'improved', detail: 'The data warehouse brought operational information together for management reports.' } },
  },
];

export function routesForState(state: WorkflowState) {
  return routes.flatMap(({ states, ...route }) => {
    const status = states[state];
    return status ? [{ ...route, ...status }] : [];
  });
}

export function routeForNode(id: NodeId, state: WorkflowState) {
  const links = routesForState(state).filter(route => route.from === id || route.to === id);
  return links.find(route => route.kind !== 'missing') ?? links[0];
}

// These heights are visual emphasis for the illustrative comparison.
export const skylineAccentBefore = '#dba19d';

export const themes = [
  { id: 'integration', label: 'Integration', before: 'Manual handoffs', after: 'Defined interfaces', angle: -2.83, accent: { column: 1, before: .56, after: .81 } },
  { id: 'billing', label: 'Billing', before: 'Separate systems', after: 'Lab-to-billing interface', angle: -.30, accent: { column: 2, before: .73, after: .93 } },
  { id: 'reporting', label: 'Reporting', before: 'Fragmented reporting', after: 'Consolidated reporting', angle: Math.PI / 2, accent: { column: 0, before: .47, after: .73 } },
] as const;
