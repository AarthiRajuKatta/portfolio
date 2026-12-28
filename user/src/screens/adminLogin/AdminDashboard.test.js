import { fireEvent, render, screen, within } from '@testing-library/react';
import AdminDashboard from './AdminDashboard';

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
}));

jest.mock('./adminAuth', () => ({
  clearAdminToken: jest.fn(),
  fetchAdminMe: () => Promise.reject(new Error('Authentication is outside this test')),
}));

jest.mock('./AdminShell', () => function MockAdminShell({ title, children }) {
  return (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  );
});

function renderDashboard() {
  return render(<AdminDashboard />);
}

function summaryValue(label) {
  const summary = screen.getByRole('region', { name: 'Monthly summary' });
  return within(summary).getByText(label).nextElementSibling;
}

beforeEach(() => {
  window.localStorage.clear();
});

test('starts empty and updates totals as budget items are added', () => {
  renderDashboard();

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

test('regular expenses appear in every month and non-regular expenses stay local', () => {
  renderDashboard();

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

test('clears legacy default budget data on first load', () => {
  window.localStorage.setItem('aarthi-monthly-budget', JSON.stringify({
    '2027-01': {
      income: 37000,
      expenses: [{ id: 'rent', name: 'Rent', amount: 8500, paid: false }],
    },
  }));

  renderDashboard();

  expect(window.localStorage.getItem('aarthi-monthly-budget')).toBeNull();
  expect(screen.getByText('No expenses planned for this month yet.')).toBeInTheDocument();
  expect(summaryValue('Remaining balance')).toHaveTextContent('₹0');
});

test('confirms before deleting a planned expense', () => {
  renderDashboard();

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
