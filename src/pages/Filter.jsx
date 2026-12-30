import { useState } from "react";
import Dashboard from "../components/Dashboard";
import UseUser from "../hooks/UseUser";
import { Rows } from "../components/RecordBook";
import axiosConfig from "../util/axiosConfig";
import API_ENDPOINTS from "../util/apiEndpoints";
import toast from "react-hot-toast";

const Filter = () => {
  UseUser();

  const [type, setType] = useState("income");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [keyword, setKeyword] = useState("");
  const [sortField, setSortField] = useState("date");
  const [transactions, setTransactions] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axiosConfig.post(API_ENDPOINTS.APPLY_FILTERS, {
        type,
        startDate: startDate || "0001-01-01",
        endDate: endDate || null,
        keyword,
        sortField,
        sortOrder,
      });
      setTransactions({ rows: response.data, type });
    } catch (error) {
      toast.error(
        error.message || "Failed to fetch transations. Please try again",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dashboard>
      <div className="book">
        <div className="bookTitle">
          <h1>Find transactions</h1>
        </div>
        <section className="paper">
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 gap-4"
          >
            <div>
              <label
                className="block text-sm font-medium text-white mb-1"
                htmlFor="type"
              >
                Type
              </label>
              <select
                value={type}
                id="type"
                className="w-full bg-gray-700 text-white border border-gray-600 px-3 py-2 rounded"
                onChange={(e) => setType(e.target.value)}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="startdate"
                className="block text-sm font-medium text-white mb-1"
              >
                Start Date
              </label>
              <input
                value={startDate}
                type="date"
                id="startdate"
                className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-1.5"
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="enddate"
                className="block text-sm font-medium text-white mb-1"
              >
                End Date
              </label>
              <input
                value={endDate}
                type="date"
                id="enddate"
                className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-1.5"
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="sortfield"
                className="block text-sm font-medium text-white mb-1"
              >
                Sort By
              </label>
              <select
                value={sortField}
                id="sortfield"
                className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2"
                onChange={(e) => setSortField(e.target.value)}
              >
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="category.name">Category</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sortorder"
                className="block text-sm font-medium text-white mb-1"
              >
                Sort Order
              </label>
              <select
                value={sortOrder}
                id="sortorder"
                className="w-full bg-gray-700 text-white border border-gray-600 rounded px-3 py-2"
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
            <div className="sm:col-span-1 md:col-span-1 flex items-end">
              <div className="w-full">
                <label
                  htmlFor="keyword"
                  className="block text-sm font-medium text-white mb-1"
                >
                  Search
                </label>
                <input
                  value={keyword}
                  type="text"
                  placeholder="Transaction name"
                  id="keyword"
                  className="w-full rounded bg-gray-700 text-white placeholder-gray-400 border border-gray-600 px-3 py-1.5"
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <button disabled={loading} className="pill sm:col-span-3">
              {loading ? "Searching…" : "Apply filters"}
            </button>
          </form>
        </section>
        <section className="paper">
          <h3>Results {transactions && "· " + transactions.rows.length}</h3>
          {!transactions ? (
            <p>Choose a transaction type and apply your filters.</p>
          ) : transactions.rows.length ? (
            <Rows {...transactions} />
          ) : (
            <p>No matches. Try a wider date range.</p>
          )}
        </section>
      </div>
    </Dashboard>
  );
};
export default Filter;
