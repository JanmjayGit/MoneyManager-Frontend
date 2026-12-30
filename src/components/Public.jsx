import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, ArrowUp } from "lucide-react";
import { motion as Motion, MotionConfig } from "motion/react";
import "./ledger.css";
import "./site.css";

export function Footer({ signed = true }) {
  return (
    <footer className="foot">
      <div className="frame">
        <div className="columns">
          <div>
            <Link className="brand" to="/">
              MoneyManager
            </Link>
            <p>
              A personal ledger for everyday spending, earnings and savings.
            </p>
          </div>
          <div>
            <b>Explore</b>
            <Link to={signed ? "/dashboard" : "/"}>
              {signed ? "Dashboard" : "Home"}
            </Link>
            <Link to="/about">About</Link>
          </div>
          <div>
            <b>{signed ? "Records" : "Account"}</b>
            {signed ? (
              <>
                <Link to="/income">Income</Link>
                <Link to="/expense">Expenses</Link>
                <Link to="/category">Categories</Link>
              </>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/signup">Create account</Link>
              </>
            )}
          </div>
          <div>
            <b>Help</b>
            <Link to="/contact">Contact</Link>
            <Link to="/contact#faq">Common questions</Link>
          </div>
        </div>
        <div className="baseline">
          © {new Date().getFullYear()} MoneyManager
          <button onClick={() => window.scrollTo(0, 0)}>
            Back to top <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default function Public({
  children,
  title,
  accent,
  copy,
  heading,
  after,
}) {
  const signed = !!localStorage.getItem("token");
  const [open, toggle] = useState(false);
  return (
    <MotionConfig reducedMotion="user">
      <div className="ledger site">
        <header>
          <div className="frame mast">
            <Link className="brand" to="/">
              MoneyManager
            </Link>
            <nav data-open={open}>
              <NavLink to={signed ? "/dashboard" : "/"}>
                {signed ? "Dashboard" : "Home"}
              </NavLink>
              <NavLink to="/about">About</NavLink>
              <NavLink to="/contact">Contact</NavLink>
              {!signed && <NavLink to="/login">Sign in</NavLink>}
              {!signed && (
                <NavLink className="mobileJoin" to="/signup">
                  Create account
                </NavLink>
              )}
            </nav>
            {!signed && (
              <Link className="pill join" to="/signup">
                Create account
              </Link>
            )}
            <button
              className="mobileMenu"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              <Menu />
            </button>
          </div>
        </header>
        <main className="frame">
          {title ? (
            <div className="duo">
              <div>
                <h1>
                  {title}
                  <br />
                  <em>{accent}</em>
                </h1>
                <div className="intro">{copy}</div>
              </div>
              <Motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="paper"
              >
                <h2>{heading}</h2>
                {children}
              </Motion.section>
            </div>
          ) : (
            children
          )}
          {after}
        </main>
        <Footer signed={signed} />
      </div>
    </MotionConfig>
  );
}
