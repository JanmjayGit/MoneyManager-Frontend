import { createElement } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "motion/react";
import {
  ArrowRight,
  ShoppingBasket,
  TrainFront,
  Coffee,
  House,
  Wallet,
  Signal,
  BatteryFull,
} from "lucide-react";
import Public from "../components/Public";
import Ring from "../components/Ring";

const groups = [
  ["Housing", 12000, "#FF6200"],
  ["Food", 6000, "#ffcd94"],
  ["Travel", 3600, "#8ecabb"],
  ["Other", 2400, "#afa5ef"],
];
const activity = [
  [Coffee, "Coffee", "Today", "−₹180"],
  [TrainFront, "Metro pass", "Yesterday", "−₹650"],
  [ShoppingBasket, "Groceries", "12 May", "−₹1,260"],
  [House, "Rent", "5 May", "−₹12,000"],
  [Wallet, "Salary", "1 May", "+₹60,000"],
];
function Phone({ children, angle = 0 }) {
  return (
    <Motion.article
      className="phone"
      initial={{ y: 52, opacity: 0, rotate: 0 }}
      whileInView={{ y: 0, opacity: 1, rotate: angle }}
      viewport={{ once: true }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      <div className="status">
        9:41
        <i />
        <Signal size={14} />
        <BatteryFull size={18} />
      </div>
      {children}
    </Motion.article>
  );
}
export default function LandingPage() {
  return (
    <Public>
      <section className="pitch">
        <Motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Where did <em>your</em>
          <br />
          money go?
        </Motion.h1>
        <p>
          Follow every rupee from payday to month end. See what you earned,
          where you spent it and how much you kept.
        </p>
        <div className="actions">
          <Link className="pill" to="/signup">
            Start tracking <ArrowRight size={20} />
          </Link>
          <a href="#preview" className="pill pale">
            See a sample month
          </a>
        </div>
      </section>
      <figure id="preview">
        <figcaption>Sample dashboard · May</figcaption>
        <div className="phones">
          <Phone angle={-7}>
            <h3>Monthly overview</h3>
            <div className="miniBalance">
              Saved in May<strong>₹36,000</strong>
            </div>
            {[
              ["Income", "₹60,000", 100],
              ["Expenses", "₹24,000", 40],
              ["Savings", "₹36,000", 60],
            ].map(([label, value, width]) => (
              <div key={label} className="metric">
                <div>
                  {label}
                  <b>{value}</b>
                </div>
                <div className="rail">
                  <i style={{ width: width + "%" }} />
                </div>
              </div>
            ))}
            <p>60% of income saved</p>
          </Phone>
          <Phone>
            <h3>Spending by category</h3>
            <Ring groups={groups} />
            {groups.map(([label, value, color]) => (
              <div key={label} className="miniRow">
                <i style={{ background: color }} />
                {label}
                <b>₹{value.toLocaleString("en-IN")}</b>
              </div>
            ))}
          </Phone>
          <Phone angle={7}>
            <h3>Recent transactions</h3>
            {activity.map(([Icon, label, date, value]) => (
              <div className="miniRow" key={label}>
                {createElement(Icon, { size: 18 })}
                <div>
                  {label}
                  <small>{date}</small>
                </div>
                <b>{value}</b>
              </div>
            ))}
          </Phone>
        </div>
      </figure>
      <section className="steps">
        <h2>
          From receipts
          <br />
          to a monthly report.
        </h2>
        <div>
          <h3>Record a payment</h3>
          <p>Add a purchase or income with its date and category.</p>
          <h3>Compare months</h3>
          <p>
            Find your biggest expense category and see how it changed since last
            month.
          </p>
          <h3>Keep a copy</h3>
          <p>
            Download your entries as an Excel file or email them to yourself.
          </p>
        </div>
      </section>
      <section className="closing">
        <h2>
          What’s left
          <br /> <em>after payday?</em>
        </h2>
        <div className="actions">
          <Link to="/signup" className="pill">
            Create account <ArrowRight />
          </Link>
          <Link className="pill pale" to="/login">
            Sign in
          </Link>
        </div>
      </section>
    </Public>
  );
}
