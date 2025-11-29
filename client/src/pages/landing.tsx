import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Zap, 
  Palette, 
  FileText, 
  Settings, 
  ArrowRight, 
  Sparkles,
  Globe,
  Clock,
  Check
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                Kylo AI
              </span>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <a href="/api/login">
                <Button data-testid="button-login">Log In</Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10 pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 
            className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="text-hero-headline"
          >
            Automated Content.{" "}
            <span className="text-primary">Automated Growth.</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="text-hero-subheadline">
            Build stunning websites in minutes with AI. Generate brand kits, write copy, and automate your content workflow — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/api/login">
              <Button size="lg" className="px-8 py-6 text-lg rounded-full" data-testid="button-start-building">
                Start Building Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </a>
            <Button variant="outline" size="lg" className="px-8 py-6 text-lg rounded-full" data-testid="button-watch-demo">
              Watch Demo
            </Button>
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            Trusted by 500+ businesses worldwide
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="text-features-title"
            >
              Everything You Need to Build & Scale
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From website generation to content automation, Kylo AI handles it all.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate" data-testid="card-feature-website">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">AI Website Generation</h3>
                <p className="text-muted-foreground text-sm">
                  Describe your business and watch as AI creates a complete, professional website in seconds.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-brand">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
                  <Palette className="w-6 h-6 text-chart-2" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Brand Kit Creator</h3>
                <p className="text-muted-foreground text-sm">
                  AI generates your complete brand identity — colors, fonts, and personality that matches your vision.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-content">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-chart-3/10 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-chart-3" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Content Generator</h3>
                <p className="text-muted-foreground text-sm">
                  Generate headlines, CTAs, about sections, and full page copy with your brand voice.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-automation">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
                  <Settings className="w-6 h-6 text-chart-4" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Workflow Automation</h3>
                <p className="text-muted-foreground text-sm">
                  Schedule content updates, SEO optimization, and site refreshes automatically.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="text-how-it-works-title"
            >
              Build Your Website in 4 Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Describe Your Business", desc: "Tell us about your business, goals, and target audience." },
              { step: "2", title: "AI Creates Your Site", desc: "Our AI generates a complete website with content and design." },
              { step: "3", title: "Customize & Edit", desc: "Fine-tune your site with our visual editor and AI tools." },
              { step: "4", title: "Publish & Automate", desc: "Go live and set up automations to keep content fresh." },
            ].map((item, index) => (
              <div key={index} className="text-center" data-testid={`step-${item.step}`}>
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Showcase */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="text-templates-title"
            >
              Professional Templates for Every Business
            </h2>
            <p className="text-lg text-muted-foreground">
              Choose from our library of AI-powered templates
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Landing Page", desc: "High-converting landing pages for products and services", color: "from-primary/20 to-primary/5" },
              { name: "Portfolio", desc: "Showcase your work with stunning visual layouts", color: "from-chart-3/20 to-chart-3/5" },
              { name: "Service Business", desc: "Professional sites for consultants and agencies", color: "from-chart-2/20 to-chart-2/5" },
            ].map((template, index) => (
              <Card key={index} className="overflow-hidden hover-elevate" data-testid={`card-template-${index}`}>
                <div className={`h-48 bg-gradient-to-br ${template.color} flex items-center justify-center`}>
                  <Globe className="w-16 h-16 text-foreground/20" />
                </div>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-2">{template.name}</h3>
                  <p className="text-muted-foreground text-sm">{template.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="text-pricing-title"
            >
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-muted-foreground">
              Start for free, upgrade when you need more
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Tier */}
            <Card className="hover-elevate" data-testid="card-pricing-free">
              <CardContent className="p-8">
                <h3 className="font-semibold text-xl mb-2">Free</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold">$0</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {["1 Website", "Basic templates", "AI content generation", "Community support"].map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-chart-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a href="/api/login">
                  <Button variant="outline" className="w-full">Get Started</Button>
                </a>
              </CardContent>
            </Card>

            {/* Pro Tier */}
            <Card className="hover-elevate border-primary relative" data-testid="card-pricing-pro">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                  Most Popular
                </span>
              </div>
              <CardContent className="p-8">
                <h3 className="font-semibold text-xl mb-2">Pro</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold">$29</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {["Unlimited websites", "All templates", "Advanced AI features", "Automation workflows", "Priority support", "Custom domains"].map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-chart-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a href="/api/login">
                  <Button className="w-full">Start Free Trial</Button>
                </a>
              </CardContent>
            </Card>

            {/* Enterprise Tier */}
            <Card className="hover-elevate" data-testid="card-pricing-enterprise">
              <CardContent className="p-8">
                <h3 className="font-semibold text-xl mb-2">Enterprise</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold">Custom</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {["Everything in Pro", "White-label options", "API access", "Dedicated support", "Custom integrations", "SLA guarantee"].map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-chart-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full">Contact Sales</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="text-cta-title"
          >
            Ready to Build Your Website?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Join thousands of businesses using Kylo AI to create stunning websites.
          </p>
          <a href="/api/login">
            <Button size="lg" variant="secondary" className="px-8 py-6 text-lg rounded-full" data-testid="button-cta-start">
              Start Building Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Features</a></li>
                <li><a href="#" className="hover:text-foreground">Templates</a></li>
                <li><a href="#" className="hover:text-foreground">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground">Guides</a></li>
                <li><a href="#" className="hover:text-foreground">Blog</a></li>
                <li><a href="#" className="hover:text-foreground">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">About</a></li>
                <li><a href="#" className="hover:text-foreground">Careers</a></li>
                <li><a href="#" className="hover:text-foreground">Contact</a></li>
                <li><a href="#" className="hover:text-foreground">Partners</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground">Terms</a></li>
                <li><a href="#" className="hover:text-foreground">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-border gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">Kylo AI</span>
              <span className="text-muted-foreground text-sm">by Komarai</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Komarai. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
