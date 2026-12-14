import { nodes, routesForState, skylineAccentBefore, themes, type NodeId, type SceneKind, type WorkflowState } from './model';
import { NodeGlyph } from './node-glyph';
import styles from './workflow.module.css';

export function FlatScene({ kind, state, active, onNodeHover, onNodeFocus, onNodePick }: {
  kind: SceneKind;
  state: WorkflowState;
  active: string | null;
  onNodeHover: (node: NodeId | null) => void;
  onNodeFocus: (node: NodeId | null) => void;
  onNodePick: (node: NodeId) => void;
}) {
  return (
    <div className={styles.flat} data-flat-view>
      <svg viewBox="0 0 540 302" role={kind === 'constellation' ? 'group' : 'img'} aria-label={kind === 'constellation' ? 'Flat systems map with the selected handoffs' : 'Flat view of the three operation themes'}>
        {kind === 'constellation' ? <>
          {routesForState(state).map(({ id, from, to, bend, kind }) => {
            const [x1, y1] = nodes[from].flat;
            const [x2, y2] = nodes[to].flat;
            const cx = (x1 + x2) / 2 + bend[0] * 45;
            const cy = (y1 + y2) / 2 + bend[1] * 30;
            const path = `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`;
            return <g key={`${id}-${kind}`} className={styles.flatConnection} data-route-kind={kind} data-active={id === active || undefined}>
              <path d={path} pathLength={kind === 'improved' ? 1 : undefined} />
              {kind === 'improved' && (
                <circle className={styles.flatFlow} r="2.8" style={{
                  offsetPath: `path("${path}")`,
                  animationDuration: `${Math.max(4, Math.hypot(x2 - x1, y2 - y1) / 28)}s`,
                }} />
              )}
              {kind === 'missing' && (
                <g className={styles.flatCross} transform={`translate(${(x1 + 2 * cx + x2) / 4} ${(y1 + 2 * cy + y2) / 4})`}>
                  <circle r="9" />
                  <path d="M-4 -4L4 4M4 -4L-4 4" />
                </g>
              )}
            </g>;
          })}
          {Object.entries(nodes).filter(([, node]) => !node.state || node.state === state).map(([id, node]) => (
            <g key={id} transform={`translate(${node.flat[0]} ${node.flat[1]})`}
              className={styles.flatInteraction} role="button" tabIndex={0} aria-label={node.label}
              onPointerEnter={event => { if (event.pointerType === 'mouse') onNodeHover(id as NodeId); }}
              onPointerLeave={() => onNodeHover(null)}
              onFocus={event => { if (event.currentTarget.matches(':focus-visible')) onNodeFocus(id as NodeId); }}
              onBlur={() => onNodeFocus(null)}
              onPointerUp={event => { if (event.pointerType !== 'mouse') onNodePick(id as NodeId); }}>
              <NodeGlyph id={id as NodeId} x="-32" y="-28" width="64" height="56" />
              <text y={node.position[1] < 0 ? -28 : 47}>{node.label}</text>
            </g>
          ))}
        </> : <>
          <circle className={styles.flatGuide} cx="270" cy="151" r="119" />
          <circle className={styles.flatGuide} cx="270" cy="151" r="104" />
          <path className={styles.flatGuide} d="M270 150V32M270 150L169 210M270 150L371 210" />
          {themes.map(({ id, label, accent }, index) => {
            const [x, y] = [[204, 104], [336, 104], [270, 216]][index];
            return <g key={id} transform={`translate(${x} ${y})`}>
              {state === 'after' && <path className={styles.flatRoute} d="M-18 5H18" />}
              {(state === 'after' ? [-19, 0, 19] : [-31, 0, 29]).map((left, column) => {
                const featured = column === accent.column;
                const height = 30 * (featured ? accent[state] : 1);
                const base = state === 'after' ? 4 : [-4, 4, -9][column];
                const fill = featured ? (state === 'after' ? 'var(--mint)' : skylineAccentBefore) : undefined;
                return <rect key={column} className={styles.flatNode} x={left - 6} y={base - height}
                  width="12" height={height} rx="6" style={{ fill }} />;
              })}
              <text y="24">{label}</text>
            </g>;
          })}
        </>}
      </svg>
    </div>
  );
}
