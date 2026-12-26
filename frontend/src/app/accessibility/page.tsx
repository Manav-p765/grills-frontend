import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import {
  LegalLink,
  LegalList,
  LegalPage,
} from '@/components/blocks/legal-page';
import { getContact } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import {
  OFFICIAL_EMAIL,
  OFFICIAL_PHONE_DISPLAY,
  OFFICIAL_PHONE_HREF,
} from '@/lib/site-contact';

/*
 * Accessibility statement — 08-PERFORMANCE-SEO-A11Y.md §5.4. It names the
 * standard being worked towards. Do not state conformance here until a person
 * has completed the screen-reader tests in 15-ACCESSIBILITY-REMEDIATION.md.
 */

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { _global } = await getContact();
  return buildMetadata(
    {
      title: 'Accessibility',
      description:
        'How Grill on the Green is working to make this website easier for everyone to use, and how to get help.',
      noindex: false,
    },
    _global,
    '/accessibility',
  );
}

export default async function AccessibilityPage(): Promise<ReactNode> {
  const { _global } = await getContact();
  const { location } = _global;

  return (
    <LegalPage
      global={_global}
      currentPath="/accessibility"
      title="Accessibility"
      intro="We want everyone to be able to read our menu, see our events, and get in touch."
      sections={[
        {
          heading: 'The standard we are working towards',
          body: (
            <p>
              We are working towards the Web Content Accessibility Guidelines
              (WCAG) 2.1, Level AA. This site was reviewed against that standard
              in December 2026, and we have been fixing the problems the review
              found.
            </p>
          ),
        },
        {
          heading: 'What may still be difficult',
          body: (
            <LegalList
              items={[
                'We have not yet completed testing with screen readers.',
                'The month calendar on the Events page scrolls sideways on small screens.',
                'The map on the Contact page is provided by Google, and we do not control how it works. Our address is written next to it.',
              ]}
            />
          ),
        },
        {
          heading: 'Get help or report a problem',
          body: (
            <>
              <p>
                If any part of this site is hard to use, please tell us. We can
                read you the menu, take a catering request, or answer questions
                over the phone.
              </p>
              <LegalList
                items={[
                  <>
                    Phone:{' '}
                    <LegalLink href={OFFICIAL_PHONE_HREF}>
                      {OFFICIAL_PHONE_DISPLAY}
                    </LegalLink>
                  </>,
                  <>
                    Email:{' '}
                    <LegalLink href={`mailto:${OFFICIAL_EMAIL}`}>
                      {OFFICIAL_EMAIL}
                    </LegalLink>
                  </>,
                  `In person: ${location.streetAddress}, ${location.city}, ${location.state} ${location.postalCode}`,
                ]}
              />
              <p>
                It helps to tell us which page you were on and what happened.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
