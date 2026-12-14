import type { SVGProps } from 'react';
import type { NodeId } from './model';
import { panels } from './panels';
import styles from './workflow.module.css';

export function NodeGlyph({ id, ...props }: { id: NodeId } & SVGProps<SVGSVGElement>) {
  return <svg {...props} viewBox="0 0 116 100" aria-hidden="true">
    <g className={styles.glyphOutline} fill="white" strokeWidth="2.5">
      <rect x="11" y="7" width="100" height="76" rx="9" />
      <rect x="5" y="13" width="100" height="76" rx="9" />
      <path d={panels[id]} transform="translate(5 13)" fill="none" />
    </g>
  </svg>;
}
