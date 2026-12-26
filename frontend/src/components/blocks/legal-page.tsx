import type { ReactNode } from 'react';

import { PageHeader } from '@/components/blocks/page-header';
import { Container } from '@/components/layout/container';
import { PageShell } from '@/components/layout/page-shell';
import { Section } from '@/components/layout/section';
import { Heading } from '@/components/primitives/heading';
import { slugId } from '@/lib/slug';
import type { GlobalData } from '@/types/api';

/*
 * LegalPage — 06-COMPONENT-SPEC.md §LegalPage. Plain reading layout shared by
 * /privacy-policy and /accessibility: page title, intro, then titled sections.
 */

export interface LegalPageSection {
  heading: string;
  body: ReactNode;
}

export interface LegalPageProps {
  global: GlobalData;
  currentPath: string;
  title: string;
  intro: string;
  sections: LegalPageSection[];
}

export function LegalPage({
  global,
  currentPath,
  title,
  intro,
  sections,
}: LegalPageProps): ReactNode {
  return (
    <PageShell global={global} currentPath={currentPath}>
      <PageHeader title={title} intro={intro} />
      <Section spacing="tight">
        <Container width="narrow">
          <div className="flex flex-col gap-10">
            {sections.map((section) => {
              const headingId = slugId('legal', section.heading);
              return (
                <section
                  key={section.heading}
                  aria-labelledby={headingId}
                  className="font-body text-body text-ink flex flex-col gap-3"
                >
                  <Heading level={2} id={headingId}>
                    {section.heading}
                  </Heading>
                  {section.body}
                </section>
              );
            })}
          </div>
        </Container>
      </Section>
    </PageShell>
  );
}

const LINK_CLASSES = 'text-brand font-semibold break-words underline';
const LIST_CLASSES = 'flex list-disc flex-col gap-2 pl-6';

export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}): ReactNode {
  return (
    <a href={href} className={LINK_CLASSES}>
      {children}
    </a>
  );
}

export function LegalList({ items }: { items: ReactNode[] }): ReactNode {
  return (
    <ul className={LIST_CLASSES}>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
