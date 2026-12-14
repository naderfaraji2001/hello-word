'use client';

import { useCallback, useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { FlatScene } from './flat-scenes';
import { nodes, routeForNode, routesForState, sceneNames, themes, type NodeId, type SceneKind, type WorkflowState } from './model';
import type { StageController } from './stage';
import styles from './workflow.module.css';

type SceneDescriptions = Record<WorkflowState, string>;
const states = ['before', 'after'] as const;

function Scene({ kind, description }: { kind: SceneKind; description: SceneDescriptions }) {
  const [state, setState] = useState<WorkflowState>('before');
  const id = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const controller = useRef<StageController | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const target = hover ?? focus ?? selected;
  const active = routesForState(state).find(route => route.id === target);
  const detail = active?.detail ?? (state === 'before' && target ? separateNodeDetails[target] : undefined);

  function nodeTarget(node: NodeId) {
    return routeForNode(node, state)?.id ?? node;
  }

  const pick = useCallback((target: string | null) => {
    setSelected(current => current === target ? null : target);
  }, []);

  const configure = useEffectEvent((stage: StageController) => {
    stage.setState(state);
    stage.highlight(active?.id ?? null);
  });

  useEffect(() => {
    const root = stageRef.current;
    if (!root || !('IntersectionObserver' in window) || !('WebGL2RenderingContext' in window)) return;
    const stage = root;
    let disposed = false;

    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      try {
        const { mountStage } = await import('./stage');
        if (disposed) return;
        const next = mountStage(stage, kind, setHover, pick);
        if (!next) return;
        controller.current = next;
        configure(next);
      } catch {
        stage.removeAttribute('data-renderer');
      }
    }, { rootMargin: '260px' });
    near.observe(stage);

    return () => {
      disposed = true;
      near.disconnect();
      controller.current?.dispose();
      controller.current = null;
    };
  }, [kind, pick]);

  useEffect(() => {
    controller.current?.setState(state);
  }, [state]);

  useEffect(() => {
    controller.current?.highlight(active?.id ?? null);
  }, [active]);

  return (
    <div className={kind === 'skyline' ? `${styles.row} ${styles.reverse}` : styles.row}>
      <div className={styles.copy}>
        <h3 id={id}>{sceneNames[kind]}</h3>
        <div className={styles.descriptions} aria-live="polite" aria-atomic="true">
          {states.map(value => (
            <p key={value} aria-hidden={value !== state}>{description[value]}</p>
          ))}
        </div>
      </div>
      <figure className={styles.figure} data-scene={kind} data-state={state} aria-labelledby={id}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            setSelected(null);
            setFocus(null);
            setHover(null);
          }
        }}>
        <div className={styles.panelHeader}>
          <div className={styles.toggle} role="group" aria-label={`${sceneNames[kind]} state`}>
            {states.map(value => (
              <button type="button" key={value} aria-pressed={state === value} onClick={() => {
                if (state === value) return;
                setHover(null);
                setFocus(null);
                setSelected(null);
                setState(value);
              }}>
                <span>{value === 'before' ? 'Before' : 'After'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.stage} ref={stageRef}>
          <canvas className={styles.canvas} aria-hidden="true" />
          <FlatScene kind={kind} state={state} active={active?.id ?? null}
            onNodeHover={node => setHover(node ? nodeTarget(node) : null)}
            onNodeFocus={node => setFocus(node ? nodeTarget(node) : null)}
            onNodePick={node => pick(nodeTarget(node))} />
          <ul className={styles.labels} aria-label={kind === 'constellation' ? 'Systems' : 'Operation themes'}>
            {kind === 'constellation' ? Object.entries(nodes).map(([node, item]) => (
              <li key={node} data-anchor={node} hidden={Boolean(item.state && item.state !== state)}>
                <button type="button" className={styles.nodeLabel}
                  onPointerEnter={event => { if (event.pointerType === 'mouse') setHover(nodeTarget(node as NodeId)); }}
                  onPointerLeave={() => setHover(null)}
                  onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setFocus(nodeTarget(node as NodeId)); }}
                  onBlur={() => setFocus(null)}
                  onClick={event => { if (event.detail === 0) pick(nodeTarget(node as NodeId)); }}
                  onPointerUp={event => { if (event.pointerType !== 'mouse') pick(nodeTarget(node as NodeId)); }}>
                  {item.label}
                </button>
              </li>
            )) : themes.map(theme => <li key={theme.id} data-anchor={theme.id}>{theme.label}</li>)}
          </ul>
        </div>

        {kind === 'constellation' && (
          <figcaption className={styles.networkCaption}>
            <p className={styles.explanation} role="status">
              {detail}
            </p>
          </figcaption>
        )}
      </figure>
    </div>
  );
}

const separateNodeDetails: Record<string, string> = {
  reporting: 'Management reporting drew on information spread across several systems.',
};

export function WorkflowScenes({ constellation, skyline }: { constellation: SceneDescriptions; skyline: SceneDescriptions }) {
  return (
    <div className={styles.comparison}>
      <Scene kind="constellation" description={constellation} />
      <Scene kind="skyline" description={skyline} />
    </div>
  );
}
