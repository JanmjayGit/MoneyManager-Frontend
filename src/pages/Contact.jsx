import Public from "../components/Public";
import { useState } from "react";
import { Mail, User, MessageSquare, Send } from "lucide-react";
import { toast } from "react-hot-toast";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const WEB3FORMS_ACCESS_KEY = "677d7ebb-93ba-41a0-a325-3cd3dd7bf6ff"; // web3forms key

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formDataToSend = new FormData();
    formDataToSend.append("access_key", WEB3FORMS_ACCESS_KEY);
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("subject", formData.subject);
    formDataToSend.append("message", formData.message);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formDataToSend,
      });

      if (response.ok) {
        setIsSubmitted(true);
        toast.success("Message sent successfully!");
        setFormData({ name: "", email: "", subject: "", message: "" });

        // Reset success state after 5 seconds
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Public
      title="Talk to"
      accent="us."
      copy={
        <>
          Questions about your ledger? Send a message or email{" "}
          <a href="mailto:prajapatijanmjay@gmail.com">
            prajapatijanmjay@gmail.com
          </a>
          .<br />
          Modern Valley, Kharar, Punjab 140301
        </>
      }
      heading="Contact MoneyManager"
      after={
        <section id="faq" className="paper questions">
          <h2>Common questions</h2>
          <details>
            <summary>How do I export my records?</summary>Open Income or Expense
            and choose Download for an Excel file.
          </details>
          <details>
            <summary>Can I use MoneyManager on my phone?</summary>Yes. Sign in
            from your mobile browser with the same account.
          </details>
          <details>
            <summary>Why is my monthly overview empty?</summary>Choose a month
            with recorded transactions. The balance above it covers all dates.
          </details>
        </section>
      }
    >
      {isSubmitted ? (
        <p role="status">Message sent. Thanks for getting in touch.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-white mb-2"
            >
              <User className="inline w-4 h-4 mr-2" />
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition duration-200 resize-none"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-white mb-2"
            >
              <Mail className="inline w-4 h-4 mr-2" />
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition duration-200 resize-none"
              placeholder="Enter your email address"
            />
          </div>

          <div>
            <label
              htmlFor="subject"
              className="block text-sm font-medium text-white mb-2"
            >
              <MessageSquare className="inline w-4 h-4 mr-2" />
              Subject
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 bg-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition duration-200 resize-none"
              placeholder="What is this regarding?"
            />
          </div>

          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium text-white mb-2"
            >
              <MessageSquare className="inline w-4 h-4 mr-2" />
              Message
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows={5}
              className="w-full px-4 py-3 bg-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition duration-200 resize-none"
              placeholder="Tell us more about your inquiry..."
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-6 py-3 flex justify-center items-center gap-2 font-medium"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
          </button>

          <p className="text-xs text-gray-300 text-center mt-4">
            Leave out account numbers, passwords and bank messages.
          </p>
        </form>
      )}
    </Public>
  );
};
export default Contact;
