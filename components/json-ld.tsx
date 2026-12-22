import { CONTACT_EMAIL, NAP, OG_IMAGE, SITE_URL, SOCIALS } from "@/lib/site";

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: NAP.name,
        url: SITE_URL,
        email: CONTACT_EMAIL,
        logo: `${SITE_URL}/logo.png`,
        sameAs: [SOCIALS.linkedin, SOCIALS.instagram, SOCIALS.tiktok],
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#service`,
        name: "Wavys Technologies — agentes de IA y software a medida",
        url: SITE_URL,
        image: `${SITE_URL}${OG_IMAGE}`,
        parentOrganization: { "@id": `${SITE_URL}/#org` },
        description:
          "Agentes de IA para empresas. Automatizamos la atención por WhatsApp, la revisión de documentos y el seguimiento en tu CRM.",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function FaqJsonLd({ items }: { items: readonly { q: string; a: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
