import PasswordDialog from "./PasswordDialog";
import { Footer } from "./Public";
import { useState, useContext, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import { AppContext } from "../context/AppContext";
import { SIDE_BAR_DATA } from "../assets/assets";
import "./ledger.css";

export default function Dashboard({ children, hero }) {
  const { user, clearUser } = useContext(AppContext);
  const passwordDialog = useRef(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="ledger">
      <header>
        <div className="frame">
          <div className="mast">
            <Link className="brand" to="/dashboard">
              MoneyManager
            </Link>
            <nav data-open={open}>
              {SIDE_BAR_DATA.map((item) => (
                <NavLink key={item.id} to={item.path}>
                  {item.Label}
                </NavLink>
              ))}
            </nav>
            <button
              aria-label="Menu"
              className="mobileMenu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Menu />
            </button>
            <details>
              <summary aria-label="Account">
                {user?.profileImageUrl ? (
                  <img alt="" src={user.profileImageUrl} />
                ) : (
                  user?.fullName?.slice(0, 1) || "Me"
                )}
              </summary>
              <div>
                <strong>{user?.fullName}</strong>
                <button
                  className="changePassword"
                  onClick={(e) => {
                    e.currentTarget.closest("details").open = false;
                    passwordDialog.current.showModal();
                  }}
                >
                  Change password
                </button>
                <Link to="/about">About</Link>
                <Link to="/contact">Contact</Link>
                <Link to="/" onClick={clearUser}>
                  <LogOut />
                  Sign out
                </Link>
              </div>
            </details>
          </div>
          {hero}
        </div>
      </header>
      <main className={"frame " + (hero ? "overview" : "records")}>
        {hero || user ? children : <p>Loading account…</p>}
      </main>
      <PasswordDialog dialog={passwordDialog} />
      <Footer />
    </div>
  );
}
