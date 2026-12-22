import { useEffect, useState } from "react";
import { CreditCard, RefreshCw } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../services/api";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function FeePayment() {
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFees = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/operations/fees/");
      setFees(Array.isArray(data) ? data : data?.results || []);
    } catch (requestError) {
      setError(requestError.message || "Unable to load fees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    apiFetch("/operations/fees/")
      .then((data) => {
        if (active) {
          setFees(Array.isArray(data) ? data : data?.results || []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load fees.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handlePayment = async (fee) => {
    setPayingId(fee.id);
    setError("");
    setSuccess("");

    try {
      const order = await apiFetch(
        `/operations/fees/${fee.id}/create-payment-order/`,
        {
          method: "POST",
          body: {},
        },
      );

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      const checkout = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "UNIVERA",
        description: fee.fee_type,
        order_id: order.order_id,
        prefill: {
          name: user?.fullName || user?.full_name || "",
          email: user?.email || "",
        },
        theme: {
          color: "#0B1F3A",
        },
        handler: async (paymentResponse) => {
          try {
            await apiFetch(
              `/operations/fees/${fee.id}/verify-payment/`,
              {
                method: "POST",
                body: {
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,
                  razorpay_signature:
                    paymentResponse.razorpay_signature,
                },
              },
            );
            setSuccess("Payment completed successfully.");
            await loadFees();
          } catch (requestError) {
            setError(
              requestError.message ||
                "Payment verification failed.",
            );
          } finally {
            setPayingId("");
          }
        },
        modal: {
          ondismiss: () => setPayingId(""),
        },
      });

      checkout.open();
    } catch (requestError) {
      setError(requestError.message || "Unable to start payment.");
      setPayingId("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#0B1F3A]">Fees & Payments</h2>
          <p className="mt-1 text-sm text-slate-500">
            Pay pending university fees securely with Razorpay.
          </p>
        </div>
        <button
          type="button"
          onClick={loadFees}
          disabled={loading}
          className="rounded-xl border border-slate-200 p-3 text-slate-600"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {fees.map((fee) => (
          <div
            key={fee.id}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-[#0B1F3A]">{fee.fee_type}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {fee.course_code ? `${fee.course_code} · ` : ""}Due{" "}
                  {fee.due_date}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  fee.status === "PAID"
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {fee.status}
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold text-[#0B1F3A]">
              INR {fee.amount}
            </p>
            {fee.status !== "PAID" && (
              <button
                type="button"
                onClick={() => handlePayment(fee)}
                disabled={payingId === fee.id}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-[#0B1F3A] disabled:opacity-60"
              >
                <CreditCard size={18} />
                {payingId === fee.id ? "Opening Checkout..." : "Pay Now"}
              </button>
            )}
          </div>
        ))}
        {!loading && fees.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
            No fee records are available.
          </div>
        )}
      </div>
    </div>
  );
}
