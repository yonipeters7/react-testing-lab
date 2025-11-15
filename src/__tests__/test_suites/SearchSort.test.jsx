import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../../components/App';

describe('Search and Sort Transactions Test Suite', () => {
  // Mock transaction data with diverse descriptions for search testing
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
      description: "Coffee at Starbucks",
      category: "Food",
      amount: -5.50
    },
    {
      id: "4",
      date: "2019-12-04",
      description: "Sunglasses, Urban Outfitters",
      category: "Fashion",
      amount: -24.99
    },
    {
      id: "5",
      date: "2019-12-06",
      description: "Chipotle Burrito Bowl",
      category: "Food",
      amount: -17.59
    }
  ];

  beforeEach(() => {
    // Set up mock fetch response before each test
    global.setFetchResponse(mockTransactions);
  });

  it('should filter transactions when search input changes', async () => {
    const user = userEvent.setup();

    render(<App />);

    // Wait for all transactions to load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Verify all transactions are initially displayed
    expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    expect(screen.getByText("Coffee at Starbucks")).toBeInTheDocument();
    expect(screen.getByText("Sunglasses, Urban Outfitters")).toBeInTheDocument();

    // Find the search input
    const searchInput = screen.getByPlaceholderText(/search your recent transactions/i);

    // Type in the search box
    await user.type(searchInput, 'coffee');

    // Wait for filtering to occur
    await waitFor(() => {
      // Coffee transaction should be visible
      expect(screen.getByText("Coffee at Starbucks")).toBeInTheDocument();
    });

    // Other non-matching transactions should not be visible
    expect(screen.queryByText("Sunglasses, Urban Outfitters")).not.toBeInTheDocument();
    expect(screen.queryByText("Paycheck from Bob's Burgers")).not.toBeInTheDocument();
  });

  it('should update page when search term changes', async () => {
    const user = userEvent.setup();

    render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search your recent transactions/i);

    // Search for "quinoa" which appears in description
    await user.type(searchInput, 'quinoa');

    await waitFor(() => {
      // Quinoa Bowl transaction should be visible
      expect(screen.getByText("South by Southwest Quinoa Bowl at Fresh & Co")).toBeInTheDocument();
    });

    // Other transactions should not be visible
    expect(screen.queryByText("Coffee at Starbucks")).not.toBeInTheDocument();

    // Clear and search for something else
    await user.clear(searchInput);
    await user.type(searchInput, 'burgers');

    await waitFor(() => {
      // Should now show the Burgers transaction
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Other transactions should not be visible
    expect(screen.queryByText("Sunglasses, Urban Outfitters")).not.toBeInTheDocument();
    expect(screen.queryByText("South by Southwest Quinoa Bowl at Fresh & Co")).not.toBeInTheDocument();
  });

  it('should show all transactions when search is empty', async () => {
    const user = userEvent.setup();

    render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search your recent transactions/i);

    // Search for something
    await user.type(searchInput, 'coffee');

    await waitFor(() => {
      expect(screen.getByText("Coffee at Starbucks")).toBeInTheDocument();
    });

    // Clear the search
    await user.clear(searchInput);

    // All transactions should be visible again
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
      expect(screen.getByText("Coffee at Starbucks")).toBeInTheDocument();
      expect(screen.getByText("Sunglasses, Urban Outfitters")).toBeInTheDocument();
      expect(screen.getByText("Chipotle Burrito Bowl")).toBeInTheDocument();
    });
  });

  it('should perform case-insensitive search', async () => {
    const user = userEvent.setup();

    render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search your recent transactions/i);

    // Search with uppercase
    await user.type(searchInput, 'COFFEE');

    await waitFor(() => {
      // Should still find "Coffee at Starbucks"
      expect(screen.getByText("Coffee at Starbucks")).toBeInTheDocument();
    });

    // Other transactions should not be visible
    expect(screen.queryByText("Sunglasses, Urban Outfitters")).not.toBeInTheDocument();
  });

  it('should handle search with no matches', async () => {
    const user = userEvent.setup();

    render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search your recent transactions/i);

    // Search for something that doesn't exist
    await user.type(searchInput, 'xyz123nonexistent');

    await waitFor(() => {
      // No transactions should be visible
      expect(screen.queryByText("Paycheck from Bob's Burgers")).not.toBeInTheDocument();
      expect(screen.queryByText("Coffee at Starbucks")).not.toBeInTheDocument();
      expect(screen.queryByText("Sunglasses, Urban Outfitters")).not.toBeInTheDocument();
    });
  });
});
