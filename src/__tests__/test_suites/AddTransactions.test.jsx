import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import App from '../../components/App';

describe('Add Transactions Test Suite', () => {
  // Mock initial transaction data
  const mockTransactions = [
    {
      id: "1",
      date: "2019-12-01",
      description: "Paycheck from Bob's Burgers",
      category: "Income",
      amount: 1000
    }
  ];

  beforeEach(() => {
    // Set up mock fetch response before each test
    global.setFetchResponse(mockTransactions);
  });

  it('should add new transaction to the frontend', async () => {
    const user = userEvent.setup();

    // Mock the POST request response
    const newTransaction = {
      id: "2",
      date: "2019-12-15",
      description: "Coffee at Starbucks",
      category: "Food",
      amount: -5.50
    };

    // Set up fetch mock to return the new transaction on POST
    global.fetch = vi.fn((url, options) => {
      if (options && options.method === 'POST') {
        return Promise.resolve({
          json: () => Promise.resolve(newTransaction),
          ok: true,
          status: 201
        });
      }
      // Return initial transactions for GET
      return Promise.resolve({
        json: () => Promise.resolve(mockTransactions),
        ok: true,
        status: 200
      });
    });

    const { container } = render(<App />);

    // Wait for initial transactions to load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Find and fill out the form
    const descriptionInput = screen.getByPlaceholderText(/description/i);
    const categoryInput = screen.getByPlaceholderText(/category/i);
    const amountInput = screen.getByPlaceholderText(/amount/i);

    await user.type(descriptionInput, 'Coffee at Starbucks');
    await user.type(categoryInput, 'Food');
    await user.type(amountInput, '-5.50');

    // Find and submit the form
    const submitButton = screen.getByText(/add transaction/i);
    await user.click(submitButton);

    // Wait for the new transaction to appear in the UI
    await waitFor(() => {
      expect(screen.getByText('Coffee at Starbucks')).toBeInTheDocument();
    });

    // Verify the new transaction is displayed
    expect(screen.getByText('Coffee at Starbucks')).toBeInTheDocument();
  });

  it('should call POST request when adding a transaction', async () => {
    const user = userEvent.setup();

    // Set up fetch spy
    global.fetch = vi.fn((url, options) => {
      if (options && options.method === 'POST') {
        return Promise.resolve({
          json: () => Promise.resolve({
            id: "2",
            date: "2019-12-15",
            description: "Test Transaction",
            category: "Test",
            amount: -10
          }),
          ok: true,
          status: 201
        });
      }
      return Promise.resolve({
        json: () => Promise.resolve(mockTransactions),
        ok: true,
        status: 200
      });
    });

    const { container } = render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Fill out and submit form
    const descriptionInput = screen.getByPlaceholderText(/description/i);
    const categoryInput = screen.getByPlaceholderText(/category/i);
    const amountInput = screen.getByPlaceholderText(/amount/i);
    const submitButton = screen.getByText(/add transaction/i);

    await user.type(descriptionInput, 'Test Transaction');
    await user.type(categoryInput, 'Test');
    await user.type(amountInput, '-10');
    await user.click(submitButton);

    // Verify POST request was called
    await waitFor(() => {
      const postCalls = global.fetch.mock.calls.filter(call =>
        call[1] && call[1].method === 'POST'
      );
      expect(postCalls.length).toBeGreaterThan(0);
    });

    // Verify the POST was made to the correct endpoint
    const postCall = global.fetch.mock.calls.find(call =>
      call[1] && call[1].method === 'POST'
    );
    expect(postCall[0]).toBe('http://localhost:6001/transactions');
  });

  it('should include correct headers in POST request', async () => {
    const user = userEvent.setup();

    // Set up fetch spy
    global.fetch = vi.fn((url, options) => {
      if (options && options.method === 'POST') {
        return Promise.resolve({
          json: () => Promise.resolve({
            id: "2",
            date: "2019-12-15",
            description: "Test",
            category: "Test",
            amount: -10
          }),
          ok: true,
          status: 201
        });
      }
      return Promise.resolve({
        json: () => Promise.resolve(mockTransactions),
        ok: true,
        status: 200
      });
    });

    const { container } = render(<App />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText("Paycheck from Bob's Burgers")).toBeInTheDocument();
    });

    // Submit a transaction
    const descriptionInput = screen.getByPlaceholderText(/description/i);
    const categoryInput = screen.getByPlaceholderText(/category/i);
    const amountInput = screen.getByPlaceholderText(/amount/i);
    const submitButton = screen.getByText(/add transaction/i);

    await user.type(descriptionInput, 'Test');
    await user.type(categoryInput, 'Test');
    await user.type(amountInput, '-10');
    await user.click(submitButton);

    // Verify headers
    await waitFor(() => {
      const postCall = global.fetch.mock.calls.find(call =>
        call[1] && call[1].method === 'POST'
      );
      expect(postCall[1].headers['Content-Type']).toBe('application/json');
    });
  });
});
