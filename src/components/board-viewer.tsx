'use client';

import { useRef } from 'react';
import { MagnifyingGlassPlus } from '@phosphor-icons/react/dist/ssr/MagnifyingGlassPlus';
import { X } from '@phosphor-icons/react/dist/ssr/X';

export function BoardViewer({ src, alt, width, height, action = 'View the interface concept' }: {
  src: string; alt: string; width: number; height: number; action?: string;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  return <figure className="board-viewer">
    <div className="board-scroll" tabIndex={0} role="region" aria-label="Scrollable interface preview">
      {/* Native resolution preserves the details in the original interface artwork. */}
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
    </div>
    <figcaption>Original interface concept · In development</figcaption>
    <button type="button" className="plain-button board-open" onClick={() => modal.current?.showModal()}>
      <MagnifyingGlassPlus size={18} aria-hidden="true" />{action}
    </button>
    <dialog ref={modal} className="board-dialog" aria-label="Interface concept preview">
      <div className="board-dialog-bar"><p>Original interface concept · In development</p>
        <button type="button" autoFocus aria-label="Close concept preview" onClick={() => modal.current?.close()}><X size={22} aria-hidden="true" /></button>
      </div>
      <div className="board-dialog-scroll" tabIndex={0} role="region" aria-label="Full-size interface preview">
        <img src={src} alt={alt} width={width} height={height} />
      </div>
      <p className="small">Scroll to inspect the screens. Press Escape to close.</p>
    </dialog>
  </figure>;
}
