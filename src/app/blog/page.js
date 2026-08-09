import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CtaBanner from "@/components/CtaBanner";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import BlogCard from "@/components/blog/BlogCard";
import { blogPosts, blogCategories } from "@/data/blogPosts";
import { BookOpen } from "lucide-react";

export const metadata = {
  title: "Shopify Growth & E-Commerce Review Blog | Trustie",
  description:
    "Explore expert guides, tutorials, and AI automation tips to increase Shopify product reviews, boost social proof, and drive store conversions.",
  keywords: [
    "Shopify growth blog",
    "eCommerce product reviews guide",
    "AliExpress review import tutorial",
    "Shopify social proof strategies",
    "Trustie reviews blog",
  ],
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogIndexPage() {
  const featuredPost = blogPosts.find((p) => p.featured) || blogPosts[0];
  const regularPosts = blogPosts.filter((p) => p.id !== featuredPost.id);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#0F172A] p-2 sm:p-4 md:p-6 lg:p-8">
      {/* Top Header & Hero Container */}
      <div className="hero-wrapper w-full relative overflow-hidden pb-8 pt-2">
        <Header />
        <PageHeader
          badge="Trustie Blog & Guides"
          badgeIcon={BookOpen}
          title="Insights & Strategies to Boost Shopify Store Sales"
          subtitle="Learn how top e-commerce brands collect 5-star reviews, automate customer feedback with AI, and scale conversion rates."
        />
      </div>

      <main className="flex-1 w-full">
        <Container>
          {/* Category Pills Header */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-8 pb-4 border-b border-slate-200/80">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none w-full sm:w-auto">
              {blogCategories.map((category, idx) => (
                <button
                  key={category}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    idx === 0
                      ? "bg-[#0089FF] text-white shadow-sm shadow-[#0089FF]/20"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <span className="text-xs sm:text-sm text-slate-500 font-medium">
              Showing {blogPosts.length} Articles
            </span>
          </div>

          {/* Featured Article Card */}
          {featuredPost && <BlogCard post={featuredPost} featured={true} />}

          {/* Regular Articles Grid */}
          <div className="mb-16">
            <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mb-6">
              Latest Articles & Guides
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {regularPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>

          {/* CTA Banner Section */}
          <CtaBanner />
        </Container>
      </main>

      <Footer />
    </div>
  );
}
