export const metadata = {
  title: "Privacy Policy - Aff Ranking",
  description: "Privacy Policy and Data Protection for Aff Ranking Platform",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-slate-900/80 border border-slate-800 rounded-2xl p-8 sm:p-12 shadow-2xl backdrop-blur-xl">
        <div className="border-b border-slate-800 pb-6 mb-8">
          <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">Legal & Policies</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2">Privacy Policy</h1>
          <p className="text-slate-400 text-sm mt-2">Last Updated: August 17, 2026</p>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-xl font-semibold text-white mb-3">1. Information We Collect</h2>
            <p>
              When you use Aff Ranking and connect your third-party accounts (including TikTok), we may collect:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-2 text-slate-300">
              <li><strong>Account Information:</strong> Basic public profile information (such as display name, avatar, or open identifier) provided via OAuth login.</li>
              <li><strong>Usage Data:</strong> Performance logs, video generation requests, and interaction metrics within the dashboard.</li>
              <li><strong>Video & Campaign Metrics:</strong> View counts, engagement rates, and affiliate click metrics retrieved via TikTok API to provide your analytics dashboard.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">2. How We Use Information</h2>
            <p>We use the data we collect solely to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2 text-slate-300">
              <li>Provide, maintain, and optimize product ranking and video automation features.</li>
              <li>Publish video content to your authorized TikTok account upon your explicit request.</li>
              <li>Display analytics insights and performance statistics.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">3. TikTok Data Sharing & Retention</h2>
            <p>
              We comply with the TikTok Developer Data Policy. <strong>We do not sell, rent, or trade your personal or TikTok account data to third parties or advertising brokers.</strong> 
              Tokens and media assets are stored securely and deleted when no longer required.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">4. Data Deletion & Revocation</h2>
            <p>
              You can revoke our app&apos;s access at any time via your TikTok Security & Permissions settings. 
              To request permanent deletion of any stored data associated with your account, please email us at <span className="text-indigo-400 font-mono">privacy@aff-ranking-demo.com</span>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-white mb-3">5. Contact Us</h2>
            <p>
              For any privacy-related questions or data inquiries, reach out to us at: <br />
              <span className="text-indigo-400 font-mono">privacy@aff-ranking-demo.com</span>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
