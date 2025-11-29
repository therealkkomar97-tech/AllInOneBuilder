import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  Sparkles,
  Loader2,
  Palette,
  Type,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const fontOptions = [
  { name: "Inter", category: "sans-serif" },
  { name: "Open Sans", category: "sans-serif" },
  { name: "Poppins", category: "sans-serif" },
  { name: "Roboto", category: "sans-serif" },
  { name: "Montserrat", category: "sans-serif" },
  { name: "Space Grotesk", category: "sans-serif" },
  { name: "Playfair Display", category: "serif" },
  { name: "Merriweather", category: "serif" },
  { name: "Lora", category: "serif" },
];

export default function NewBrandKit() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    businessDescription: "",
    primaryColor: "#3B82F6",
    secondaryColor: "#6366F1",
    accentColor: "#8B5CF6",
    backgroundColor: "#FFFFFF",
    textColor: "#1F2937",
    headingFont: "Space Grotesk",
    bodyFont: "Inter",
    brandPersonality: "",
    logoPrompt: "",
  });

  const [isGenerating, setIsGenerating] = useState(false);

  const generateMutation = useMutation({
    mutationFn: async (description: string) => {
      return await apiRequest("POST", "/api/brand-kits/generate", { businessDescription: description });
    },
    onSuccess: (data: any) => {
      setFormData((prev) => ({
        ...prev,
        ...data,
        name: prev.name || data.name,
      }));
      toast({ title: "Brand kit generated!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate brand kit",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest("POST", "/api/brand-kits", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/brand-kits"] });
      toast({ title: "Brand kit created!" });
      setLocation("/brand-kits");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create brand kit",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!formData.businessDescription.trim()) {
      toast({
        title: "Description required",
        description: "Please describe your business to generate a brand kit",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate(formData.businessDescription);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for your brand kit",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/brand-kits")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 
          className="text-3xl font-bold"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          data-testid="text-new-brand-kit-title"
        >
          Create Brand Kit
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate a complete brand identity with AI
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business Description */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              AI Brand Generation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="businessDescription">
                Describe Your Business
                <span className="text-muted-foreground font-normal ml-2">
                  Be specific for better results
                </span>
              </Label>
              <Textarea
                id="businessDescription"
                placeholder="We are a modern tech startup focused on sustainable energy solutions. Our target audience is environmentally conscious consumers and businesses. We want to convey innovation, trust, and environmental responsibility..."
                value={formData.businessDescription}
                onChange={(e) => setFormData({ ...formData, businessDescription: e.target.value })}
                className="min-h-32"
                data-testid="input-business-description"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleGenerate}
              disabled={generateMutation.isPending || !formData.businessDescription.trim()}
              className="w-full"
              data-testid="button-generate"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Brand Kit
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Brand Kit Name *</Label>
              <Input
                id="name"
                placeholder="My Brand Kit"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                data-testid="input-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brandPersonality">Brand Personality</Label>
              <Textarea
                id="brandPersonality"
                placeholder="Professional, innovative, trustworthy, forward-thinking..."
                value={formData.brandPersonality}
                onChange={(e) => setFormData({ ...formData, brandPersonality: e.target.value })}
                data-testid="input-brand-personality"
              />
            </div>
          </CardContent>
        </Card>

        {/* Colors */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Color Palette
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { key: "primaryColor", label: "Primary" },
                { key: "secondaryColor", label: "Secondary" },
                { key: "accentColor", label: "Accent" },
                { key: "backgroundColor", label: "Background" },
                { key: "textColor", label: "Text" },
              ].map((color) => (
                <div key={color.key} className="space-y-2">
                  <Label>{color.label}</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formData[color.key as keyof typeof formData] as string}
                      onChange={(e) => setFormData({ ...formData, [color.key]: e.target.value })}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-border"
                      data-testid={`input-${color.key}`}
                    />
                    <Input
                      value={formData[color.key as keyof typeof formData] as string}
                      onChange={(e) => setFormData({ ...formData, [color.key]: e.target.value })}
                      className="flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Color Preview */}
            <div className="mt-6">
              <Label className="mb-2 block">Preview</Label>
              <div className="flex h-16 rounded-lg overflow-hidden border border-border">
                <div className="flex-1" style={{ backgroundColor: formData.primaryColor }} title="Primary" />
                <div className="flex-1" style={{ backgroundColor: formData.secondaryColor }} title="Secondary" />
                <div className="flex-1" style={{ backgroundColor: formData.accentColor }} title="Accent" />
                <div className="flex-1" style={{ backgroundColor: formData.backgroundColor }} title="Background" />
                <div className="flex-1" style={{ backgroundColor: formData.textColor }} title="Text" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Type className="w-5 h-5" />
              Typography
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Heading Font</Label>
                <div className="grid grid-cols-3 gap-2">
                  {fontOptions.map((font) => (
                    <Button
                      key={font.name}
                      type="button"
                      variant={formData.headingFont === font.name ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormData({ ...formData, headingFont: font.name })}
                      style={{ fontFamily: font.name }}
                      data-testid={`button-heading-font-${font.name.toLowerCase().replace(" ", "-")}`}
                    >
                      {font.name}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Body Font</Label>
                <div className="grid grid-cols-3 gap-2">
                  {fontOptions.map((font) => (
                    <Button
                      key={font.name}
                      type="button"
                      variant={formData.bodyFont === font.name ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormData({ ...formData, bodyFont: font.name })}
                      style={{ fontFamily: font.name }}
                      data-testid={`button-body-font-${font.name.toLowerCase().replace(" ", "-")}`}
                    >
                      {font.name}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Typography Preview */}
            <div className="mt-6 p-6 rounded-lg border border-border" style={{ backgroundColor: formData.backgroundColor }}>
              <h2 
                className="text-2xl font-bold mb-2"
                style={{ fontFamily: formData.headingFont, color: formData.textColor }}
              >
                This is a Heading
              </h2>
              <p style={{ fontFamily: formData.bodyFont, color: formData.textColor }}>
                This is body text showing how your typography choices will look together. 
                The heading uses {formData.headingFont} and the body uses {formData.bodyFont}.
              </p>
              <Button 
                type="button"
                className="mt-4"
                style={{ backgroundColor: formData.primaryColor }}
              >
                Primary Button
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Logo Prompt */}
        <Card>
          <CardHeader>
            <CardTitle>Logo Concept</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="logoPrompt">Logo Description (for future AI generation)</Label>
              <Textarea
                id="logoPrompt"
                placeholder="A minimalist logo featuring a leaf combined with a lightning bolt, representing sustainable energy..."
                value={formData.logoPrompt}
                onChange={(e) => setFormData({ ...formData, logoPrompt: e.target.value })}
                data-testid="input-logo-prompt"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center justify-end gap-4">
          <Button 
            type="button"
            variant="outline" 
            onClick={() => setLocation("/brand-kits")}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            disabled={createMutation.isPending || !formData.name.trim()}
            data-testid="button-create"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Brand Kit"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
