import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Container from "@/components/ui/Container";
import BlogCard from "@/components/blog/BlogCard";
import NewsletterForm from "@/components/blog/NewsletterForm";
import { getAllBlogPosts } from "@/lib/blog";

export const revalidate = 0;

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

export default async function BlogIndexPage() {
  const posts = await getAllBlogPosts();

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFD] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] text-[#0F172A]">
      {/* Top Header Wrapper with Perfect Vertical Offset */}
      <div className="w-full pt-4 sm:pt-6 md:pt-8 pb-4 sm:pb-6 mb-8 sm:mb-10 md:mb-12">
        <Header />
      </div>

      <main className="flex-1 w-full">
        <Container>
          {/* Main Outer Container - Pure White */}
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-6 sm:p-10 md:p-12 shadow-2xs mb-16">
            {/* Blog Index Header */}
            <div className="max-w-3xl mb-8">
              <h1 className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight leading-tight mb-4">
                Welcome to Our Shopify Insights Blog
              </h1>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-normal">
                Explore expert guides, AI review automation tips, and proven social proof strategies to elevate your e-commerce store sales.
              </p>
            </div>

            {/* Divider Line */}
            <div className="w-full h-px bg-slate-200/80 mb-10" />

            {/* 2-Column Grid View */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {posts.map((post) => (
                <BlogCard key={post.id || post.slug} post={post} />
              ))}
            </div>
          </div>

          {/* Newsletter Subscribe Banner */}
          <NewsletterForm />
        </Container>
      </main>

      <Footer />
    </div>
  );
}
