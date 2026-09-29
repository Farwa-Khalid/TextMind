import LegalPageLayout from '../components/LegalPageLayout';

const Section = ({ title, children }) => (
  <section>
    <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="space-y-3 text-[15px] text-gray-700 leading-relaxed">
      {children}
    </div>
  </section>
);

const CookiePolicyPage = () => {
  return (
    <LegalPageLayout title="Cookie Policy" lastUpdated="September 28, 2026">

      <Section title="1. What Are Cookies">
        <p>
          Cookies are small text files placed on your device when you visit a
          website. They help websites remember information about your visit,
          which can make your next visit easier and the site more useful to you.
        </p>
      </Section>

      <Section title="2. How We Use Cookies">
        <p>
          TextMind uses cookies and similar storage technologies to keep you
          logged in, remember your preferences, and improve your experience
          across sessions. We do not use cookies for advertising or cross-site
          tracking.
        </p>
      </Section>

      <Section title="3. Types of Cookies We Use">
        <p><strong>Essential cookies</strong></p>
        <p>
          These are required for the service to function. They handle
          authentication and session management. Without them, you would not be
          able to log in or stay signed in.
        </p>

        <p><strong>Preference cookies</strong></p>
        <p>
          These remember your settings, such as notification preferences and
          display choices, so you don't have to reconfigure them on every visit.
        </p>

        <p><strong>Analytics cookies</strong></p>
        <p>
          If enabled, these help us understand how users interact with the
          service so we can improve it. We do not use them to identify
          individual users.
        </p>
      </Section>

      <Section title="4. Third-Party Cookies">
        <p>
          When you sign in with Google, Google may set its own cookies on your
          device as part of the authentication flow. These are governed by
          Google's own cookie and privacy policies.
        </p>
      </Section>

      <Section title="5. Managing Cookies">
        <p>
          You can control and delete cookies through your browser settings. Note
          that disabling essential cookies will prevent you from logging in and
          using the service.
        </p>
        <p>
          Most modern browsers let you view, manage, and clear cookies from a
          privacy or security settings menu.
        </p>
      </Section>

      <Section title="6. Changes to This Policy">
        <p>
          We may update this Cookie Policy to reflect changes in our practices
          or for legal reasons. Changes will be reflected in the "Last updated"
          date above.
        </p>
      </Section>

      <Section title="7. Contact">
        <p>
          If you have questions about our use of cookies, please reach out
          through our Contact page.
        </p>
      </Section>

    </LegalPageLayout>
  );
};

export default CookiePolicyPage;