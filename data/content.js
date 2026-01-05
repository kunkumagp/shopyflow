// Content config: edit here to customize site
window.SHOPYFLOW = {
  calendly: "https://calendly.com/your-username/intro-call",
  packages: [
    {
      id: "lp-basic",
      name: "Landing Page – Basic",
      price: "$299",
      turnaround: "Delivery: 3 days",
      features: [
        "Responsive 1-page design",
        "SEO-ready structure",
        "Contact form wiring",
        "Fast hosting guide"
      ],
      checkout: "https://buy.stripe.com/test_12345" // Replace with your Stripe Checkout link
    },
    {
      id: "lp-standard",
      name: "Landing Page – Standard",
      price: "$599",
      turnaround: "Delivery: 5 days",
      features: [
        "Custom sections + animations",
        "Copy assistance (1 round)",
        "Analytics + heatmap",
        "Basic A/B test variant"
      ],
      checkout: "https://buy.stripe.com/test_67890"
    },
    {
      id: "shopify-starter",
      name: "Shopify Store – Starter",
      price: "$899",
      turnaround: "Delivery: 7 days",
      features: [
        "Theme setup + tweaks",
        "Product + collections setup",
        "Payments + shipping config",
        "Launch checklist"
      ],
      checkout: "https://buy.stripe.com/test_abcde"
    }
  ],
  portfolio: [
    {
      title: "SaaS Landing Boilerplate",
      description: "Reusable template to launch in hours.",
      image: "/assets/placeholder-1.jpg",
      link: "#"
    },
    {
      title: "Shopify Theme Customization",
      description: "Conversion-focused tweaks and UX polish.",
      image: "/assets/placeholder-2.jpg",
      link: "#"
    },
    {
      title: "Component Library",
      description: "Reusable UI kit for rapid builds.",
      image: "/assets/placeholder-3.jpg",
      link: "#"
    }
  ],
  testimonials: [
    {
      quote: "Delivered a clean landing page in a weekend. Clear scope, zero back-and-forth.",
      author: "A. Patel",
      role: "Founder, FinOps SaaS"
    },
    {
      quote: "Shopify setup was painless and we went live in 6 days.",
      author: "M. Chen",
      role: "E-commerce Owner"
    }
  ]
};
