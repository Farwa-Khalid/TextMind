import LegalPageLayout from '../components/LegalPageLayout';

const Section = ({ title, children }) => (
  <section>
    <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="space-y-3 text-[15px] text-gray-700 leading-relaxed">
      {children}
    </div>
  </section>
);

const PrivacyPolicyPage = () => {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated="September 28, 2026">

      <Section title="1. Information We Collect">
        <p>
          We collect information you provide directly, including your name and
          email address when you create an account, sign up with Google, or
          contact us through our support channels.
        </p>
        <p>
          We also collect the text you submit for analysis. This text is stored
          securely in your account and is used only to generate the personality
          insights you requested.
        </p>
      </Section>

      <Section title="2. How We Use Your Information">
        <p>Your information is used to:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Provide and maintain our personality analysis services</li>
          <li>Generate insights and predictions from your submitted text</li>
          <li>Authenticate your account and secure your session</li>
          <li>Send transactional emails such as password resets</li>
          <li>Respond to your questions and support requests</li>
        </ul>
        <p>
          We do not sell, rent, or trade your personal information to third
          parties.
        </p>
      </Section>

      <Section title="3. Data Storage and Security">
        <p>
          Your data is stored in secure databases with industry-standard
          encryption at rest and in transit. Passwords are hashed using bcrypt
          and are never stored in plain text.
        </p>
        <p>
          While we take reasonable measures to protect your data, no method of
          transmission over the internet is 100% secure. You use our service at
          your own risk.
        </p>
      </Section>

      <Section title="4. Third-Party Services">
        <p>
          We use the following third-party services to operate TextMind:
        </p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li><strong>Google OAuth</strong> — for optional sign-in with Google</li>
          <li><strong>Hugging Face</strong> — for natural language processing models</li>
          <li><strong>Email providers</strong> — for sending transactional emails</li>
        </ul>
        <p>
          Each provider has its own privacy policy governing the data they
          process on our behalf.
        </p>
      </Section>

      <Section title="5. Your Rights">
        <p>You have the right to:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Access the personal information we hold about you</li>
          <li>Update or correct your information at any time in Settings</li>
          <li>Delete your account and all associated data</li>
          <li>Request a copy of your stored data</li>
        </ul>
        <p>
          To exercise any of these rights, use the Settings page or contact us
          directly.
        </p>
      </Section>

      <Section title="6. Children's Privacy">
        <p>
          TextMind is not intended for use by individuals under 13 years of age.
          We do not knowingly collect personal information from children. If you
          believe a child has provided us with data, please contact us so we can
          remove it.
        </p>
      </Section>

      <Section title="7. Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time. When we do, we
          will revise the "Last updated" date at the top of this page. Continued
          use of TextMind after changes constitutes acceptance of the updated
          policy.
        </p>
      </Section>

      <Section title="8. Contact Us">
        <p>
          If you have questions about this Privacy Policy, please reach out
          through our Contact page.
        </p>
      </Section>

    </LegalPageLayout>
  );
};

export default PrivacyPolicyPage;