import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line
} from "recharts";

export default function Home() {
  const [campaigns, setCampaigns] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  // Fetch campaigns
  const loadCampaigns = async (statusFilter) => {
    setLoading(true);
    try {
      let url = `${backendUrl}/campaigns`;
      if (statusFilter === "Active" || statusFilter === "Paused") {
        url += `?status=${statusFilter}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setCampaigns(data);
    } catch (err) {
      console.error("Failed to fetch campaigns", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns(filter);
    const interval = setInterval(() => loadCampaigns(filter), 10000);
    return () => clearInterval(interval);
  }, [filter]);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AF19FF", "#FF4C4C", "#1E90FF", "#FF69B4", "#32CD32", "#FFA500"];

  const pieData = campaigns.map(c => ({ name: c.name, value: c.clicks }));
  const barData = campaigns.map(c => ({ name: c.name, clicks: c.clicks, impressions: c.impressions }));
  const lineData = campaigns.map(c => ({ name: c.name, cost: c.cost }));

  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalCost = campaigns.reduce((sum, c) => sum + c.cost, 0).toFixed(2);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Campaign Analytics Dashboard</h1>

      {/* Filter */}
      <div style={{ margin: "20px 0" }}>
        <label>Filter: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          <option>Active</option>
          <option>Paused</option>
        </select>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        <div>
          <strong>Total Clicks:</strong> {totalClicks}
        </div>
        <div>
          <strong>Total Impressions:</strong> {totalImpressions}
        </div>
        <div>
          <strong>Total Cost:</strong> ₹{totalCost}
        </div>
      </div>

      {/* Table */}
      <table border="1" cellPadding="10" cellSpacing="0" style={{ width: "100%", marginBottom: "20px" }}>
        <thead>
          <tr>
            <th>Campaign Name</th>
            <th>Status</th>
            <th>Clicks</th>
            <th>Cost</th>
            <th>Impressions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="5">Loading...</td></tr>
          ) : campaigns.length === 0 ? (
            <tr><td colSpan="5">No campaigns found</td></tr>
          ) : (
            campaigns.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.status}</td>
                <td>{c.clicks}</td>
                <td>₹{Number(c.cost).toFixed(2)}</td>
                <td>{c.impressions}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Charts */}
      <div style={{ display: "flex", gap: "20px", overflowX: "auto" }}>
        {/* Pie Chart */}
        <div>
          <h3>Clicks Distribution (Pie Chart)</h3>
          <PieChart width={300} height={300}>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </div>

        {/* Bar Chart */}
        <div>
          <h3>Clicks vs Impressions (Bar Chart)</h3>
          <BarChart width={300} height={300} data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="clicks" fill="#8884d8" />
            <Bar dataKey="impressions" fill="#82ca9d" />
          </BarChart>
        </div>

        {/* Line Chart */}
        <div>
          <h3>Cost per Campaign (Line Chart)</h3>
          <LineChart width={300} height={300} data={lineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="cost" stroke="#ff7300" strokeWidth={2} />
          </LineChart>
        </div>
      </div>
    </div>
  );
}
