
import {
  Building2,
  Users,
  CalendarCheck,
  Gift,
  Clock3,
  CheckCircle2
} from "lucide-react";
import { useEffect, useState } from "react";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  const translateActivity = (value) => ({
    Pending: "Në pritje",
    Completed: "E përfunduar",
    Task: "Detyrë",
    Call: "Telefonatë",
    Meeting: "Takim"
  })[value] ?? value;

  useEffect(() => {
    fetch("http://localhost:5139/api/Dashboard")
      .then(response => {
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        return response.json();
      })
      .then(setDashboard)
      .catch(requestError => setError(requestError.message));
  }, []);

  const statistics = [
    { title: "Biznese gjithsej", value: dashboard?.totalBusinesses ?? "—", detail: "Biznese të regjistruara", icon: Building2 },
    { title: "Kontakte gjithsej", value: dashboard?.totalContacts ?? "—", detail: "Kontakte të bizneseve", icon: Users },
    { title: "Aktivitete gjithsej", value: dashboard?.totalActivities ?? "—", detail: "Aktivitete të regjistruara", icon: CalendarCheck },
    { title: "Grantet e disponueshme", value: dashboard?.openGrants ?? "—", detail: "Mundësi financimi aktive", icon: Gift }
  ];

  return (
    <main className="dashboard-content">
      <header className="page-header">
        <div>
          <p className="breadcrumb">Punëtoria / Paneli kryesor</p>
          <h1>Paneli kryesor</h1>
          <p className="page-description">
            Mirë se u kthyet. Ja një përmbledhje e CRM-së suaj.
          </p>
        </div>

        <div className="header-date">
          <Clock3 size={17} />
          <span>Punëtoria SmartCRM</span>
        </div>
      </header>

      <section className="statistics-grid">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-card-top">
                <span>{item.title}</span>
                <div className="stat-icon">
                  <Icon size={21} />
                </div>
              </div>

              <h2>{item.value}</h2>
              <p>{item.detail}</p>
            </div>
          );
        })}
      </section>

      <section className="dashboard-panels">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Aktivitetet e fundit</h3>
              <p>Aktivitetet e regjistruara së fundmi</p>
            </div>
            <CalendarCheck size={20} />
          </div>

          {error ? (
            <div className="empty-state error-state">
              <strong>Nuk u vendos lidhja me sistemin</strong>
              <span>{error}</span>
            </div>
          ) : dashboard?.recentActivities?.length ? (
            <div>
              {dashboard.recentActivities.map(activity => (
                <div className="activity-row" key={activity.id}>
                  <div>
                    <strong>{activity.title}</strong>
                    <span>{translateActivity(activity.type)} · {translateActivity(activity.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <CalendarCheck size={30} />
              <strong>Nuk ka aktivitete për të shfaqur</strong>
              <span>Aktivitetet do të shfaqen këtu sapo të regjistrohen.</span>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Përmbledhja e detyrave</h3>
              <p>Ndiqni progresin e punës suaj</p>
            </div>
            <CheckCircle2 size={20} />
          </div>

          <div className="task-summary">
            <div className="task-summary-item">
              <span>Detyra në pritje</span>
              <strong>{dashboard?.pendingActivities ?? 0}</strong>
            </div>

            <div className="task-summary-item">
              <span>Detyra të përfunduara</span>
              <strong>{dashboard?.completedActivities ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
