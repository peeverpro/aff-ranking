export const metadata = {
  title: "Terms of Service - Aff Ranking",
  description: "Terms of Service and Conditions for Aff Ranking & Automation Platform",
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-slate-900/80 border border-slate-800 rounded-2xl p-8 sm:p-12 shadow-2xl backdrop-blur-xl">
        <div className="border-b border-slate-800 pb-6 mb-8">
          <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">Legal & Policies</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2">Terms of Service</h1>
          <p className="text-slate-400 text-sm mt-2">Last Updated: August 17, 2026</p>
          <p className="text-slate-600 text-xs mt-1 font-mono">tiktok-developers-site-verification=TQSREvQwy7AiiVBFoJhUJ2OCgEVz5ODd</p>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">1. Agreement to Terms</h2>
            <p>
              By accessing or using our application (&quot;Aff Ranking Platform&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;), 
              including our integration services with third-party platforms such as TikTok and Shopee, you agree to be bound by these Terms of Service.
              If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">2. Description of Service</h2>
            <p>
              Aff Ranking provides affiliate product trend analytics, ranking insights, automated video creation tools, and content scheduling assistance. 
              Our service interacts with APIs provided by TikTok for Developers and other affiliate platforms strictly in accordance with their respective developer policies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">3. TikTok API Integration & Compliance</h2>
            <p>
              Our application complies with the <strong>TikTok Developer Terms of Service</strong> and <strong>TikTok Commercial Terms</strong>. 
              When you authorize our application via OAuth to access your TikTok account:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-2 text-slate-300">
              <li>We only request permissions strictly necessary to manage video uploads and fetch basic performance analytics.</li>
              <li>We do not store or distribute your TikTok account credentials or private authentication tokens beyond your authorized session.</li>
              <li>You may revoke our app&apos;s access at any time directly through your TikTok account settings.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">4. User Responsibilities</h2>
            <p>
              You agree not to use the service to generate, publish, or distribute content that violates any applicable laws, infringes on third-party intellectual property rights, 
              or breaches TikTok&apos;s Community Guidelines and Content Policies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">5. Intellectual Property</h2>
            <p>
              You retain all ownership rights to the content, videos, and media you create using the platform. We do not claim ownership over your generated marketing assets.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">6. Limitation of Liability & Disclaimers</h2>
            <p>
              The service is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind. 
              We are not responsible for any platform algorithm changes, account suspensions, or affiliate revenue fluctuations resulting from third-party platform actions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">7. Contact Us</h2>
            <p>
              If you have any questions or inquiries regarding these Terms of Service, please contact us at: <br />
              <span className="text-indigo-400 font-mono">support@aff-ranking-demo.com</span>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
