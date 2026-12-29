export default function JsonLd() {
  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Trustie Reviews",
    "operatingSystem": "Shopify OS 2.0",
    "applicationCategory": "BusinessApplication",
    "applicationSubCategory": "eCommerce Review Management",
    "url": "https://trustie.store",
    "image": "https://trustie.store/trustie-tiny-ps.svg",
    "description": "AI-powered Shopify product review app. Collect photo & video reviews, import from AliExpress & CSV, display customizable widgets, and leverage AI autopilot responses.",
    "offers": {
      "@type": "AggregateOffer",
      "priceCurrency": "USD",
      "lowPrice": "0",
      "highPrice": "99.90",
      "offerCount": "6",
      "price": "0"
    },
    "author": {
      "@type": "Organization",
      "name": "Trustie",
      "url": "https://trustie.store"
    }
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Trustie",
    "url": "https://trustie.store",
    "logo": "https://trustie.store/default-logo.svg",
    "sameAs": [
      "https://www.youtube.com/@trustie-store",
      "https://x.com/trustie_reivews",
      "https://apps.shopify.com/trustie-reviews",
      "https://www.trustpilot.com/review/trustie.store"
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How does Trustie Reviews help increase my store's sales?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Trustie displays authentic customer photo & video reviews, star rating badges, and AI review summaries directly on your product pages. Social proof builds instant buyer confidence, reduces cart abandonment, and significantly boosts conversion rates."
        }
      },
      {
        "@type": "Question",
        "name": "Can I import existing reviews from AliExpress or other review apps?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can import hundreds of photo and text reviews directly from AliExpress in seconds. You can also import CSV files from Judge.me, Loox, Yotpo, Stamped, Okendo, or any existing review app with one click."
        }
      },
      {
        "@type": "Question",
        "name": "How does the AI Autopilot & AI Reply feature work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Trustie's built-in AI automatically generates personalized, professional responses to customer reviews and Q&As, auto-publishes 4-star and 5-star reviews based on your criteria, and summarizes customer feedback into instant pros & cons—saving you hours of manual work."
        }
      },
      {
        "@type": "Question",
        "name": "Does Trustie Reviews affect my store's page loading speed?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Not at all! Trustie widgets are ultra-lightweight, loaded asynchronously via Shopify App Embeds, and fully optimized for Shopify OS 2.0 themes to guarantee fast page loads and zero impact on performance."
        }
      },
      {
        "@type": "Question",
        "name": "How do post-purchase review request emails and coupons work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Trustie automatically sends customizable review request emails to customers after order delivery. You can enable coupon discount codes in these emails to reward customers for sharing photo or video reviews, driving higher response rates and repeat sales."
        }
      },
      {
        "@type": "Question",
        "name": "Do I need coding skills to install and customize Trustie?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Zero coding required! Installation takes less than 60 seconds with 1-click Shopify App Embeds. You can customize colors, fonts, widget layouts, and email templates visually inside your Shopify admin."
        }
      },
      {
        "@type": "Question",
        "name": "Is there a free plan available?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Trustie offers a Free Plan with essential features and 10 AI credits. You can upgrade to Pro ($9.90/month or $99.90/year with a 7-day free trial and 200 monthly AI credits) and purchase optional one-time AI credit packs anytime (50 credits for $4.99, 200 credits for $14.99, or 500 credits for $29.99)."
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
