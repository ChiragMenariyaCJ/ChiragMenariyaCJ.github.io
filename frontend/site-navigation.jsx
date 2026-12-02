import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

const groups = [
  {
    id: 'learn',
    label: 'Learn',
    sections: ['Networking', 'Linux', 'Penetration Testing', 'Web Security', 'API Security', 'Active Directory'],
  },
  {
    id: 'practice',
    label: 'Practice',
    sections: ['Tools', 'Cheatsheets', 'Labs'],
  },
];

function organizeTabs(tabs) {
  const entries = [];
  const menus = new Map();

  for (const tab of tabs) {
    const group = groups.find(({ sections }) => sections.includes(tab.label));

    if (!group) {
      entries.push(tab);
      continue;
    }

    if (!menus.has(group.id)) {
      const menu = { id: group.id, label: group.label, links: [] };
      menus.set(group.id, menu);
      entries.push(menu);
    }

    menus.get(group.id).links.push(tab);
  }

  return entries;
}

function TabLink({ tab, className }) {
  return (
    <a
      className={className}
      href={tab.href}
      data-active={tab.active || undefined}
      aria-current={tab.current}
    >
      {tab.label}
    </a>
  );
}

function NavigationGroup({ group, open, onToggle, onClose }) {
  const itemRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = `site-navigation-${group.id}`;
  const active = group.links.some((link) => link.active);

  useEffect(() => {
    if (!open) return;

    function dismissOnOutsidePress(event) {
      if (!itemRef.current?.contains(event.target)) onClose();
    }

    document.addEventListener('pointerdown', dismissOnOutsidePress);
    return () => document.removeEventListener('pointerdown', dismissOnOutsidePress);
  }, [open, onClose]);

  return (
    <li
      className="site-navigation__item"
      ref={itemRef}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose();
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="site-navigation__trigger"
        aria-controls={panelId}
        aria-expanded={open}
        data-active={active || undefined}
        onClick={onToggle}
      >
        {group.label}
        <span className="site-navigation__chevron" aria-hidden="true" />
      </button>
      <ul className="site-navigation__panel" id={panelId} role="list" hidden={!open}>
        {group.links.map((tab) => (
          <li key={tab.href}>
            <TabLink tab={tab} className="site-navigation__sublink" />
          </li>
        ))}
      </ul>
    </li>
  );
}

function SiteNavigation({ nav, mount, fallback, entries }) {
  const [openGroup, setOpenGroup] = useState(null);

  useLayoutEffect(() => {
    nav.setAttribute('data-site-navigation-enhanced', '');
    mount.hidden = false;
    fallback.hidden = true;

    return () => {
      fallback.hidden = false;
      mount.hidden = true;
      nav.removeAttribute('data-site-navigation-enhanced');
    };
  }, [nav, mount, fallback]);

  return (
    <ul className="site-navigation" role="list">
      {entries.map((entry) => entry.links ? (
        <NavigationGroup
          key={entry.id}
          group={entry}
          open={openGroup === entry.id}
          onToggle={() => setOpenGroup((current) => current === entry.id ? null : entry.id)}
          onClose={() => setOpenGroup((current) => current === entry.id ? null : current)}
        />
      ) : (
        <li className="site-navigation__item" key={entry.href}>
          <TabLink tab={entry} className="site-navigation__link" />
        </li>
      ))}
    </ul>
  );
}

const nav = document.querySelector('[data-md-component="tabs"]');
const fallback = nav?.querySelector('.md-tabs__list');
const links = fallback?.querySelectorAll(':scope > .md-tabs__item > a.md-tabs__link');

if (links?.length) {
  const tabs = Array.from(links, (link) => {
    const active = link.parentElement.classList.contains('md-tabs__item--active');
    return {
      label: link.textContent.trim(),
      href: link.href,
      active,
      current: active ? (location.pathname === link.pathname ? 'page' : 'true') : undefined,
    };
  });

  const mount = document.createElement('div');
  mount.setAttribute('data-site-navigation', '');
  mount.hidden = true;
  fallback.after(mount);
  createRoot(mount).render(
    <SiteNavigation nav={nav} mount={mount} fallback={fallback} entries={organizeTabs(tabs)} />,
  );
}
