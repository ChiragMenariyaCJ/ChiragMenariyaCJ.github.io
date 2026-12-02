import { useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

function readStages(roadmap) {
  return Array.from(roadmap.querySelectorAll('.learning-roadmap__card'), (card) => {
    const readText = (selector) => card.querySelector(selector)?.textContent.trim();
    return {
      title: readText('h3'),
      level: readText('.learning-roadmap__level'),
      summary: readText('h3 + p'),
      topics: Array.from(card.querySelectorAll('.learning-roadmap__topics li'), (item) => item.textContent.trim()),
      checkpoint: readText('.learning-roadmap__checkpoint')?.replace(/^Checkpoint:\s*/, ''),
      links: Array.from(card.querySelectorAll('.learning-roadmap__links a[href]'), (link) => ({
        href: link.getAttribute('href'),
        label: link.textContent.trim(),
      })),
    };
  });
}

function StagePanel({ stage, isLastStage }) {
  return (
    <article
      className="path-explorer__detail"
      id="path-stage-details"
      aria-labelledby="path-stage-title"
      data-last-stage={isLastStage || undefined}
    >
      <div className="path-explorer__detail-head">
        <p className="path-explorer__level">{stage.level}</p>
        <h4 className="path-explorer__stage-title" id="path-stage-title">{stage.title}</h4>
      </div>
      <p className="path-explorer__summary">{stage.summary}</p>
      <h5 className="path-explorer__label">Topics to cover</h5>
      <ul className="path-explorer__topics" role="list">
        {stage.topics.map((topic) => <li key={topic}>{topic}</li>)}
      </ul>
      <p className="path-explorer__checkpoint"><strong>Checkpoint</strong> {stage.checkpoint}</p>
      <div className="path-explorer__links">
        {stage.links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
      </div>
    </article>
  );
}

function PathExplorer({ mount, roadmap, stages }) {
  const [selected, setSelected] = useState(0);
  const [showAll, setShowAll] = useState(false);

  useLayoutEffect(() => {
    mount.hidden = false;
    roadmap.hidden = !showAll;
    return () => {
      mount.hidden = true;
      roadmap.hidden = false;
    };
  }, [mount, roadmap, showAll]);

  return (
    <section className="path-explorer" aria-labelledby="path-explorer-title">
      <header className="path-explorer__header">
        <div>
          <p className="path-explorer__eyebrow">Beginner to advanced</p>
          <h3 className="path-explorer__title" id="path-explorer-title">Explore the learning path</h3>
        </div>
        <div className="path-explorer__state">
          <span role="status">Stage {selected + 1} of {stages.length}</span>
          <div className="path-explorer__meter" aria-hidden="true">
            {stages.map(({ title }, index) => (
              <span
                key={title}
                data-active={index === selected || undefined}
                data-before={index < selected || undefined}
              />
            ))}
          </div>
        </div>
      </header>
      <div className="path-explorer__body">
        <nav className="path-explorer__navigation" aria-label="Roadmap stages">
          <p className="path-explorer__label">Choose a stage</p>
          <ol className="path-explorer__route" role="list">
            {stages.map(({ title }, index) => (
              <li className="path-explorer__node" key={title}>
                <button
                  type="button"
                  className="path-explorer__step"
                  aria-label={`${index + 1}. ${title}`}
                  aria-current={selected === index ? 'step' : undefined}
                  aria-controls="path-stage-details"
                  onClick={() => setSelected(index)}
                >
                  <span className="path-explorer__index" aria-hidden="true">{index + 1}</span>
                  <span className="path-explorer__step-title">{title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <StagePanel stage={stages[selected]} isLastStage={selected === stages.length - 1} />
      </div>
      <footer className="path-explorer__footer">
        <button
          type="button"
          className="path-explorer__toggle"
          aria-controls={roadmap.id}
          aria-expanded={showAll}
          onClick={() => setShowAll((isOpen) => !isOpen)}
        >
          {showAll ? 'Hide all stage topics' : 'Show all stage topics'}
        </button>
      </footer>
    </section>
  );
}

const mount = document.querySelector('[data-path-explorer]');
const roadmap = document.getElementById('learning-roadmap-details');

if (mount && roadmap) {
  const stages = readStages(roadmap);
  if (stages.length && stages.every((stage) => stage.title && stage.level && stage.summary && stage.topics.length && stage.checkpoint)) {
    createRoot(mount).render(<PathExplorer mount={mount} roadmap={roadmap} stages={stages} />);
  }
}
