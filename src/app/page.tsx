"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="pt-16 pb-20 md:pb-0 min-h-screen flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative min-h-[751px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            alt="Modern House"
            className="w-full h-full object-cover opacity-20 grayscale brightness-110"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5nSpJ7Hv4dZX9pa1XyR5vVZFy6sFvsTqlXuXABQ7AsUIR_d2AjRUv9k_SBU_GruqisloX5Nu-GqPZpg5XEPPFkpkbhsMtSLpB-QRcTv8s2YS64CtNT_95H_swoTF9PD2A1o2TDgMiLCm1NnhVTUXqNhDj3cxgMTWkE0cNfvn0lckQqOEq-ehJzpKjDCPwo3SsIgiZrpzkzEY8t3WuqDlvCiFnL8mtGlv63HMkGK85fI2T-bjupBqJ2w"
          />
          <div className="absolute inset-0 blueprint-gradient"></div>
          <div className="absolute inset-0 canvas-grid opacity-30"></div>
        </div>
        
        <div className="relative z-10 max-w-max-width mx-auto px-margin-mobile md:px-margin-desktop w-full py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm mb-6">
              <span className="material-symbols-outlined text-[14px]" data-icon="auto_awesome">
                auto_awesome
              </span>
              <span>AI-Powered Architectural Design</span>
            </div>
            
            <h1 className="font-display-lg text-display-lg md:text-[64px] md:leading-[72px] text-primary mb-6">
              Design Your Dream Home with AI
            </h1>
            
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-10 max-w-xl">
              Optimized house layouts and floor plans generated in seconds. Leverage professional architectural intelligence to visualize your future space today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/planner"
                className="bg-secondary text-on-secondary px-8 py-4 rounded-lg font-label-md text-label-md shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-95 transition-all text-center decoration-none"
              >
                Get Started
              </Link>
              <Link
                href="/dashboard"
                className="border border-outline text-primary px-8 py-4 rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-all text-center decoration-none"
              >
                View Examples
              </Link>
            </div>
          </div>
        </div>
        
        {/* Floating Technical Stats */}
        <div className="hidden lg:block absolute right-margin-desktop bottom-24 bg-surface-container-lowest border border-outline-variant p-6 rounded-xl shadow-xl z-20 max-w-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-secondary-fixed rounded-lg text-on-secondary-fixed-variant">
              <span className="material-symbols-outlined" data-icon="precision_manufacturing">
                precision_manufacturing
              </span>
            </div>
            <div>
              <p className="font-label-md text-label-md text-primary">Spatial Accuracy</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant">99.8% precision rate</p>
            </div>
          </div>
          <div className="h-1 w-full bg-surface-container rounded-full overflow-hidden">
            <div className="h-full bg-secondary w-4/5"></div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="py-24 bg-background">
        <div className="max-w-max-width mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="mb-16 text-center md:text-left">
            <h2 className="font-headline-lg text-headline-lg text-primary mb-4">Architectural Intelligence</h2>
            <p className="text-on-surface-variant max-w-2xl">Advanced tools designed to simplify the complex process of residential planning.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
            {/* AI Layouts Card */}
            <div
              onClick={() => router.push("/planner")}
              className="md:col-span-8 group relative bg-surface-container-lowest border border-outline-variant p-8 rounded-xl overflow-hidden hover:shadow-lg transition-all cursor-pointer"
            >
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <span className="material-symbols-outlined text-secondary mb-4" data-icon="mindfulness">
                    mindfulness
                  </span>
                  <h3 className="font-headline-md text-headline-md text-primary mb-2">AI Layouts</h3>
                  <p className="text-on-surface-variant max-w-md">Our neural network analyzes your lifestyle preferences to generate flow-optimized interior arrangements.</p>
                </div>
                <div className="mt-8 flex items-center gap-2 text-secondary font-label-md text-label-md group-hover:gap-4 transition-all">
                  Explore AI Generation{" "}
                  <span className="material-symbols-outlined" data-icon="arrow_forward">
                    arrow_forward
                  </span>
                </div>
              </div>
              <img
                alt="AI Blueprint"
                className="absolute right-0 bottom-0 w-1/2 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBX58J3GPdQ_dZQH0DkipF38S9Wia1JNwUhBMCsJxnsGidJ4BaLl9Y4-qweBmMqVOWFXc0JmTvR8czjwqPIyphPSCMPExYtb5ttYeBzfNcdxwhtvZPB_P_Xte97Qqo9davP1xbAjghuL_qqlQlAwZzeuWPbtp_ZYrxFQfs1s5upB0EkWPkzCqjd5cZMuWY34g_yndbNPvo-Uq4h14ITBn_QP_je9Y251zEoylU35ul_G-yeJtQqJVMYPw"
              />
            </div>
            
            {/* 2D Floor Plans Card */}
            <div className="md:col-span-4 bg-surface-container-lowest border border-outline-variant p-8 rounded-xl hover:shadow-lg transition-all group">
              <span className="material-symbols-outlined text-secondary mb-4" data-icon="draw">
                draw
              </span>
              <h3 className="font-headline-md text-headline-md text-primary mb-2">2D Floor Plans</h3>
              <p className="text-on-surface-variant">Export production-ready vector files compatible with industry-standard CAD software.</p>
              <div className="mt-12 bg-surface-container h-32 rounded-lg canvas-grid flex items-center justify-center border border-dashed border-outline-variant">
                <span className="material-symbols-outlined text-outline opacity-40 text-4xl" data-icon="space_dashboard">
                  space_dashboard
                </span>
              </div>
            </div>
            
            {/* Cost Estimation Card */}
            <div className="md:col-span-4 bg-surface-container-lowest border border-outline-variant p-8 rounded-xl hover:shadow-lg transition-all">
              <span className="material-symbols-outlined text-secondary mb-4" data-icon="payments">
                payments
              </span>
              <h3 className="font-headline-md text-headline-md text-primary mb-2">Cost Estimation</h3>
              <p className="text-on-surface-variant">Get real-time material and construction cost projections based on current market data and your design complexity.</p>
            </div>
            
            {/* Space Optimization Card */}
            <div className="md:col-span-8 bg-primary text-on-primary p-8 rounded-xl flex flex-col md:flex-row items-center gap-8 hover:shadow-2xl transition-all">
              <div className="flex-1">
                <span className="material-symbols-outlined text-secondary-fixed mb-4" data-icon="aspect_ratio">
                  aspect_ratio
                </span>
                <h3 className="font-headline-md text-headline-md mb-2 text-white">Space Optimization</h3>
                <p className="text-on-primary-container text-opacity-80">Maximize every square inch. Our algorithm identifies wasted space and suggests functional improvements for small and large footprints alike.</p>
              </div>
              <div className="flex-none bg-surface-container-lowest/10 p-4 rounded-lg backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-2 h-2 rounded-full bg-secondary"></div>
                  <span className="font-label-sm text-label-sm text-white">Efficient Circulation</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full bg-tertiary-fixed"></div>
                  <span className="font-label-sm text-label-sm text-white">Natural Light Path</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-outline-variant">
        <div className="max-w-max-width mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="bg-surface-container rounded-3xl p-12 text-center overflow-hidden relative">
            <div className="absolute inset-0 canvas-grid opacity-20 pointer-events-none"></div>
            <div className="relative z-10">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-6">Ready to see your ideas take shape?</h2>
              <p className="text-on-surface-variant mb-10 max-w-xl mx-auto text-body-lg">Join over 10,000 homeowners and architects using AI to redefine the home design process.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  href="/planner"
                  className="bg-primary text-on-primary px-10 py-4 rounded-lg font-label-md text-label-md hover:scale-[1.02] transition-transform shadow-xl decoration-none"
                >
                  Start Your Project
                </Link>
                <Link
                  href="/dashboard"
                  className="bg-surface-container-lowest border border-outline text-primary px-10 py-4 rounded-lg font-label-md text-label-md hover:bg-surface-container transition-all decoration-none"
                >
                  Book a Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer for Desktop */}
      <footer className="hidden md:block py-16 border-t border-outline-variant bg-surface-container-lowest">
        <div className="max-w-max-width mx-auto px-margin-desktop grid grid-cols-4 gap-gutter">
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary" data-icon="architecture">
                architecture
              </span>
              <span className="font-label-md text-label-md font-bold text-primary">AI House Planner</span>
            </div>
            <p className="text-label-sm text-on-surface-variant">The modern standard for architectural exploration and residential spatial design.</p>
          </div>
          <div className="col-span-1">
            <h4 className="font-label-md text-label-md text-primary mb-6">Platform</h4>
            <ul className="space-y-4 text-label-sm text-on-surface-variant list-none p-0">
              <li className="hover:text-secondary cursor-pointer"><Link href="/planner" className="hover:text-secondary decoration-none text-inherit">AI Generator</Link></li>
              <li className="hover:text-secondary cursor-pointer">2D Editor</li>
              <li className="hover:text-secondary cursor-pointer">Export Options</li>
            </ul>
          </div>
          <div className="col-span-1">
            <h4 className="font-label-md text-label-md text-primary mb-6">Resources</h4>
            <ul className="space-y-4 text-label-sm text-on-surface-variant list-none p-0">
              <li className="hover:text-secondary cursor-pointer">Design Guide</li>
              <li className="hover:text-secondary cursor-pointer">Case Studies</li>
              <li className="hover:text-secondary cursor-pointer"><Link href="/dashboard" className="hover:text-secondary decoration-none text-inherit">Pricing</Link></li>
            </ul>
          </div>
          <div className="col-span-1">
            <h4 className="font-label-md text-label-md text-primary mb-6">Connect</h4>
            <ul className="space-y-4 text-label-sm text-on-surface-variant list-none p-0">
              <li className="hover:text-secondary cursor-pointer">Support</li>
              <li className="hover:text-secondary cursor-pointer">Instagram</li>
              <li className="hover:text-secondary cursor-pointer">LinkedIn</li>
            </ul>
          </div>
        </div>
        <div className="max-w-max-width mx-auto px-margin-desktop mt-16 pt-8 border-t border-outline-variant flex justify-between items-center text-label-sm text-on-surface-variant">
          <span>© 2026 AI House Planner Inc.</span>
          <div className="flex gap-8">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
