import { render, screen } from '@testing-library/react';
import Journey from './Journey';
import { fetchPublicJourneyMilestones } from './journeyApi';

jest.mock('./journeyApi', () => ({
  DEFAULT_JOURNEY_MILESTONES: [],
  fetchPublicJourneyMilestones: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  fetchPublicJourneyMilestones.mockResolvedValue([
    {
      id: 'tilicho',
      company: 'Tilicho Labs',
      role: 'Internship',
      chapter: 'First ascent',
      detail: 'A first step into professional software engineering.',
      location: 'Kathmandu',
      link: '',
      isActive: true,
    },
    {
      id: 'dmey',
      company: 'DMEY Software Solutions',
      role: 'Full Stack Developer',
      chapter: 'Build and share',
      detail: 'Growing across full-stack development.',
      location: 'Lalitpur',
      link: '',
      isActive: true,
    },
    {
      id: 'hidden',
      company: 'Hidden milestone',
      role: 'Inactive',
      chapter: 'Hidden',
      detail: '',
      location: '',
      link: '',
      isActive: false,
    },
  ]);
});

test('shows every active milestone as a card without the map or location UI', async () => {
  const { container } = render(<Journey />);

  expect(await screen.findByRole('heading', { name: 'Tilicho Labs' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'One step at a time. Always upward.' }))
    .toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'DMEY Software Solutions' })).toBeInTheDocument();
  expect(screen.getByRole('list', { name: 'Career milestones' })).toBeInTheDocument();
  expect(screen.queryByText('Kathmandu')).not.toBeInTheDocument();
  expect(screen.queryByText('Lalitpur')).not.toBeInTheDocument();
  expect(screen.queryByText('Hidden milestone')).not.toBeInTheDocument();
  expect(container.querySelector('.journey__trail-lit')).not.toBeInTheDocument();
  expect(container.querySelector('.journey__position-marker')).not.toBeInTheDocument();
});
