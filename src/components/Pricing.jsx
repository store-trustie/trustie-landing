"use client";

import { useState } from "react";
import { Check, Sparkles, X } from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Free Plan",
    monthlyPrice: "$0",
    annualPrice: "$0",
    description: "Essential features for growing stores.",
    features: [
      { name: "15 Review Imports", included: true },
      { name: "Unlimited Text Reviews", included: true },
      { name: "Product Review Widgets", included: true },
      { name: "Manual Review Publishing", included: true },
      { name: "Manual Replies", included: true },
      { name: "10 AI Credits For Reviews & Q&A", included: true },
      { name: "Photo & Video Reviews", included: false },
      { name: "Smart Autopilot Publishing", included: false },
      { name: "AI Auto Reply Generation", included: false },
      { name: "Review Request Email Automation", included: false },
    ],
    buttonText: "Start for Free",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro Plan",
    monthlyPrice: "$9.90",
    annualPrice: "$99.90",
    trialNote: "7-day free trial included",
    description: "For stores looking to automate sales and build trust.",
    features: [
      { name: "Unlimited Review Imports", included: true },
      { name: "Everything In Free + Photo/Video Reviews", included: true },
      { name: "All Premium Widgets", included: true },
      { name: "Smart Autopilot Publishing", included: true },
      { name: "AI Auto Reply Generation", included: true },
      { name: "200 AI Credits / month For Reviews & Q&A", included: true },
      { name: "Review Request Email Automation", included: true },
    ],
    buttonText: "Start 7-Day Free Trial",
    popular: true,
  },
];

const creditPacks = [
  {
    id: "credits_50",
    credits: 50,
    price: "$4.99",
    unitPrice: "$0.100/credit",
    popular: false,
  },
  {
    id: "credits_200",
    credits: 200,
    price: "$14.99",
    unitPrice: "$0.075/credit",
    popular: true,
  },
  {
    id: "credits_500",
    credits: 500,
    price: "$29.99",
    unitPrice: "$0.060/credit",
    popular: false,
  },
];

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState("monthly");
  const isAnnual = billingCycle === "annual";

  return (
    <section id="pricing" className="landing-section">
      <div className="text-center mb-10">
        <div className="feature-badge mb-4">
          <span>Pricing</span>
        </div>
        <h2 className="section-heading mb-4">
          Simple, transparent pricing
        </h2>
        <p className="section-subheading max-w-2xl mx-auto">
          No hidden fees. Pick the plan that suits you best and upgrade anytime.
        </p>

        {/* Monthly / Annual Billing Toggle */}
        <div className="mt-8 inline-flex items-center bg-[#F4F6F8] p-1.5 rounded-2xl border border-[#EBEBEB]">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              !isAnnual
                ? "bg-white text-[#111] shadow-xs border border-[#E5E7EB]"
                : "text-[#6B7280] hover:text-[#111] border border-transparent"
            }`}
          >
            Monthly billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("annual")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all inline-flex items-center gap-2 cursor-pointer ${
              isAnnual
                ? "bg-white text-[#111] shadow-xs border border-[#E5E7EB]"
                : "text-[#6B7280] hover:text-[#111] border border-transparent"
            }`}
          >
            <span>Annual billing</span>
            <span className="bg-[#0089FF]/10 text-[#0089FF] text-xs font-bold px-2 py-0.5 rounded-full">
              Save 16%
            </span>
          </button>
        </div>
      </div>

      {/* Subscription Plans */}
      <div className="flex flex-col md:flex-row gap-8 justify-center items-center md:items-stretch">
        {plans.map((plan) => {
          const isPro = plan.id === "pro";
          const displayPrice = isPro ? (isAnnual ? plan.annualPrice : plan.monthlyPrice) : plan.monthlyPrice;
          const displayPeriod = isPro ? (isAnnual ? "/yr" : "/mo") : null;

          return (
            <div
              key={plan.id}
              className={`w-full max-w-sm flex flex-col bg-white rounded-3xl p-8 border ${
                plan.popular
                  ? "border-[#0089FF] shadow-[0_20px_40px_rgba(0,137,255,0.12)] relative z-10 scale-100 md:scale-105"
                  : "border-[#EBEBEB] shadow-[0_12px_24px_rgba(0,0,0,0.04)] mt-0 md:mt-4 mb-0 md:mb-4"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#0089FF] text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                  Most Popular
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xl font-bold text-[#111] mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold text-[#111] tracking-tight">{displayPrice}</span>
                  {displayPeriod && <span className="text-[#6B7280] font-medium">{displayPeriod}</span>}
                </div>
                {isPro && (
                  <p className="text-xs font-medium text-[#0089FF] mt-2">
                    {isAnnual
                      ? "Or $9.90/month · Save 16% annually · 7-day free trial"
                      : "Or $99.90/year (save 16%) · 7-day free trial"}
                  </p>
                )}
                <p className="text-[#6B7280] text-sm mt-3">{plan.description}</p>
              </div>

              <div className="flex-1 mb-8">
                <ul className="space-y-4">
                  {plan.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-3">
                      {feature.included ? (
                        <div className="w-5 h-5 rounded-full bg-[#0089FF]/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-[#0089FF]" strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-[#F3F4F6] flex items-center justify-center shrink-0 mt-0.5">
                          <X className="w-3 h-3 text-[#9CA3AF]" strokeWidth={3} />
                        </div>
                      )}
                      <span className={`text-sm font-medium ${feature.included ? "text-[#111]" : "text-[#9CA3AF]"}`}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="https://apps.shopify.com/trustie-reviews"
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full inline-flex justify-center items-center px-6 py-4 rounded-xl text-[15px] font-semibold transition-all ${
                  plan.popular
                    ? "bg-[#0089FF] hover:bg-[#0076e0] text-white shadow-[0_4px_12px_rgba(0,137,255,0.3)] hover:-translate-y-0.5"
                    : "bg-white hover:bg-[#F9FAFB] text-[#111] border border-[#EBEBEB] hover:border-[#D1D5DB]"
                }`}
              >
                {plan.buttonText}
              </a>
            </div>
          );
        })}
      </div>

      {/* Optional One-Time AI Credit Packs */}
      <div className="mt-16 max-w-4xl mx-auto bg-white rounded-3xl p-8 md:p-10 border border-[#EBEBEB] shadow-[0_12px_24px_rgba(0,0,0,0.04)]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 bg-[#0089FF]/10 text-[#0089FF] text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Optional One-Time Top-Ups</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-bold text-[#111]">
            Additional AI Credit Packs
          </h3>
          <p className="text-sm text-[#6B7280] mt-2 max-w-xl mx-auto">
            Need more AI replies for reviews and Q&amp;A? Purchase optional one-time AI credit packs anytime inside the app. Bonus credits never expire and carry over between billing periods.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {creditPacks.map((pack) => (
            <div
              key={pack.id}
              className={`relative rounded-2xl p-6 flex flex-col justify-between border transition-all ${
                pack.popular
                  ? "border-2 border-[#0089FF] bg-[#0089FF]/[0.02]"
                  : "border-[#EBEBEB] bg-white"
              }`}
            >
              {pack.popular && (
                <span className="absolute -top-3 right-4 bg-[#0089FF] text-white text-[11px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
                  Popular
                </span>
              )}
              <div>
                <div className="text-3xl font-extrabold text-[#111]">{pack.credits}</div>
                <div className="text-xs font-medium text-[#6B7280] mt-0.5">AI Credits</div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-[#111]">{pack.price}</span>
                  <span className="text-xs text-[#6B7280]">({pack.unitPrice})</span>
                </div>
                <p className="text-xs text-[#6B7280] mt-2">
                  One-time charge · Never expires
                </p>
              </div>
              <a
                href="https://apps.shopify.com/trustie-reviews"
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 w-full inline-flex justify-center items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  pack.popular
                    ? "bg-[#0089FF] hover:bg-[#0076e0] text-white"
                    : "bg-[#111] hover:bg-[#222] text-white"
                }`}
              >
                Available in App
              </a>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-[#6B7280] mt-6">
          All charges are billed in USD through Shopify Billing. Pro subscriptions include a 7-day free trial and can be canceled anytime. Optional AI credit packs are one-time purchases.
        </p>
      </div>
    </section>
  );
}
