import Public from "../components/Public";
import { Link } from "react-router-dom";
export default function AboutUs() {
  const signed = !!localStorage.getItem("token");
  return (
    <Public
      title="About"
      accent="MoneyManager"
      copy="A personal ledger for the questions that come up between paydays. How much came in? What went out? What changed since last month?"
      heading="How it works"
    >
      <h3>Keep one record</h3>
      <p>
        Add a salary payment, rent or a quick purchase. Choose categories that
        reflect how you spend.
      </p>
      <h3>Read your month</h3>
      <p>
        The dashboard separates your all-time balance from monthly savings and
        highlights expenses that may repeat.
      </p>
      <h3>Find the details</h3>
      <p>
        Search by name or date, then download your income or expense history to
        Excel.
      </p>
      <Link className="pill" to={signed ? "/dashboard" : "/signup"}>
        {signed ? "Open dashboard" : "Create account"}
      </Link>
    </Public>
  );
}
