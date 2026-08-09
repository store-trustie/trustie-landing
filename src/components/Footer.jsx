"use client";

import { useState } from "react";

export default function Footer() {
  const [status, setStatus] = useState("idle"); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");
    
    const formData = new FormData(e.target);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message")
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      setStatus("success");
      e.target.reset();
    } catch (error) {
      console.error(error);
      setStatus("error");
      setErrorMessage("There was an error sending your message. Please try again later.");
    }
  };

  return (
    <footer id="contact" className="footer-container mt-12 scroll-mt-10">
      <div className="landing-section py-16 md:py-24">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
          
          {/* Left Column: Brand & Links */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <a href="/" className="flex items-center gap-2 mb-4 font-bold text-xl text-[#0F172A] no-underline">
                <img src="/default-logo.svg" alt="Trustie Logo" width={28} height={28} className="object-contain" />
                <span className="tracking-tight text-xl font-bold">Trustie</span>
              </a>
              <p className="text-[#64748B] text-[15px] max-w-sm mb-6 leading-relaxed">
                All-in-one social proof, review, and Q&A automation for your Shopify stores.
              </p>

              {/* Social Media Links */}
              <div className="flex items-center gap-3 mb-8">
                <a
                  href="https://apps.shopify.com/trustie-reviews"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Shopify App Store"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-[#0089FF]/10 text-slate-600 hover:text-[#0089FF] border border-slate-200/80 flex items-center justify-center transition-all hover:-translate-y-0.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.9559 4.6142C19.9386 4.49325 19.8349 4.42414 19.7485 4.42414C19.6622 4.42414 17.9516 4.38958 17.9516 4.38958C17.9516 4.38958 16.5176 3.00735 16.3794 2.85185C16.2411 2.71363 15.9647 2.74818 15.861 2.78274C15.861 2.78274 15.5846 2.86913 15.1353 3.00735C15.0662 2.76546 14.9453 2.47174 14.7898 2.16074C14.2887 1.19317 13.5285 0.674836 12.63 0.674836C12.5609 0.674836 12.5091 0.674836 12.44 0.692114C12.4054 0.657558 12.3882 0.623002 12.3536 0.605724C11.9562 0.191055 11.4552 -0.0162801 10.8504 0.000997787C9.69281 0.0355536 8.53519 0.882171 7.5849 2.36807C6.92834 3.42202 6.42728 4.73514 6.27178 5.75454C4.94138 6.16921 4.00838 6.46293 3.97382 6.46293C3.29998 6.67027 3.28271 6.68754 3.19632 7.32683C3.16176 7.81061 1.39941 21.4429 1.39941 21.4429L16.1893 24L22.5994 22.4104C22.5821 22.4104 19.9732 4.73514 19.9559 4.6142ZM14.3924 3.24924C14.0468 3.35291 13.6667 3.47386 13.2521 3.61208C13.2521 3.02463 13.1657 2.19529 12.9065 1.50418C13.7877 1.6424 14.2196 2.64452 14.3924 3.24924ZM12.4745 3.83669C11.697 4.07858 10.8504 4.33775 10.0038 4.59692C10.2457 3.68119 10.6949 2.78274 11.2478 2.17801C11.4552 1.9534 11.7489 1.71151 12.0772 1.57329C12.4227 2.24712 12.4918 3.19741 12.4745 3.83669ZM10.885 0.778503C11.1614 0.778503 11.386 0.830337 11.5761 0.96856C11.2651 1.12406 10.9541 1.36595 10.6776 1.67695C9.9347 2.47174 9.36453 3.69847 9.13991 4.89064C8.43152 5.11526 7.7404 5.32259 7.1184 5.51265C7.53307 3.62936 9.10536 0.830337 10.885 0.778503Z" />
                    <path d="M12.6301 7.72415L11.8872 10.5059C11.8872 10.5059 11.0579 10.1258 10.073 10.1949C8.62167 10.2813 8.62167 11.197 8.62167 11.4216C8.70806 12.6656 11.9736 12.9421 12.1636 15.862C12.3019 18.16 10.9542 19.7323 8.9845 19.8532C6.63471 19.9742 5.33887 18.5919 5.33887 18.5919L5.83993 16.4668C5.83993 16.4668 7.15305 17.4516 8.18972 17.3825C8.86356 17.3479 9.12273 16.7778 9.08817 16.3977C8.9845 14.7735 6.32371 14.8772 6.15093 12.1991C6.01271 9.953 7.48133 7.68959 10.7296 7.48226C11.9909 7.39587 12.6301 7.72415 12.6301 7.72415Z" fill="#F8FAFC" />
                  </svg>
                </a>

                <a
                  href="https://x.com/trustie_reivews"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-[#0089FF]/10 text-slate-600 hover:text-[#0089FF] border border-slate-200/80 flex items-center justify-center transition-all hover:-translate-y-0.5"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>

                <a
                  href="https://www.youtube.com/@trustie-store"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-[#0089FF]/10 text-slate-600 hover:text-[#0089FF] border border-slate-200/80 flex items-center justify-center transition-all hover:-translate-y-0.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>

                <a
                  href="https://www.trustpilot.com/review/trustie.store"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Trustpilot Reviews"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-[#0089FF]/10 text-slate-600 hover:text-[#0089FF] border border-slate-200/80 flex items-center justify-center transition-all hover:-translate-y-0.5"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                  </svg>
                </a>
              </div>
              
              <div className="grid grid-cols-2 gap-8 max-w-sm">
                <div>
                  <h4 className="text-[#0F172A] font-bold mb-4 text-base">Product</h4>
                  <ul className="space-y-3 text-[15px]">
                    <li><a href="/#features" className="footer-link">Features</a></li>
                    <li><a href="/#how-it-works" className="footer-link">How It Works</a></li>
                    <li><a href="/#pricing" className="footer-link">Pricing</a></li>
                    <li><a href="/#faq" className="footer-link">FAQ</a></li>
                    <li><a href="/blog" className="footer-link font-semibold text-[#0089FF]">Blog</a></li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-[#0F172A] font-bold mb-4 text-base">Connect</h4>
                  <ul className="space-y-3 text-[15px]">
                    <li>
                      <a href="https://apps.shopify.com/trustie-reviews" target="_blank" rel="noopener noreferrer" className="footer-link">
                        Shopify App Store
                      </a>
                    </li>
                    <li>
                      <a href="https://www.trustpilot.com/review/trustie.store" target="_blank" rel="noopener noreferrer" className="footer-link">
                        Trustpilot Reviews
                      </a>
                    </li>
                    <li>
                      <a href="https://x.com/trustie_reivews" target="_blank" rel="noopener noreferrer" className="footer-link">
                        X (Twitter)
                      </a>
                    </li>
                    <li>
                      <a href="https://www.youtube.com/@trustie-store" target="_blank" rel="noopener noreferrer" className="footer-link">
                        YouTube Channel
                      </a>
                    </li>
                    <li><a href="/privacy" className="footer-link">Privacy Policy</a></li>
                    <li><a href="/terms" className="footer-link">Terms of Service</a></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Center Column: Vertical Divider */}
          <div className="hidden lg:flex lg:col-span-1 justify-center py-4 self-stretch">
            <div className="w-px h-full bg-slate-200/80 self-center"></div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-6">
            <h3 className="text-2xl font-bold text-[#0F172A] mb-2">Get in touch</h3>
            <p className="text-[#64748B] text-sm mb-6">Have a question? Drop us a message below.</p>

            {status === "success" ? (
              <div className="bg-[#0089FF]/5 text-[#0F172A] p-6 rounded-2xl border border-[#0089FF]/20 text-center py-10">
                <div className="w-12 h-12 bg-[#0089FF] rounded-full flex items-center justify-center mx-auto mb-4 shadow-xs">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h4 className="text-lg font-bold mb-2 text-[#0F172A]">Message Sent!</h4>
                <p className="text-[#64748B] text-sm">We'll get back to you shortly.</p>
                <button onClick={() => setStatus("idle")} className="mt-4 text-[#0089FF] text-sm font-semibold hover:underline cursor-pointer">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {status === "error" && (
                  <div className="bg-red-50 text-red-600 p-3.5 rounded-xl text-sm border border-red-200">
                    {errorMessage}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-xs font-semibold text-[#0F172A] mb-1.5">Name</label>
                    <input 
                      type="text" 
                      name="name" 
                      id="name" 
                      required 
                      disabled={status === "loading"}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0089FF] focus:ring-1 focus:ring-[#0089FF] transition-all disabled:opacity-50"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">Email</label>
                    <input 
                      type="email" 
                      name="email" 
                      id="email" 
                      required 
                      disabled={status === "loading"}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0089FF] focus:ring-1 focus:ring-[#0089FF] transition-all disabled:opacity-50"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-xs font-semibold text-[#0F172A] mb-1.5">Message</label>
                  <textarea 
                    name="message" 
                    id="message" 
                    rows="3" 
                    required 
                    disabled={status === "loading"}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:border-[#0089FF] focus:ring-1 focus:ring-[#0089FF] transition-all resize-none disabled:opacity-50"
                    placeholder="How can we help?"
                  ></textarea>
                </div>
                
                <button 
                  type="submit" 
                  disabled={status === "loading"}
                  className="bg-[#0089FF] hover:bg-[#0076E0] text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:-translate-y-[1px] shadow-[0_8px_20px_rgba(0,137,255,0.25)] disabled:opacity-70 flex justify-center items-center gap-2 w-full md:w-auto md:ml-auto cursor-pointer"
                >
                  {status === "loading" ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-200/80 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[#94A3B8]">
          <p>© {new Date().getFullYear()} Trustie. All rights reserved.</p>
          <p>Made for Shopify Merchants.</p>
        </div>
      </div>
    </footer>
  );
}
