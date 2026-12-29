import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  clearAdminToken,
  fetchAdminDashboardBudget,
  fetchAdminMe,
  saveAdminDashboardBudget,
} from './adminAuth';
import AdminShell from './AdminShell';
import './adminLogin.css';
import './adminDashboard.css';

const STORAGE_KEY = 'aarthi-monthly-budget-v2';
const LEGACY_STORAGE_KEY = 'aarthi-monthly-budget';
const INITIAL_MONTH = '2027-01';

function readSavedBudgets() {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const budgets = saved ? JSON.parse(saved) : {};
    if (!budgets || typeof budgets !== 'object' || Array.isArray(budgets)) {
      throw new Error('Invalid saved budget data');
    }
    return { budgets, error: '' };
  } catch {
    return { budgets: {}, error: 'Saved budget data could not be read from this browser.' };
  }
}

function monthOptions() {
  return Array.from({ length: 120 }, (_, index) => {
    const date = new Date(2027, index, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      value,
      label: date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    };
  });
}

const MONTH_OPTIONS = monthOptions();

function formatRupees(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function monthDataFor(budgets, month) {
  const saved = budgets[month];
  if (!saved) {
    return { income: 0, expenses: [], todos: [], toBuys: [] };
  }
  return {
    income: Number.isFinite(Number(saved.income)) ? Number(saved.income) : 0,
    expenses: Array.isArray(saved.expenses)
      ? saved.expenses.map((expense) => ({
        ...expense,
        enabled: expense.enabled !== false,
        is_regular: expense.is_regular === true,
      }))
      : [],
    todos: Array.isArray(saved.todos) ? saved.todos : [],
    toBuys: Array.isArray(saved.toBuys) ? saved.toBuys : [],
  };
}

function BudgetStatIcon({ name }) {
  const icons = {
    savings: (
      <>
        <path d="m4 16 5-5 3.5 3L20 6" />
        <path d="M14 6h6v6" />
        <path d="M4 20h16" />
      </>
    ),
    balance: (
      <>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path d="M3.5 9.5h17" />
        <circle cx="16.3" cy="14" r="1" />
      </>
    ),
    spent: (
      <>
        <path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8v-17Z" />
        <path d="M9 8h6M9 12h6M9 16h2" />
      </>
    ),
    pending: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3.2 2" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function StatCard({ label, value, tone, icon }) {
  return (
    <article
      className={`budget-stat${tone ? ` budget-stat--${tone}` : ''}`}
      data-icon={icon}
    >
      <span className="budget-stat__icon">
        <BudgetStatIcon name={icon} />
      </span>
      <div className="budget-stat__content">
        <p className="budget-stat__label">{label}</p>
        <p className="budget-stat__value">{formatRupees(value)}</p>
      </div>
    </article>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [month, setMonth] = useState(INITIAL_MONTH);
  const [savedBudgets] = useState(readSavedBudgets);
  const [budgets, setBudgets] = useState(savedBudgets.budgets);
  const [storageError, setStorageError] = useState(savedBudgets.error);
  const [budgetLoaded, setBudgetLoaded] = useState(false);
  const [budgetLoadError, setBudgetLoadError] = useState('');
  const [budgetLoadAttempt, setBudgetLoadAttempt] = useState(0);
  const [saveStatus, setSaveStatus] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newExpense, setNewExpense] = useState({ name: '', amount: '' });
  const [newTodo, setNewTodo] = useState('');
  const [newToBuy, setNewToBuy] = useState({ name: '', amount: '' });
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const hasMounted = useRef(false);
  const saveQueue = useRef(Promise.resolve());
  const latestBudgetSnapshot = useRef('');
  const monthData = monthDataFor(budgets, month);
  const expenses = monthData.expenses;
  const todos = monthData.todos;
  const toBuys = monthData.toBuys;
  const monthLabel = useMemo(
    () => MONTH_OPTIONS.find((option) => option.value === month)?.label || month,
    [month]
  );
  const enabledExpenses = expenses.filter((expense) => expense.enabled);
  const planned = enabledExpenses.reduce((total, expense) => total + Number(expense.amount || 0), 0);
  const spent = expenses.reduce(
    (total, expense) =>
      total + (expense.enabled && expense.paid ? Number(expense.amount || 0) : 0),
    0
  ) + toBuys.reduce(
    (total, item) => total + (item.purchased ? Number(item.amount || 0) : 0),
    0
  );
  const pending = expenses.reduce(
    (total, expense) =>
      total + (expense.enabled && !expense.paid ? Number(expense.amount || 0) : 0),
    0
  );

  useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((data) => {
        if (active) setEmail(data.email || '');
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin', { replace: true });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    let active = true;
    setBudgetLoaded(false);
    setBudgetLoadError('');

    async function loadBudget() {
      try {
        const remoteBudgets = await fetchAdminDashboardBudget();
        let nextBudgets = remoteBudgets;
        if (
          Object.keys(remoteBudgets).length === 0 &&
          Object.keys(savedBudgets.budgets).length > 0
        ) {
          await saveAdminDashboardBudget(savedBudgets.budgets);
          nextBudgets = savedBudgets.budgets;
        }
        if (active) {
          setBudgets(nextBudgets);
          setBudgetLoaded(true);
        }
      } catch (error) {
        if (active) {
          setBudgetLoadError(error.message || 'Failed to load dashboard budget.');
        }
      }
    }

    loadBudget();
    return () => {
      active = false;
    };
  }, [budgetLoadAttempt, savedBudgets]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
      setStorageError('');
    } catch {
      setStorageError('Your budget could not be saved in this browser.');
    }
  }, [budgets]);

  useEffect(() => {
    if (!budgetLoaded) return undefined;

    let active = true;
    const snapshot = JSON.stringify(budgets);
    latestBudgetSnapshot.current = snapshot;
    const timer = window.setTimeout(() => {
      setSaveStatus('Saving to database…');
      const save = () => saveAdminDashboardBudget(JSON.parse(snapshot));
      const request = saveQueue.current.then(save, save);
      saveQueue.current = request;
      request.then(
        () => {
          if (active && latestBudgetSnapshot.current === snapshot) {
            setSaveStatus('Saved to database.');
          }
        },
        (error) => {
          if (active && latestBudgetSnapshot.current === snapshot) {
            setSaveStatus(error.message || 'Dashboard budget could not be saved.');
          }
        }
      );
    }, 500);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [budgetLoaded, budgets]);

  useEffect(() => {
    if (!expenseToDelete) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') setExpenseToDelete(null);
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [expenseToDelete]);

  function updateMonth(update) {
    setBudgets((current) => ({
      ...current,
      [month]: { ...monthDataFor(current, month), ...update },
    }));
  }

  function updateExpense(id, update) {
    const currentExpense = expenses.find((expense) => expense.id === id);
    if (!currentExpense) return;

    if (update.is_regular === false) {
      setBudgets((current) => {
        const next = { ...current };
        MONTH_OPTIONS.forEach(({ value }) => {
          const data = monthDataFor(current, value);
          const monthExpenses = value === month
            ? data.expenses.map((expense) =>
              expense.id === id ? { ...expense, ...update } : expense
            )
            : data.expenses.filter((expense) => expense.id !== id);
          if (value === month || monthExpenses.length !== data.expenses.length) {
            next[value] = { ...data, expenses: monthExpenses };
          }
        });
        return next;
      });
      return;
    }

    const sharedUpdate = {};
    const hasSharedField = ['name', 'amount'].some((field) =>
      Object.prototype.hasOwnProperty.call(update, field)
    );
    if (Object.prototype.hasOwnProperty.call(update, 'name')) sharedUpdate.name = update.name;
    if (Object.prototype.hasOwnProperty.call(update, 'amount')) sharedUpdate.amount = update.amount;

    if (update.is_regular === true || (currentExpense.is_regular && hasSharedField)) {
      sharedUpdate.is_regular = true;
      setBudgets((current) => {
        const next = { ...current };
        MONTH_OPTIONS.forEach(({ value }) => {
          const data = monthDataFor(current, value);
          const exists = data.expenses.some((expense) => expense.id === id);
          const monthExpenses = exists
            ? data.expenses.map((expense) =>
              expense.id === id ? { ...expense, ...sharedUpdate } : expense
            )
            : [...data.expenses, { ...currentExpense, ...sharedUpdate, paid: false }];
          next[value] = { ...data, expenses: monthExpenses };
        });
        return next;
      });
      return;
    }

    updateMonth({
      expenses: expenses.map((expense) =>
        expense.id === id ? { ...expense, ...update } : expense
      ),
    });
  }

  function addExpense(event) {
    event.preventDefault();
    const name = newExpense.name.trim();
    const amount = Number(newExpense.amount);
    if (!name || !Number.isFinite(amount) || amount < 0) return;
    updateMonth({
      expenses: [
        ...expenses,
        {
          id: `${Date.now()}-${Math.random()}`,
          name,
          amount,
          enabled: true,
          paid: false,
          is_regular: false,
        },
      ],
    });
    setNewExpense({ name: '', amount: '' });
    setShowAddForm(false);
  }

  function removeExpense(id) {
    const expense = expenses.find((item) => item.id === id);
    if (expense?.is_regular) {
      setBudgets((current) => {
        const next = { ...current };
        MONTH_OPTIONS.forEach(({ value }) => {
          const data = monthDataFor(current, value);
          const monthExpenses = data.expenses.filter((item) => item.id !== id);
          if (monthExpenses.length !== data.expenses.length) {
            next[value] = { ...data, expenses: monthExpenses };
          }
        });
        return next;
      });
    } else {
      updateMonth({ expenses: expenses.filter((item) => item.id !== id) });
    }
    if (editingId === id) setEditingId(null);
  }

  function addTodo(event) {
    event.preventDefault();
    const name = newTodo.trim();
    if (!name) return;
    updateMonth({ todos: [...todos, { id: `${Date.now()}-${Math.random()}`, name, done: false }] });
    setNewTodo('');
  }

  function addToBuy(event) {
    event.preventDefault();
    const name = newToBuy.name.trim();
    const amount = Number(newToBuy.amount);
    if (!name || !Number.isFinite(amount) || amount < 0) return;
    updateMonth({
      toBuys: [
        ...toBuys,
        { id: `${Date.now()}-${Math.random()}`, name, amount, purchased: false },
      ],
    });
    setNewToBuy({ name: '', amount: '' });
  }

  return (
    <AdminShell
      title="My Monthly Budget"
      email={email}
      contentClassName="budget-content"
    >
      <section className="budget-page" aria-label={`${monthLabel} budget`}>
        {!budgetLoaded ? (
          <div className="budget-storage-error" role={budgetLoadError ? 'alert' : 'status'}>
            {budgetLoadError ? (
              <>
                <p>{budgetLoadError}</p>
                <button type="button" onClick={() => setBudgetLoadAttempt((attempt) => attempt + 1)}>
                  Retry loading
                </button>
              </>
            ) : 'Loading budget from database…'}
          </div>
        ) : (
          <>
        <div className="budget-toolbar">
          <label className="budget-control">
            <span>Month</span>
            <select value={month} onChange={(event) => setMonth(event.target.value)}>
              {MONTH_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="budget-control budget-income">
            <span>Monthly income</span>
            <span className="budget-income__input">
              <span aria-hidden="true">₹</span>
              <input
                aria-label="Monthly income"
                type="number"
                min="0"
                step="1"
                value={monthData.income}
                onChange={(event) =>
                  updateMonth({ income: Math.max(0, Number(event.target.value) || 0) })
                }
              />
            </span>
          </label>
        </div>

        <section className="budget-summary" aria-label="Monthly summary">
          <StatCard icon="savings" label="Expected savings" value={monthData.income - planned} tone="accent" />
          <StatCard icon="balance" label="Remaining balance" value={monthData.income - spent} />
          <StatCard icon="spent" label="Actually spent" value={spent} />
          <StatCard icon="pending" label="Pending payments" value={pending} />
        </section>

        <div className="budget-workspace">
          <section className="budget-expenses" aria-labelledby="budget-expenses-title">
            <div className="budget-expenses__header">
              <div>
                <h2 id="budget-expenses-title">Expenses</h2>
                <p>{expenses.length} planned {expenses.length === 1 ? 'expense' : 'expenses'} for {monthLabel}</p>
              </div>
              <button
                className="budget-add-toggle"
                type="button"
                onClick={() => setShowAddForm((visible) => !visible)}
                aria-expanded={showAddForm}
              >
                {showAddForm ? 'Cancel' : '+ Add expense'}
              </button>
            </div>

            {showAddForm ? (
              <form className="budget-add-form" onSubmit={addExpense}>
                <label>
                  <span className="budget-sr-only">Expense name</span>
                  <input
                    autoFocus
                    required
                    value={newExpense.name}
                    onChange={(event) =>
                      setNewExpense((current) => ({ ...current, name: event.target.value }))
                    }
                    placeholder="Expense name"
                  />
                </label>
                <label>
                  <span className="budget-sr-only">Amount in rupees</span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={newExpense.amount}
                    onChange={(event) =>
                      setNewExpense((current) => ({ ...current, amount: event.target.value }))
                    }
                    placeholder="Amount (₹)"
                  />
                </label>
                <button type="submit">Add expense</button>
              </form>
            ) : null}

            <div className="budget-table-wrap">
              <table className="budget-table">
                <thead>
                  <tr>
                    <th scope="col">Expense</th>
                    <th scope="col">Planned amount</th>
                    <th scope="col">Enabled</th>
                    <th scope="col">Regular</th>
                    <th scope="col">Status</th>
                    <th scope="col"><span className="budget-sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className={[
                        expense.paid ? 'is-paid' : '',
                        expense.enabled ? '' : 'is-disabled',
                      ].filter(Boolean).join(' ')}
                    >
                      <td>
                        {editingId === expense.id ? (
                          <input
                            className="budget-edit-input"
                            aria-label={`Edit ${expense.name} name`}
                            value={expense.name}
                            onChange={(event) => updateExpense(expense.id, { name: event.target.value })}
                          />
                        ) : (
                          <span className="budget-expense-name">{expense.name}</span>
                        )}
                      </td>
                      <td>
                        {editingId === expense.id ? (
                          <input
                            className="budget-edit-input budget-edit-input--amount"
                            aria-label={`Edit ${expense.name} planned amount`}
                            type="number"
                            min="0"
                            step="1"
                            value={expense.amount}
                            onChange={(event) =>
                              updateExpense(expense.id, {
                                amount: Math.max(0, Number(event.target.value) || 0),
                              })
                            }
                          />
                        ) : (
                          <span className="budget-amount">{formatRupees(expense.amount)}</span>
                        )}
                      </td>
                      <td>
                        <label className="budget-switch">
                          <input
                            type="checkbox"
                            checked={expense.enabled}
                            aria-label={`${expense.enabled ? 'Enabled' : 'Disabled'} expense: ${expense.name}`}
                            onChange={(event) =>
                              updateExpense(expense.id, { enabled: event.target.checked })
                            }
                          />
                          <span className="budget-switch__track" aria-hidden="true" />
                          <span>{expense.enabled ? 'Yes' : 'No'}</span>
                        </label>
                      </td>
                      <td>
                        <label className="budget-switch">
                          <input
                            type="checkbox"
                            checked={expense.is_regular}
                            aria-label={`${expense.is_regular ? 'Regular' : 'Non-regular'} expense: ${expense.name}`}
                            onChange={(event) =>
                              updateExpense(expense.id, { is_regular: event.target.checked })
                            }
                          />
                          <span className="budget-switch__track" aria-hidden="true" />
                          <span>{expense.is_regular ? 'Yes' : 'No'}</span>
                        </label>
                      </td>
                      <td>
                        <label className="budget-paid">
                          <input
                            type="checkbox"
                            checked={expense.paid}
                            disabled={!expense.enabled}
                            onChange={(event) =>
                              updateExpense(expense.id, { paid: event.target.checked })
                            }
                          />
                          <span>{expense.paid ? 'Paid' : 'Mark paid'}</span>
                        </label>
                      </td>
                      <td className="budget-row-actions">
                        <button
                          className="budget-row-action"
                          type="button"
                          aria-label={editingId === expense.id ? `Done editing ${expense.name}` : `Edit ${expense.name}`}
                          onClick={() =>
                            setEditingId((current) => current === expense.id ? null : expense.id)
                          }
                        >
                          {editingId === expense.id ? 'Done' : 'Edit'}
                        </button>
                        <button
                          className="budget-row-action budget-row-action--delete"
                          type="button"
                          aria-label={`Delete ${expense.name}`}
                          onClick={() => setExpenseToDelete(expense)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!expenses.length ? (
                    <tr>
                      <td className="budget-empty" colSpan="6">No expenses planned for this month yet.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <div className="budget-side-panels">
            <section className="budget-list-panel" aria-labelledby="budget-todos-title">
              <div className="budget-list-heading">
                <span className="budget-list-icon budget-list-icon--todo" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <path d="m8 12 2.5 2.5L16.5 8.5" />
                  </svg>
                </span>
                <div className="budget-list-heading__copy">
                  <h2 id="budget-todos-title">To-dos</h2>
                  <p>{todos.filter((todo) => todo.done).length} of {todos.length} complete</p>
                </div>
              </div>
              <form className="budget-list-add" onSubmit={addTodo}>
                <label>
                  <span className="budget-sr-only">New to-do</span>
                  <input
                    required
                    value={newTodo}
                    onChange={(event) => setNewTodo(event.target.value)}
                    placeholder="Add a to-do"
                  />
                </label>
                <button type="submit" aria-label="Add to-do">+</button>
              </form>
              <ul className="budget-checklist">
                {todos.map((todo) => (
                  <li key={todo.id} className={todo.done ? 'is-complete' : ''}>
                    <label>
                      <input
                        type="checkbox"
                        checked={todo.done}
                        onChange={(event) =>
                          updateMonth({
                            todos: todos.map((item) =>
                              item.id === todo.id ? { ...item, done: event.target.checked } : item
                            ),
                          })
                        }
                      />
                      <span>{todo.name}</span>
                    </label>
                    <button
                      type="button"
                      className="budget-row-action budget-row-action--delete"
                      aria-label={`Delete to-do ${todo.name}`}
                      onClick={() => updateMonth({ todos: todos.filter((item) => item.id !== todo.id) })}
                    >
                      ×
                    </button>
                  </li>
                ))}
                {!todos.length ? <li className="budget-list-empty">Nothing on your to-do list.</li> : null}
              </ul>
            </section>

            <section className="budget-list-panel" aria-labelledby="budget-tobuys-title">
              <div className="budget-list-heading">
                <span className="budget-list-icon budget-list-icon--buy" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8h16l-1.5 10h-13L4 8Z" />
                    <path d="m8 8 2-4m6 4-2-4" />
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="16" cy="21" r="1" />
                  </svg>
                </span>
                <div className="budget-list-heading__copy">
                  <h2 id="budget-tobuys-title">To-buys</h2>
                  <p>Purchases count as spent when checked</p>
                </div>
              </div>
              <form className="budget-list-add budget-list-add--buy" onSubmit={addToBuy}>
                <label>
                  <span className="budget-sr-only">New purchase name</span>
                  <input
                    required
                    value={newToBuy.name}
                    onChange={(event) =>
                      setNewToBuy((current) => ({ ...current, name: event.target.value }))
                    }
                    placeholder="What to buy"
                  />
                </label>
                <label>
                  <span className="budget-sr-only">Purchase amount in rupees</span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={newToBuy.amount}
                    onChange={(event) =>
                      setNewToBuy((current) => ({ ...current, amount: event.target.value }))
                    }
                    placeholder="₹"
                  />
                </label>
                <button type="submit" aria-label="Add to-buy">+</button>
              </form>
              <ul className="budget-checklist budget-checklist--buy">
                {toBuys.map((item) => (
                  <li key={item.id} className={item.purchased ? 'is-complete' : ''}>
                    <label>
                      <input
                        type="checkbox"
                        checked={item.purchased}
                        aria-label={`Mark purchased ${item.name}`}
                        onChange={(event) =>
                          updateMonth({
                            toBuys: toBuys.map((buy) =>
                              buy.id === item.id ? { ...buy, purchased: event.target.checked } : buy
                            ),
                          })
                        }
                      />
                      <span>{item.name}</span>
                    </label>
                    <span className="budget-buy-amount">{formatRupees(item.amount)}</span>
                    <button
                      type="button"
                      className="budget-row-action budget-row-action--delete"
                      aria-label={`Delete to-buy ${item.name}`}
                      onClick={() => updateMonth({ toBuys: toBuys.filter((buy) => buy.id !== item.id) })}
                    >
                      ×
                    </button>
                  </li>
                ))}
                {!toBuys.length ? <li className="budget-list-empty">Nothing on your shopping list.</li> : null}
              </ul>
            </section>
          </div>
        </div>
        {expenseToDelete ? (
          <div className="budget-modal-backdrop">
            <section
              className="budget-delete-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="budget-delete-title"
              aria-describedby="budget-delete-description"
            >
              <h2 id="budget-delete-title">Delete {expenseToDelete.name}?</h2>
              <p id="budget-delete-description">
                This expense will be removed from {monthLabel}. This action cannot be undone.
              </p>
              <div className="budget-delete-modal__actions">
                <button type="button" onClick={() => setExpenseToDelete(null)} autoFocus>
                  Cancel
                </button>
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    removeExpense(expenseToDelete.id);
                    setExpenseToDelete(null);
                  }}
                >
                  Delete expense
                </button>
              </div>
            </section>
          </div>
        ) : null}
        {storageError ? <p className="budget-storage-error" role="status">{storageError}</p> : null}
        {saveStatus ? <p className="budget-storage-error" role="status">{saveStatus}</p> : null}
          </>
        )}
      </section>
    </AdminShell>
  );
}

export default AdminDashboard;
