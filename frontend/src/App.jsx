import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import TripList from "@/pages/trips/TripList";
import TripForm from "@/pages/trips/TripForm";
import ExpenseList from "@/pages/expenses/ExpenseList";
import ExpenseForm from "@/pages/expenses/ExpenseForm";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-svh bg-background">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-6 p-4">
            <h1 className="text-lg font-semibold">TransitOps</h1>
            <nav className="flex gap-4 text-sm">
              <Link to="/trips" className="text-muted-foreground hover:text-foreground">
                Trips
              </Link>
              <Link to="/expenses" className="text-muted-foreground hover:text-foreground">
                Expenses
              </Link>
            </nav>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<TripList />} />
          <Route path="/trips" element={<TripList />} />
          <Route path="/trips/new" element={<TripForm />} />
          <Route path="/trips/:id/edit" element={<TripForm />} />
          <Route path="/expenses" element={<ExpenseList />} />
          <Route path="/expenses/new" element={<ExpenseForm />} />
          <Route path="/expenses/:id/edit" element={<ExpenseForm />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
