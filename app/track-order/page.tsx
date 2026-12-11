"use client";

import { useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Breadcrumb from "@/components/Breadcrumb";

const statusColor: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [order, setOrder] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = orderId.trim();
    if (!id) return;
    setLoading(true);
    setError("");
    setNeedsSignIn(false);
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`);
      if (res.status === 401) {
        // Order lookup requires a signed-in account (see app/api/orders/[id]/route.ts)
        setNeedsSignIn(true);
        setError("We couldn't find that order — check the order number, or sign in to view your orders.");
        setLoading(false);
        return;
      }
      if (res.status === 404) {
        setError("We couldn't find that order — check the order number, or sign in to view your orders.");
        setLoading(false);
        return;
      }
      if (!res.ok) throw new Error("Lookup failed");
      const data = await res.json();

      // If the shopper gave an email/phone, it must match the order's contact details
      const given = contact.trim().toLowerCase();
      if (given) {
        const orderEmail = (data.user?.email || "").toLowerCase();
        const orderPhone = (data.user?.phone || "").replace(/\D/g, "");
        const givenDigits = given.replace(/\D/g, "");
        const emailMatches = given.includes("@") && given === orderEmail;
        const phoneMatches = givenDigits.length >= 7 && givenDigits === orderPhone;
        if (!emailMatches && !phoneMatches) {
          setError("We couldn't find that order — check the order number, or sign in to view your orders.");
          setLoading(false);
          return;
        }
      }
      setOrder(data);
    } catch {
      setError("We couldn't find that order — check the order number, or sign in to view your orders.");
    }
    setLoading(false);
  };

  return (
    <div>
      <PageHeader title="Track Order" subtitle="Guest Tracking" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-6">
          <Breadcrumb items={[{ label: "Track Order" }]} />
        </div>

        <h2 className="font-heading text-2xl text-primary mb-2">Track Your Order</h2>
        <p className="font-body text-sm text-gray-500 mb-8">
          Enter your order number from your confirmation email. Order lookup requires an account —
          if you checked out as a guest, please sign in or contact us on WhatsApp.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white border border-gray-100 p-6 md:p-8">
          <div>
            <label className="block text-xs font-body text-gray-500 tracking-wider uppercase mb-2">Order Number *</label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
              placeholder="e.g. cm123abc0000"
              className="w-full border border-gray-200 px-4 py-3 font-body text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-body text-gray-500 tracking-wider uppercase mb-2">Email or Phone (optional)</label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="The email or phone used for the order"
              className="w-full border border-gray-200 px-4 py-3 font-body text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-accent text-white px-8 py-3 font-body text-sm tracking-[0.15em] uppercase hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            {loading ? "Looking up..." : "Track Order"}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm font-body">
            <p>{error}</p>
            {needsSignIn && (
              <p className="mt-2">
                <Link href="/account/orders" className="text-accent hover:underline">
                  Sign in to view your orders →
                </Link>
              </p>
            )}
          </div>
        )}

        {order && (
          <div className="mt-8 bg-white border border-gray-100 overflow-hidden">
            <div className="p-4 md:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-50">
              <div className="space-y-1">
                <p className="font-body text-xs text-gray-400">Order #{order.id.slice(-8)}</p>
                <p className="font-body text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 text-xs font-body rounded-full ${statusColor[order.status] || "bg-gray-100"}`}>
                  {order.status}
                </span>
                <span className="font-heading text-lg">PKR {order.total.toLocaleString()}</span>
              </div>
            </div>
            <div className="p-4 md:p-6 space-y-3">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between text-sm font-body">
                  <div>
                    <span className="text-primary">{item.product?.name || "Product"}</span>
                    <span className="text-gray-400 ml-2">× {item.quantity}</span>
                  </div>
                  <span className="font-medium">PKR {(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="px-4 md:px-6 py-3 bg-gray-50 text-xs font-body text-gray-400">
              {order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod} · {order.shippingCity}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
