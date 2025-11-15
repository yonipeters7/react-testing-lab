import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../components/App';

describe('Display Transactions Test Suite', () => {
  // Mock transaction data
  const mockTransactions = [
    {
      id: "1",
      date: "2019-12-01",
      description: "Paycheck from Bob's Burgers",
      category: "Income",
      amount: 1000
    },
    {
      id: "2",
      date: "2019-12-01",
      description: "South by Southwest Quinoa Bowl at Fresh & Co",
      category: "Food",
      amount: -10.55
    },
    {
      id: "3",
      date: "2019-12-02",
      description: "South by Southwest Quinoa Bowl at Fresh & Co",
      category: "Food",
      amount: -10.55
    }
  ];

  beforeEach(() => {
    // Set up mock fetch response before each test
    global.setFetchResponse(mockTransactions);
  });

  it('should display transactions on startup', async () => {
    // Render the App component
    render(<App />);

    // Wait for the transactions to be fetched and displayed
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Check that all mock transactions are displayed
    expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    const quinoaBowls = screen.getAllByText("South by Southwest Quinoa Bowl at Fresh & Co");
    expect(quinoaBowls.length).toBeGreaterThan(0);
    expect(screen.getByText("Income")).toBeInTheDocument();
    const foodCategories = screen.getAllByText("Food");
    expect(foodCategories.length).toBeGreaterThan(0);
  });

  it('should fetch transactions from the correct endpoint', async () => {
    // Render the App component
    render(<App />);

    // Wait for fetch to be called
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('http://localhost:6001/transactions');
    });
  });

  it('should display multiple transactions in a table', async () => {
    // Render the App component
    render(<App />);

    // Wait for transactions to load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Check that the table structure exists
    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Check that all three mock transactions are rendered
    const dates1 = screen.getAllByText("2019-12-01");
    expect(dates1.length).toBeGreaterThan(0);
    expect(screen.getByText("2019-12-02")).toBeInTheDocument();
  });

  it('should display transaction amounts correctly', async () => {
    // Render the App component
    render(<App />);

    // Wait for transactions to load
    await waitFor(() => {
      expect(screen.getByText("1000")).toBeInTheDocument();
    });

    // Check that amounts are displayed
    expect(screen.getByText("1000")).toBeInTheDocument();
    const negAmounts = screen.getAllByText("-10.55");
    expect(negAmounts.length).toBeGreaterThan(0);
  });
});
