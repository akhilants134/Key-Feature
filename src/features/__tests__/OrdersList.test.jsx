import { render, screen, waitFor } from "@testing-library/react";
import OrdersList from "../OrdersList";
import * as api from "../../api/orders";

jest.mock("../../api/orders");

afterEach(() => {
  jest.clearAllMocks();
});

describe("OrdersList", () => {
  describe("happy path", () => {
    // Protects the main list view so returned orders are visible to the user.
    test("renders each order name when the API returns data", async () => {
      api.fetchOrders.mockResolvedValue([
        {
          id: 1,
          name: "Order #1001",
          date: "2026-05-01",
          status: "Processing",
        },
        { id: 2, name: "Order #1002", date: "2026-05-02", status: "Delivered" },
      ]);

      render(<OrdersList />);

      await waitFor(() => {
        expect(screen.getByText("Order #1001")).toBeInTheDocument();
        expect(screen.getByText("Order #1002")).toBeInTheDocument();
      });
    });
  });

  describe("failure cases", () => {
    // Protects the error branch so users see a clear failure state instead of a blank screen.
    test("renders the error message when the API rejects", async () => {
      api.fetchOrders.mockRejectedValue(new Error("Network error"));

      render(<OrdersList />);

      await waitFor(() => {
        expect(
          screen.getByText(/something went wrong loading your orders/i),
        ).toBeInTheDocument();
      });
    });
  });

  describe("edge cases", () => {
    // Protects the empty state so users know there are simply no orders yet.
    test("shows the empty state and no list items when the API returns an empty array", async () => {
      api.fetchOrders.mockResolvedValue([]);

      render(<OrdersList />);

      await waitFor(() => {
        expect(screen.getByText(/no orders yet/i)).toBeInTheDocument();
      });

      expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    });
  });
});
