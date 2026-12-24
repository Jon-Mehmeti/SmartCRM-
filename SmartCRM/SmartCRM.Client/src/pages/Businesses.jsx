
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Building2 } from "lucide-react";

function Businesses() {
  const [businesses, setBusinesses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5139/api/Business");

      if (!response.ok) {
        throw new Error("Nuk u morën bizneset.");
      }

      const data = await response.json();
      setBusinesses(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  const filteredBusinesses = businesses.filter((business) =>
    business.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="dashboard-content">
      <header className="page-header">
        <div>
          <p className="breadcrumb">SmartCRM / Bizneset</p>
          <h1>Bizneset</h1>
          <p className="page-description">
            Menaxhoni bizneset dhe informacionet e tyre.
          </p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Shto biznes
        </button>
      </header>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Lista e bizneseve</h3>
            <p>{businesses.length} biznese të regjistruara</p>
          </div>
          <Building2 size={21} />
        </div>

        <div className="business-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Kërko biznes..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <p className="empty-state">Duke ngarkuar bizneset...</p>
        ) : error ? (
          <p className="empty-state error-state">{error}</p>
        ) : filteredBusinesses.length === 0 ? (
          <div className="empty-state">
            <Building2 size={30} />
            <strong>Nuk ka biznese për të shfaqur</strong>
            <span>Bizneset e regjistruara do të shfaqen këtu.</span>
          </div>
        ) : (
          <div className="table-container">
            <table className="business-table">
              <thead>
                <tr>
                  <th>Emri</th>
                  <th>Numri fiskal</th>
                  <th>Komuna</th>
                  <th>Sektori</th>
                  <th>Statusi</th>
                </tr>
              </thead>
              <tbody>
                {filteredBusinesses.map((business) => (
                  <tr key={business.id}>
                    <td>{business.name}</td>
                    <td>{business.fiscalNumber || "—"}</td>
                    <td>{business.municipality || "—"}</td>
                    <td>{business.sector || "—"}</td>
                    <td>{business.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Businesses;
