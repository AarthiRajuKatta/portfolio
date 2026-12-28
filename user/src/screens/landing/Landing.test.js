import { render, screen } from '@testing-library/react';
import Landing from './Landing';

jest.mock('./Navbar', () => function MockNavbar() { return null; });
jest.mock('./sections/hero/Hero', () => function MockHero() { return null; });
jest.mock('./sections/aboutme/AboutMe', () => function MockAboutMe() { return null; });
jest.mock('./sections/philosophy/Philosophy', () => function MockPhilosophy() { return null; });
jest.mock('./sections/expertise/TechnicalExpertise', () => function MockTechnicalExpertise() { return null; });
jest.mock('./sections/journey/Journey', () => function MockJourney() { return null; });
jest.mock('./sections/connect/ConnectSection', () => function MockConnectSection() { return null; });
jest.mock('./sections/projects/Projects', () => function MockProjects() { return null; });
jest.mock('./sections/caseStudies/CaseStudies', () => function MockCaseStudies() { return null; });

const originalFetch = global.fetch;

afterEach(() => {
  if (originalFetch) {
    global.fetch = originalFetch;
  } else {
    delete global.fetch;
  }
});

test('renders active social links in the landing page dock', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: () =>
      Promise.resolve({
        items: [
          {
            id: 'linkedin',
            name: 'LinkedIn',
            url: 'https://example.com/linkedin',
            icon: 'linkedin',
            isActive: true,
          },
          {
            id: 'github',
            name: 'GitHub',
            url: 'https://example.com/github',
            icon: 'github',
            isActive: false,
          },
        ],
      }),
  });

  render(<Landing />);

  expect(await screen.findByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://example.com/linkedin',
  );
  expect(screen.queryByRole('link', { name: 'GitHub' })).not.toBeInTheDocument();
});
