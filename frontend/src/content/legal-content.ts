import { SUPPORT_EMAIL } from './site-content'

// TEMPLATE TEXT. Have a lawyer review these before launch.

export interface LegalDoc {
  title: string
  updated: string
  sections: ReadonlyArray<{ heading: string; body: string }>
}

export const TERMS: LegalDoc = {
  title: 'Terms of Service',
  updated: '8 December 2026',
  sections: [
    { heading: '1. What Vyostra Edits is', body: 'Vyostra Edits is software that adds video-editing tools to AI apps such as Claude Code, Claude Desktop and Codex. It runs on your computer. It is made by Vyostra and is not made by, or affiliated with, Anthropic or OpenAI.' },
    { heading: '2. Your account', body: 'Your purchase is tied to the email address you pay with. Keep your licence key private.' },
    { heading: '3. Plans and billing', body: 'Monthly and Yearly plans renew automatically until cancelled, and access continues until the end of the paid period. Lifetime is a one-time payment. Payments are processed by Razorpay. Prices are shown before you pay and may change for future purchases.' },
    { heading: '4. Licence', body: 'You get a personal, non-transferable licence to use Vyostra Edits on your own computers. You may not resell, share or redistribute it.' },
    { heading: '5. Your videos', body: 'You own the videos you make and may use them commercially. Your footage is processed on your computer and is not uploaded to us.' },
    { heading: '6. Third-party AI apps', body: 'Your use of Claude, ChatGPT or Codex is governed by their own terms and plans.' },
    { heading: '7. Acceptable use', body: 'Do not use Vyostra Edits to create unlawful content, or content that infringes the rights of others.' },
    { heading: '8. No warranty', body: 'AI editing can make mistakes. Check your videos before publishing. The software is provided "as is".' },
    { heading: '9. Liability', body: 'To the extent the law allows, our total liability is limited to the amount you paid us.' },
    { heading: '10. Changes', body: `We may update these terms. If we make material changes, we will email you. Questions: ${SUPPORT_EMAIL}.` },
  ],
}

export const REFUND: LegalDoc = {
  title: 'Refund Policy',
  updated: '8 December 2026',
  sections: [
    { heading: 'All sales are final', body: 'Because the software is delivered instantly and cannot be returned, payments are non-refundable except where the law requires otherwise. Please check the requirements before buying: macOS 12+ or Windows 10/11 (64-bit), and Claude Code, Claude Desktop or Codex.' },
    { heading: 'When we will help', body: 'If your licence fails to unlock, we will fix it or refund you. If you were charged twice, we will refund the duplicate charge.' },
    { heading: 'Subscriptions', body: 'You can cancel Monthly or Yearly at any time. Cancelling stops future renewals, and access continues until the end of the paid period.' },
    { heading: 'Contact us first', body: `Email ${SUPPORT_EMAIL} with your payment ID before opening a dispute with your bank. We reply within 2 business days.` },
  ],
}

export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  updated: '11 December 2026',
  sections: [
    { heading: 'What we collect', body: 'Your email address, your licence key, and payment records from Razorpay, such as payment ID, amount and status. We do not receive your card or UPI details. If you sign in, you use your Vyostra account (Google sign-in through Vyostra). We receive your email address and name, keep them only in a signed cookie in your browser, and use the email to find your licence.' },
    { heading: 'Site analytics', body: 'We use Google Analytics to count visits and see which pages and steps people use, such as opening checkout or copying the install command. It sets first-party cookies and records pages viewed, rough location, device and browser, and the ad campaign that brought you here. Google Analytics is not used for advertising, and we do not send it your email or payment details. Signed-in account and install-approval pages are not tracked.' },
    { heading: 'Advertising measurement', body: 'This site uses the Meta Pixel, which sets cookies and tells Meta (Facebook and Instagram) when you visit a page, open checkout or complete a purchase, so we can measure and improve our ads. We do not send your email or payment details to Meta. You can control ad personalisation in your Facebook or Instagram ad settings, or block third-party cookies in your browser.' },
    { heading: 'What we do not collect', body: 'Your videos. Footage is processed on your computer and is never uploaded to us.' },
    { heading: 'How we use it', body: 'To deliver and verify your licence, provide support, and meet tax and accounting requirements.' },
    { heading: 'Sharing', body: 'We share data only with the processors we need, such as Razorpay for payments, Google and AWS for sign-in, AWS for hosting, Google for site analytics, and Meta for ad measurement. We never sell it.' },
    { heading: 'Your rights', body: `To access or delete your data, email ${SUPPORT_EMAIL}.` },
  ],
}
