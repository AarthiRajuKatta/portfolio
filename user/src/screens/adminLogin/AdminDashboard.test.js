import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import AdminDashboard from './AdminDashboard';

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));

jest.mock('./adminAuth', () => ({
  clearAdminToken: jest.fn(),
  fetchAdminMe: jest.fn(),
  fetchAdminDashboardBudget: jest.fn(),
  saveAdminDashboardBudget: jest.fn(),
}));

const {
  fetchAdminMe,
  fetchAdminDashboardBudget,
  saveAdminDashboardBudget,
} = jest.requireMock('./adminAuth');

jest.mock('./AdminShell', () => function MockAdminShell({ title, children }) {
  return (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  );
});

async function renderDashboard() {
  render(<AdminDashboard />);
  await screen.findByText('No expenses planned for this month yet.');
}

function summaryValue(label) {
  const summary = screen.getByRole('region', { name: 'Monthly summary' });
  return within(summary).getByText(label).nextElementSibling;
}

beforeEach(() => {
  window.localStorage.clear();
  fetchAdminMe.mockReturnValue(new Promise(() => {}));
  fetchAdminDashboardBudget.mockResolvedValue({});
  saveAdminDashboardBudget.mockResolvedValue({});
});

test('starts empty and updates totals as budget items are added', async () => {
  await renderDashboard();

  expect(screen.getByRole('heading', { name: 'My Monthly Budget' })).toBeInTheDocument();
  expect(screen.queryByText('Rent')).not.toBeInTheDocument();
  expect(screen.getByText('No expenses planned for this month yet.')).toBeInTheDocument();
  expect(summaryValue('Expected savings')).toHaveTextContent('₹0');
  expect(summaryValue('Remaining balance')).toHaveTextContent('₹0');
  expect(summaryValue('Actually spent')).toHaveTextContent('₹0');
  expect(summaryValue('Pending payments')).toHaveTextContent('₹0');
  expect(
    screen.getByRole('region', { name: 'Monthly summary' }).querySelectorAll('.budget-stat__icon svg')
  ).toHaveLength(4);

  fireEvent.change(screen.getByRole('spinbutton', { name: 'Monthly income' }), {
    target: { value: '37000' },
  });
  expect(summaryValue('Remaining balance')).toHaveTextContent('₹37,000');

  fireEvent.click(screen.getByRole('button', { name: '+ Add expense' }));
  fireEvent.change(screen.getByPlaceholderText('Expense name'), { target: { value: 'Rent' } });
  fireEvent.change(screen.getByPlaceholderText('Amount (₹)'), { target: { value: '8500' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add expense', exact: true }));
  expect(screen.getByRole('checkbox', { name: 'Non-regular expense: Rent' })).not.toBeChecked();

  fireEvent.click(screen.getAllByRole('checkbox', { name: 'Mark paid' })[0]);
  expect(summaryValue('Actually spent')).toHaveTextContent('₹8,500');
  expect(summaryValue('Remaining balance')).toHaveTextContent('₹28,500');
  expect(summaryValue('Pending payments')).toHaveTextContent('₹0');

  fireEvent.click(screen.getByRole('button', { name: 'Edit Rent' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Edit Rent planned amount' }), {
    target: { value: '9000' },
  });
  expect(summaryValue('Expected savings')).toHaveTextContent('₹28,000');
  expect(summaryValue('Actually spent')).toHaveTextContent('₹9,000');

  fireEvent.click(screen.getByRole('button', { name: '+ Add expense' }));
  fireEvent.change(screen.getByPlaceholderText('Expense name'), { target: { value: 'Coffee' } });
  fireEvent.change(screen.getByPlaceholderText('Amount (₹)'), { target: { value: '300' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add expense', exact: true }));
  expect(summaryValue('Expected savings')).toHaveTextContent('₹27,700');
  expect(summaryValue('Pending payments')).toHaveTextContent('₹300');

  fireEvent.change(screen.getByPlaceholderText('What to buy'), {
    target: { value: 'Groceries' },
  });
  fireEvent.change(screen.getByPlaceholderText('₹'), { target: { value: '300' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add to-buy' }));
  expect(summaryValue('Actually spent')).toHaveTextContent('₹9,000');
  fireEvent.click(screen.getByRole('checkbox', { name: 'Mark purchased Groceries' }));
  expect(summaryValue('Actually spent')).toHaveTextContent('₹9,300');
  expect(summaryValue('Remaining balance')).toHaveTextContent('₹27,700');
  expect(summaryValue('Expected savings')).toHaveTextContent('₹27,700');
  expect(summaryValue('Pending payments')).toHaveTextContent('₹300');

  fireEvent.change(screen.getByPlaceholderText('Add a to-do'), {
    target: { value: 'Call dentist' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add to-do' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Call dentist' }));
  expect(summaryValue('Actually spent')).toHaveTextContent('₹9,300');
});

test('regular expenses appear in every month and non-regular expenses stay local', async () => {
  await renderDashboard();

  fireEvent.click(screen.getByRole('button', { name: '+ Add expense' }));
  fireEvent.change(screen.getByPlaceholderText('Expense name'), { target: { value: 'Internet' } });
  fireEvent.change(screen.getByPlaceholderText('Amount (₹)'), { target: { value: '500' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add expense', exact: true }));

  fireEvent.click(screen.getByRole('checkbox', { name: 'Non-regular expense: Internet' }));
  expect(screen.getByRole('checkbox', { name: 'Regular expense: Internet' })).toBeChecked();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Mark paid' }));
  expect(screen.getByRole('checkbox', { name: 'Paid' })).toBeChecked();

  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-02' },
  });
  expect(screen.getByText('Internet')).toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: 'Mark paid' })).not.toBeChecked();

  fireEvent.click(screen.getByRole('button', { name: 'Edit Internet' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Edit Internet planned amount' }), {
    target: { value: '600' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Done editing Internet' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-01' },
  });
  expect(within(screen.getByRole('row', { name: /Internet/ })).getByText('₹600')).toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: 'Paid' })).toBeChecked();

  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-02' },
  });
  fireEvent.click(screen.getByRole('checkbox', { name: 'Regular expense: Internet' }));
  expect(screen.getByRole('checkbox', { name: 'Non-regular expense: Internet' })).not.toBeChecked();
  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-01' },
  });
  expect(screen.queryByText('Internet')).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-02' },
  });
  expect(screen.getByText('Internet')).toBeInTheDocument();
});

test('disables an expense for the selected month without affecting recurring months', async () => {
  await renderDashboard();

  fireEvent.change(screen.getByRole('spinbutton', { name: 'Monthly income' }), {
    target: { value: '1000' },
  });
  fireEvent.click(screen.getByRole('button', { name: '+ Add expense' }));
  fireEvent.change(screen.getByPlaceholderText('Expense name'), { target: { value: 'Utilities' } });
  fireEvent.change(screen.getByPlaceholderText('Amount (₹)'), { target: { value: '100' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add expense', exact: true }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Non-regular expense: Utilities' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Mark paid' }));

  fireEvent.click(screen.getByRole('checkbox', { name: 'Enabled expense: Utilities' }));
  expect(screen.getByRole('checkbox', { name: 'Disabled expense: Utilities' })).not.toBeChecked();
  expect(screen.getByRole('row', { name: /Utilities/ })).toHaveClass('is-disabled');
  expect(screen.getByRole('checkbox', { name: 'Paid' })).toBeDisabled();
  expect(summaryValue('Expected savings')).toHaveTextContent('₹1,000');
  expect(summaryValue('Actually spent')).toHaveTextContent('₹0');
  expect(summaryValue('Pending payments')).toHaveTextContent('₹0');

  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-02' },
  });
  expect(screen.getByRole('checkbox', { name: 'Enabled expense: Utilities' })).toBeChecked();

  fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), {
    target: { value: '2027-01' },
  });
  fireEvent.click(screen.getByRole('checkbox', { name: 'Disabled expense: Utilities' }));
  expect(screen.getByRole('checkbox', { name: 'Paid' })).toBeChecked();
  expect(summaryValue('Actually spent')).toHaveTextContent('₹100');
});

test('clears legacy default budget data on first load', async () => {
  window.localStorage.setItem('aarthi-monthly-budget', JSON.stringify({
    '2027-01': {
      income: 37000,
      expenses: [{ id: 'rent', name: 'Rent', amount: 8500, paid: false }],
    },
  }));

  await renderDashboard();

  expect(window.localStorage.getItem('aarthi-monthly-budget')).toBeNull();
  expect(screen.getByText('No expenses planned for this month yet.')).toBeInTheDocument();
  expect(summaryValue('Remaining balance')).toHaveTextContent('₹0');
});

test('confirms before deleting a planned expense', async () => {
  await renderDashboard();

  fireEvent.change(screen.getByRole('spinbutton', { name: 'Monthly income' }), {
    target: { value: '500' },
  });
  fireEvent.click(screen.getByRole('button', { name: '+ Add expense' }));
  fireEvent.change(screen.getByPlaceholderText('Expense name'), { target: { value: 'Rent' } });
  fireEvent.change(screen.getByPlaceholderText('Amount (₹)'), { target: { value: '100' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add expense', exact: true }));

  fireEvent.click(screen.getByRole('button', { name: 'Delete Rent' }));
  expect(screen.getByRole('dialog', { name: 'Delete Rent?' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.getByText('Rent')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Delete Rent' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete expense' }));

  expect(screen.queryByText('Rent')).not.toBeInTheDocument();
  expect(summaryValue('Expected savings')).toHaveTextContent('₹500');
  expect(summaryValue('Pending payments')).toHaveTextContent('₹0');
});

test('loads budget from the database and saves changes back to it', async () => {
  fetchAdminDashboardBudget.mockResolvedValue({
    '2027-01': { income: 1200, expenses: [], todos: [], toBuys: [] },
  });

  await renderDashboard();

  expect(screen.getByRole('spinbutton', { name: 'Monthly income' })).toHaveValue(1200);
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Monthly income' }), {
    target: { value: '2400' },
  });

  await waitFor(
    () =>
      expect(saveAdminDashboardBudget).toHaveBeenLastCalledWith(
        expect.objectContaining({
          '2027-01': expect.objectContaining({ income: 2400 }),
        })
      ),
    { timeout: 3000 }
  );
});

test('migrates a browser-saved budget when the database has no budget yet', async () => {
  window.localStorage.setItem('aarthi-monthly-budget-v2', JSON.stringify({
    '2027-01': { income: 1800, expenses: [], todos: [], toBuys: [] },
  }));

  await renderDashboard();

  expect(screen.getByRole('spinbutton', { name: 'Monthly income' })).toHaveValue(1800);
  await waitFor(() =>
    expect(saveAdminDashboardBudget).toHaveBeenCalledWith({
      '2027-01': { income: 1800, expenses: [], todos: [], toBuys: [] },
    })
  );
});

test('shows a retry action when the database cannot load the budget', async () => {
  fetchAdminDashboardBudget.mockRejectedValue(new Error('Database unavailable'));

  render(<AdminDashboard />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
  expect(screen.getByRole('button', { name: 'Retry loading' })).toBeInTheDocument();
  expect(screen.queryByRole('spinbutton', { name: 'Monthly income' })).not.toBeInTheDocument();
});
