"use client";
import { useEffect, useState } from "react";
import api from "../../lib/api";
import type { PlanName, SubscriptionPlan } from "@/types/organization";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (plan: PlanName) => void; // called when user picks a plan and clicks continue
}

// Static feature lists per plan
const FEATURES: Record<PlanName, { included: string[]; excluded: string[] }> = {
  free: {
    included: [
      "Up to 3 members",
      "Basic threat monitoring",
      "Security tips & quizzes",
    ],
    excluded: ["Analytics & reports", "Priority support", "SSO / SAML"],
  },
  pro: {
    included: [
      "Unlimited members",
      "Advanced threat analytics",
      "Full reports & exports",
      "Custom notice channels",
      "Priority support",
    ],
    excluded: ["SSO / SAML", "Audit logs", "Custom SLA"],
  },
  enterprise: {
    included: [
      "Everything in Pro",
      "SSO / SAML integration",
      "Audit logs & compliance",
      "Dedicated security advisor",
      "Custom SLA",
    ],
    excluded: [],
  },
};

const PRICE_LABEL = (p: SubscriptionPlan) => {
  if (p.name === "enterprise") return "Custom";
  if (p.price === 0) return "$0";
  return `$${(p.price / 100).toFixed(0)}`;
};

export default function SubscriptionPlanModal({
  isOpen,
  onClose,
  onContinue,
}: Props) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selected, setSelected] = useState<PlanName>("free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(false); // controls animation

  useEffect(() => {
    api
      .get("/payments/plans")
      .then((res) => setPlans(res.data.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Animate in/out
  useEffect(() => {
    if (isOpen) {
      // tiny delay so CSS transition fires
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleContinue = () => {
    onContinue(selected);
    onClose();
  };

  return (
    // Backdrop
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.2s ease",
      }}
    >
      {/* Modal panel */}
      <div
        onClick={(e) => e.stopPropagation()} // prevent backdrop close on inner click
        style={{
          background: "#0d0523",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "860px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "2rem",
          transform: visible
            ? "translateY(0) scale(1)"
            : "translateY(20px) scale(0.97)",
          transition:
            "transform 0.25s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s ease",
          opacity: visible ? 1 : 0,
          position: "relative",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1.25rem",
            right: "1.25rem",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "16px",
            lineHeight: 1,
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "rgba(255,255,255,0.12)";
            (e.currentTarget as HTMLButtonElement).style.color = "#fff";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "rgba(255,255,255,0.06)";
            (e.currentTarget as HTMLButtonElement).style.color =
              "rgba(255,255,255,0.5)";
          }}
        >
          ✕
        </button>

        {/* Header */}
        <div style={{ marginBottom: "1.75rem" }}>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: "rgba(167,139,250,0.7)",
              textTransform: "uppercase",
              marginBottom: "6px",
            }}
          >
            Step 1 of 2
          </p>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#fff",
              margin: 0,
            }}
          >
            Choose a subscription plan
          </h2>
          <p
            style={{
              fontSize: "13px",
              color: "rgba(255,255,255,0.4)",
              marginTop: "4px",
            }}
          >
            You can upgrade or change your plan at any time.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "3rem 0",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                border: "2px solid rgba(139,92,246,0.2)",
                borderTopColor: "#8b5cf6",
                animation: "spin 0.8s linear infinite",
              }}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            style={{
              textAlign: "center",
              color: "#f87171",
              padding: "2rem",
              fontSize: "13px",
            }}
          >
            Failed to load plans: {error}
          </div>
        )}

        {/* Plan cards */}
        {!loading && !error && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "12px",
                marginBottom: "1.5rem",
              }}
            >
              {plans.map((plan) => {
                const isSelected = selected === plan.name;
                const features = FEATURES[plan.name];

                return (
                  <button
                    key={plan.id}
                    onClick={() => setSelected(plan.name)}
                    style={{
                      textAlign: "left",
                      background: isSelected
                        ? "rgba(139,92,246,0.12)"
                        : "rgba(255,255,255,0.03)",
                      border: isSelected
                        ? "1.5px solid rgba(139,92,246,0.6)"
                        : "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "16px",
                      padding: "1.25rem",
                      cursor: "pointer",
                      position: "relative",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {/* Popular badge */}
                    {plan.name === "pro" && (
                      <span
                        style={{
                          position: "absolute",
                          top: "-10px",
                          left: "50%",
                          transform: "translateX(-50%)",
                          background:
                            "linear-gradient(to right, #7c3aed, #a855f7)",
                          color: "#fff",
                          fontSize: "10px",
                          fontWeight: 700,
                          padding: "2px 10px",
                          borderRadius: "20px",
                          whiteSpace: "nowrap",
                          letterSpacing: "0.04em",
                        }}
                      >
                        MOST POPULAR
                      </span>
                    )}

                    {/* Selection ring */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        marginBottom: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          border: isSelected
                            ? "none"
                            : "1.5px solid rgba(255,255,255,0.2)",
                          background: isSelected
                            ? "linear-gradient(to bottom right, #7c3aed, #a855f7)"
                            : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {isSelected && (
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 10 10"
                            fill="none"
                          >
                            <path
                              d="M1.5 5l2.5 2.5 4.5-4"
                              stroke="#fff"
                              strokeWidth={1.8}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                    </div>

                    {/* Plan name */}
                    <p
                      style={{
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "#fff",
                        margin: "0 0 2px",
                      }}
                    >
                      {plan.displayName}
                    </p>

                    {/* Price */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: "4px",
                        marginBottom: "14px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "24px",
                          fontWeight: 700,
                          color: isSelected
                            ? "#a78bfa"
                            : "rgba(255,255,255,0.8)",
                        }}
                      >
                        {PRICE_LABEL(plan)}
                      </span>
                      {plan.name !== "enterprise" && (
                        <span
                          style={{
                            fontSize: "12px",
                            color: "rgba(255,255,255,0.3)",
                          }}
                        >
                          / month
                        </span>
                      )}
                    </div>

                    {/* Divider */}
                    <div
                      style={{
                        height: "1px",
                        background: "rgba(255,255,255,0.06)",
                        marginBottom: "12px",
                      }}
                    />

                    {/* Features */}
                    <ul
                      style={{
                        listStyle: "none",
                        margin: 0,
                        padding: 0,
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      {features.included.map((f) => (
                        <li
                          key={f}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "7px",
                            fontSize: "12px",
                            color: "rgba(255,255,255,0.7)",
                          }}
                        >
                          <span
                            style={{
                              color: "#4ade80",
                              fontSize: "13px",
                              flexShrink: 0,
                            }}
                          >
                            ✓
                          </span>
                          {f}
                        </li>
                      ))}
                      {features.excluded.map((f) => (
                        <li
                          key={f}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "7px",
                            fontSize: "12px",
                            color: "rgba(255,255,255,0.2)",
                          }}
                        >
                          <span style={{ fontSize: "13px", flexShrink: 0 }}>
                            ✕
                          </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: "1rem",
                borderTop: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <p
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.3)",
                  margin: 0,
                }}
              >
                {selected === "pro"
                  ? "You'll be redirected to Stripe after filling the form."
                  : selected === "enterprise"
                    ? "Our team will contact you after you submit."
                    : "No payment required."}
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={onClose}
                  style={{
                    padding: "8px 18px",
                    borderRadius: "10px",
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.04)",
                    color: "rgba(255,255,255,0.5)",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleContinue}
                  style={{
                    padding: "8px 22px",
                    borderRadius: "10px",
                    border: "none",
                    background: "linear-gradient(to right, #7c3aed, #a855f7)",
                    color: "#fff",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
                    transition: "all 0.15s",
                  }}
                >
                  Continue
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M3 7h8M8 4l3 3-3 3"
                      stroke="#fff"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </>
        )}

        {/* Spin keyframe */}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
