import {
  LayoutDashboard,
  Building2,
  Users,
  CalendarCheck,
  Gift,
  Settings,
  LogOut
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", displayLabel: "Paneli kryesor", icon: LayoutDashboard },
  { label: "Businesses", displayLabel: "Bizneset", icon: Building2 },
  { label: "Contacts", displayLabel: "Kontaktet", icon: Users },
  { label: "Activities", displayLabel: "Aktivitete", icon: CalendarCheck },
  { label: "Grants", displayLabel: "Grantet", icon: Gift }
];

function Sidebar({ activePage = "Dashboard", onNavigate = () => {} }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>
        <div>
          <h2>SmartCRM</h2>
          <span>Menaxhimi i biznesit</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="menu-heading">PUNËTORIA</p>

        <nav className="sidebar-menu">
          {menuItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.label}
                onClick={() => onNavigate(item.label)}
                className={`menu-item ${activePage === item.label ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.displayLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <a href="#" className="menu-item">
          <Settings size={19} />
          <span>Cilësimet</span>
        </a>

        <a href="#" className="menu-item">
          <LogOut size={19} />
          <span>Dil nga llogaria</span>
        </a>

        <div className="profile-card">
          <div className="profile-avatar">A</div>
          <div>
            <strong>Administratori</strong>
            <span>Llogaria e administratorit</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
