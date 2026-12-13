import Image from 'next/image';
import { products } from '@/content/site';
import { BoardViewer } from './board-viewer';
import { InlineLink, StatusBadge } from './ui';

const productMedia = {
  'behavioral-health-application': { src: '/media/products/behavioral-health-showcase.webp', alt: 'Behavioral health application concept showing a progress screen', width: 1400, height: 900, action: 'Explore the behavioral health application' },
  'ai-agent': { src: '/media/products/ai-agent.png', alt: 'AI Agent concept for asking about laboratory operations', width: 1400, height: 788, action: 'Explore the AI Agent' },
};

export function ProductShowcase() {
  return <section className="section"><div className="container product-pair">
    {products.map(product => {
      const media = productMedia[product.slug as keyof typeof productMedia];
      return <article className="product-summary" key={product.slug}>
        <div className="product-summary-image"><Image src={media.src} alt={media.alt} width={media.width} height={media.height} sizes="(max-width: 767px) 100vw, 45vw" /></div>
        <div className="product-summary-copy"><StatusBadge>{product.status}</StatusBadge><h2>{product.name}</h2>
          <p>{product.description}</p><InlineLink href={'/products/' + product.slug}>{media.action}</InlineLink></div>
      </article>;
    })}
  </div></section>;
}

export function AgentBoards() {
  return <section className="section soft original-boards"><div className="container">
    <h2>Explore the interface concept</h2>
    <p>The concept shows how a team could ask a question and review an answer. It illustrates potential data sources. The preview uses operational examples.</p>
    <BoardViewer src="/media/products/ai-agent.png" alt="AI Agent concept showing an operational question and example source panels" width={1400} height={788} action="View the interface concept" />
  </div></section>;
}

const boards = [
  { title: 'Onboarding and roles', description: 'Role selection, progress tracking, virtual check-ins and sign-in concepts.', width: 1527, height: 464, action: 'View onboarding concepts' },
  { title: 'Patient experience', description: 'Home, history, profile and a proposed path to request help.', width: 1383, height: 481, action: 'View patient concepts' },
  { title: 'Case-manager experience', description: 'A patient list, patient context and tools for follow-up coordination.', width: 1532, height: 422, action: 'View case-manager concepts' },
];

export function ProductBoards() {
  return <section className="section soft original-boards"><div className="container">
    <h2>Explore the design concepts</h2>
    <p>Care Sentry is the name shown in these original interface concepts. Select a board to inspect the screens at full size.</p>
    {boards.map((board, index) => <article className="original-board" key={board.title}>
      <h3>{board.title}</h3><p>{board.description}</p>
      <BoardViewer src={`/media/products/app-board-${index + 1}.png`} alt={board.description}
        width={board.width} height={board.height} action={board.action} />
    </article>)}
  </div></section>;
}
