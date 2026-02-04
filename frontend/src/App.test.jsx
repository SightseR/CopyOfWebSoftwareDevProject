// frontend/src/App.test.jsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";

// Helper: render App wrapped with router + auth
function renderWithProviders() {
  return render(
    <AuthProvider>
      {/* start at "/" – unauthenticated user should see login page */}
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("App", () => {
  it("renders the login page heading", () => {
    renderWithProviders();

    // From LoginPage.jsx: <h1 className="text-gradient">Welcome back</h1>
    const heading = screen.getByRole("heading", { name: /welcome back/i });
    expect(heading).toBeInTheDocument();
  });

  it("shows the Log in button", () => {
    renderWithProviders();

    const button = screen.getByRole("button", { name: /log in/i });
    expect(button).toBeInTheDocument();
  });
});
