import React, { useState } from "react";
import { AlertCircle, MessageSquare, X } from "lucide-react";
import { trackEvent } from "../services/analytics";
import "./FeedbackDialog.css";

const FEEDBACK_TYPES = [
  { value: "problem", label: "Something is not working" },
  { value: "suggestion", label: "I have a suggestion" },
  { value: "other", label: "Other feedback" },
];

export default function FeedbackDialog({ onClose }) {
  const [category, setCategory] = useState("problem");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submitFeedback = async (event) => {
    event.preventDefault();
    const normalizedMessage = message.trim();
    if (normalizedMessage.length < 10) {
      setError("Please describe the issue or suggestion in at least 10 characters.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          message: normalizedMessage,
          pagePath: window.location.pathname,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Feedback could not be sent. Please try again.");
      trackEvent("feedback_submitted", { feedback_type: category });
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.message || "Feedback could not be sent. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="feedback-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="feedback-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="feedback-close" type="button" onClick={onClose} aria-label="Close feedback form">
          <X size={20} />
        </button>
        {submitted ? (
          <div className="feedback-success">
            <MessageSquare size={30} aria-hidden="true" />
            <h2 id="feedback-title">Thank you</h2>
            <p>Your feedback has been saved. We will use it to improve Planify.</p>
            <button type="button" className="feedback-primary" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submitFeedback}>
            <div className="feedback-heading">
              <MessageSquare size={26} aria-hidden="true" />
              <div>
                <h2 id="feedback-title">Report a problem</h2>
                <p>Tell us what happened or what would make Planify better.</p>
              </div>
            </div>

            <label htmlFor="feedback-category">Type</label>
            <select id="feedback-category" value={category} onChange={(event) => setCategory(event.target.value)}>
              {FEEDBACK_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
            </select>

            <label htmlFor="feedback-message">Your message</label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="For example: I could not save my subject after pressing Add."
              maxLength={2000}
              rows={6}
              autoFocus
              required
            />
            <p className="feedback-privacy-note"><AlertCircle size={15} aria-hidden="true" /> Do not include passwords, private documents, or sensitive personal details.</p>
            {error && <p className="feedback-error" role="alert">{error}</p>}
            <div className="feedback-actions">
              <button type="button" className="feedback-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="feedback-primary" disabled={submitting}>
                {submitting ? "Sending…" : "Send feedback"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
