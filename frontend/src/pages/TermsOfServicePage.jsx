import LegalPageLayout from '../components/LegalPageLayout';

const Section = ({ title, children }) => (
  <section>
    <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="space-y-3 text-[15px] text-gray-700 leading-relaxed">
      {children}
    </div>
  </section>
);

const TermsOfServicePage = () => {
  return (
    <LegalPageLayout title="Terms of Service" lastUpdated="September 28, 2026">

      <Section title="1. Acceptance of Terms">
        <p>
          By accessing or using TextMind, you agree to be bound by these Terms
          of Service. If you do not agree with any part of these terms, please
          do not use our service.
        </p>
      </Section>

      <Section title="2. Description of Service">
        <p>
          TextMind is an AI-powered platform that analyzes text to provide
          insights about personality traits, emotional patterns, sentiment, and
          language characteristics. The service is provided for educational and
          self-awareness purposes only.
        </p>
        <p className="font-medium text-red-600">
          TextMind is not a medical, psychological, or clinical diagnostic tool.
          Results should not be used as a substitute for professional advice.
        </p>
      </Section>

      <Section title="3. User Accounts">
        <p>
          You are responsible for maintaining the confidentiality of your
          account credentials and for all activity that occurs under your
          account. You agree to provide accurate information during registration
          and to notify us immediately of any unauthorized use.
        </p>
      </Section>

      <Section title="4. Acceptable Use">
        <p>You agree not to:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Use the service for any unlawful or harmful purpose</li>
          <li>Submit content that violates the rights of others</li>
          <li>Attempt to gain unauthorized access to our systems</li>
          <li>Interfere with or disrupt the service or its infrastructure</li>
          <li>Use automated tools to scrape or overload the service</li>
        </ul>
      </Section>

      <Section title="5. Intellectual Property">
        <p>
          All content, trademarks, and technology associated with TextMind are
          owned by us or our licensors. You retain ownership of the text you
          submit; by using the service, you grant us a limited license to
          process that text to provide our analysis features.
        </p>
      </Section>

      <Section title="6. Disclaimer of Warranties">
        <p>
          The service is provided "as is" and "as available" without warranties
          of any kind, express or implied. We do not guarantee that the service
          will be uninterrupted, error-free, or that results will be accurate or
          reliable.
        </p>
      </Section>

      <Section title="7. Limitation of Liability">
        <p>
          To the fullest extent permitted by law, TextMind shall not be liable
          for any indirect, incidental, special, or consequential damages
          arising out of or related to your use of the service.
        </p>
      </Section>

      <Section title="8. Termination">
        <p>
          We reserve the right to suspend or terminate your account at any time
          for violation of these Terms. You may also delete your account at any
          time through the Settings page.
        </p>
      </Section>

      <Section title="9. Governing Law">
        <p>
          These Terms are governed by the laws of the jurisdiction in which
          TextMind operates, without regard to its conflict of law provisions.
        </p>
      </Section>

      <Section title="10. Contact">
        <p>
          For questions regarding these Terms, please reach out through our
          Contact page.
        </p>
      </Section>

    </LegalPageLayout>
  );
};

export default TermsOfServicePage;