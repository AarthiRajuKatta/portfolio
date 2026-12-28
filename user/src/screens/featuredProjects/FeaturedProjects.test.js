import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FeaturedProjects from './FeaturedProjects';
import {
  fetchAdminMe,
  fetchFeaturedAdmin,
  updateFeaturedProject,
} from '../adminLogin/adminAuth';

jest.mock('../adminLogin/AdminShell', () => function MockAdminShell({ children }) {
  return <div>{children}</div>;
});

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));

jest.mock('../adminLogin/adminAuth', () => ({
  clearAdminToken: jest.fn(),
  fetchAdminMe: jest.fn(),
  fetchFeaturedAdmin: jest.fn(),
  saveFeaturedSettings: jest.fn(),
  createFeaturedProject: jest.fn(),
  updateFeaturedProject: jest.fn(),
  deleteFeaturedProject: jest.fn(),
  uploadFeaturedImages: jest.fn(),
}));

const project = {
  _id: 'project-1',
  name: 'Mahi Community',
  slug: 'mahi-community',
  category: 'Ecommerce',
  technologies: ['ReactJs'],
  isActive: true,
};

beforeEach(() => {
  jest.clearAllMocks();
  fetchAdminMe.mockReturnValue(new Promise(() => {}));
  fetchFeaturedAdmin.mockResolvedValue({
    settings: {},
    projects: [project],
    icons: [],
  });
  updateFeaturedProject.mockImplementation((id, values) =>
    Promise.resolve({ ...project, ...values, _id: id }),
  );
});

test('keeps a comma while typing and saves multiple technologies', async () => {
  render(<FeaturedProjects />);
  await userEvent.click(await screen.findByRole('button', { name: /Live Ecommerce/ }));
  const technologies = screen.getByLabelText('Technologies');
  await userEvent.clear(technologies);
  await userEvent.type(technologies, 'ReactJs, Node.js');

  expect(technologies).toHaveValue('ReactJs, Node.js');

  await act(async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    await updateFeaturedProject.mock.results[0].value;
  });
  await waitFor(() =>
    expect(updateFeaturedProject).toHaveBeenCalledWith(
      'project-1',
      expect.objectContaining({ technologies: ['ReactJs', 'Node.js'] }),
    ),
  );
});

test('removes the build-again editor from project settings', async () => {
  render(<FeaturedProjects />);

  await userEvent.click(await screen.findByRole('button', { name: 'Looking back' }));

  expect(screen.queryByLabelText(/If I built it again/i)).not.toBeInTheDocument();
});
