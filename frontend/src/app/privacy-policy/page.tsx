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
 * Privacy policy — 02-INFORMATION-ARCHITECTURE.md. Describes what the code does
 * today: two forms, one Google map, no analytics. Update it in the same change
 * that adds a tracker, a form field, or a new third-party service.
 */

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { _global } = await getContact();
  return buildMetadata(
    {
      title: 'Privacy Policy',
      description:
        'What information this website collects, why we collect it, and how to contact us about it.',
      noindex: false,
    },
    _global,
    '/privacy-policy',
  );
}

export default async function PrivacyPolicyPage(): Promise<ReactNode> {
  const { _global } = await getContact();
  const { site, location } = _global;

  return (
    <LegalPage
      global={_global}
      currentPath="/privacy-policy"
      title="Privacy Policy"
      intro="Last updated December 26, 2026"
      sections={[
        {
          heading: 'Who we are',
          body: (
            <p>
              This website is run by {site.legalName}, {location.streetAddress},{' '}
              {location.city}, {location.state} {location.postalCode}.
            </p>
          ),
        },
        {
          heading: 'Information you give us',
          body: (
            <>
              <p>We receive the details you type into our forms:</p>
              <LegalList
                items={[
                  'Contact form: your name, email address, phone number if you add it, subject, and message.',
                  'Catering form: your name, phone number, email address, event date, guest count, event type, and notes.',
                ]}
              />
              <p>
                We use these details to reply to you and to plan your event.
                Please do not send payment card numbers or medical details
                through the forms.
              </p>
            </>
          ),
        },
        {
          heading: 'Information collected automatically',
          body: (
            <>
              <p>
                The companies that host this website may record technical details
                such as your IP address, browser type, and the pages requested,
                to keep the site running and secure.
              </p>
              <p>
                We do not use advertising or visitor-tracking tools on this
                website.
              </p>
            </>
          ),
        },
        {
          heading: 'Other companies involved',
          body: (
            <>
              <LegalList
                items={[
                  'Hosting and email providers run this website and deliver your form messages to us. A copy may be kept in our website’s email log.',
                  'Google Maps supplies the map on our Contact page. Google may receive your IP address and set cookies when the map loads.',
                ]}
              />
              <p>
                Links to Instagram, Google Maps directions, and other sites take
                you to services with their own privacy policies.
              </p>
            </>
          ),
        },
        {
          heading: 'Your choices',
          body: (
            <p>
              You can ask us what information we hold about you, ask us to
              correct it, or ask us to delete it. Use the contact details below.
              You can also call us instead of using a form.
            </p>
          ),
        },
        {
          heading: 'Contact us',
          body: (
            <LegalList
              items={[
                <>
                  Email:{' '}
                  <LegalLink href={`mailto:${OFFICIAL_EMAIL}`}>
                    {OFFICIAL_EMAIL}
                  </LegalLink>
                </>,
                <>
                  Phone:{' '}
                  <LegalLink href={OFFICIAL_PHONE_HREF}>
                    {OFFICIAL_PHONE_DISPLAY}
                  </LegalLink>
                </>,
              ]}
            />
          ),
        },
      ]}
    />
  );
}
