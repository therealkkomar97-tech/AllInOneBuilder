import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft, 
  ArrowRight, 
  Globe, 
  Briefcase, 
  Image,
  Sparkles,
  Loader2,
  Check,
  Palette
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BrandKit } from "@shared/schema";

const templates = [
  {
    id: "landing",
    name: "Landing Page",
    description: "Perfect for product launches, apps, and single-purpose sites",
    icon: Globe,
    color: "from-primary/20 to-primary/5",
    iconColor: "text-primary",
  },
  {
    id: "portfolio",
    name: "Portfolio",
    description: "Showcase your work, projects, and creative endeavors",
    icon: Image,
    color: "from-chart-3/20 to-chart-3/5",
    iconColor: "text-chart-3",
  },
  {
    id: "service",
    name: "Service Business",
    description: "Professional sites for consultants, agencies, and service providers",
    icon: Briefcase,
    color: "from-chart-2/20 to-chart-2/5",
    iconColor: "text-chart-2",
  },
];

export default function NewProject() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    templateType: "",
    businessDescription: "",
    targetAudience: "",
    brandKitId: "",
    generateNewBrandKit: true,
  });

  const { data: brandKits } = useQuery<BrandKit[]>({
    queryKey: ["/api/brand-kits"],
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/projects/generate", data);
      return response;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project created!",
        description: "Your AI-generated website is ready to edit.",
      });
      setLocation(`/projects/${data.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create project",
        variant: "destructive",
      });
    },
  });

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.templateType !== "";
      case 2:
        return formData.name.trim() !== "" && formData.businessDescription.trim() !== "";
      case 3:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      createProjectMutation.mutate(formData);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      setLocation("/projects");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={handleBack}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 
          className="text-3xl font-bold"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          data-testid="text-new-project-title"
        >
          Create New Project
        </h1>
        <p className="text-muted-foreground mt-1">
          Let AI generate a stunning website for your business
        </p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-muted-foreground">Step {step} of {totalSteps}</span>
          <span className="text-muted-foreground">{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Step 1: Template Selection */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">Choose a Template</h2>
            <p className="text-muted-foreground">
              Select the type of website that best fits your needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card
                key={template.id}
                className={`cursor-pointer transition-all hover-elevate ${
                  formData.templateType === template.id 
                    ? "ring-2 ring-primary" 
                    : ""
                }`}
                onClick={() => setFormData({ ...formData, templateType: template.id })}
                data-testid={`card-template-${template.id}`}
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center`}>
                    <template.icon className={`w-8 h-8 ${template.iconColor}`} />
                  </div>
                  <h3 className="font-semibold mb-2">{template.name}</h3>
                  <p className="text-sm text-muted-foreground">{template.description}</p>
                  {formData.templateType === template.id && (
                    <div className="mt-4">
                      <Check className="w-5 h-5 text-primary mx-auto" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Business Details */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">Tell Us About Your Business</h2>
            <p className="text-muted-foreground">
              This information helps AI generate relevant content for your website
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  placeholder="My Awesome Website"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  data-testid="input-project-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessDescription">
                  Business Description *
                  <span className="text-muted-foreground font-normal ml-2">
                    Be specific for better AI results
                  </span>
                </Label>
                <Textarea
                  id="businessDescription"
                  placeholder="We are a digital marketing agency that helps small businesses grow their online presence through SEO, social media, and content marketing..."
                  value={formData.businessDescription}
                  onChange={(e) => setFormData({ ...formData, businessDescription: e.target.value })}
                  className="min-h-32"
                  data-testid="input-business-description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetAudience">Target Audience</Label>
                <Input
                  id="targetAudience"
                  placeholder="Small business owners, entrepreneurs, startups..."
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  data-testid="input-target-audience"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Additional Notes (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Any specific features, tone, or style preferences..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  data-testid="input-description"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Brand Kit */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">Brand Identity</h2>
            <p className="text-muted-foreground">
              Choose an existing brand kit or let AI generate one for you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card
              className={`cursor-pointer transition-all hover-elevate ${
                formData.generateNewBrandKit ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setFormData({ ...formData, generateNewBrandKit: true, brandKitId: "" })}
              data-testid="card-generate-brand"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Generate New Brand Kit</h3>
                <p className="text-sm text-muted-foreground">
                  AI will create a custom color scheme, fonts, and brand identity based on your business
                </p>
                {formData.generateNewBrandKit && (
                  <Check className="w-5 h-5 text-primary mt-4" />
                )}
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all hover-elevate ${
                !formData.generateNewBrandKit ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setFormData({ ...formData, generateNewBrandKit: false })}
              data-testid="card-existing-brand"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-chart-3/10 flex items-center justify-center mb-4">
                  <Palette className="w-6 h-6 text-chart-3" />
                </div>
                <h3 className="font-semibold mb-2">Use Existing Brand Kit</h3>
                <p className="text-sm text-muted-foreground">
                  Apply a brand kit you've already created to maintain consistency
                </p>
                {!formData.generateNewBrandKit && (
                  <Check className="w-5 h-5 text-primary mt-4" />
                )}
              </CardContent>
            </Card>
          </div>

          {!formData.generateNewBrandKit && (
            <Card>
              <CardContent className="p-6">
                <Label htmlFor="brandKit">Select Brand Kit</Label>
                <Select
                  value={formData.brandKitId}
                  onValueChange={(value) => setFormData({ ...formData, brandKitId: value })}
                >
                  <SelectTrigger className="mt-2" data-testid="select-brand-kit">
                    <SelectValue placeholder="Choose a brand kit" />
                  </SelectTrigger>
                  <SelectContent>
                    {brandKits?.map((kit) => (
                      <SelectItem key={kit.id} value={kit.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-4 h-4 rounded" 
                            style={{ backgroundColor: kit.primaryColor }}
                          />
                          {kit.name}
                        </div>
                      </SelectItem>
                    ))}
                    {(!brandKits || brandKits.length === 0) && (
                      <SelectItem value="none" disabled>
                        No brand kits available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          {/* Summary */}
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-lg">Project Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Template</span>
                <span className="font-medium capitalize">{formData.templateType || "Not selected"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Project Name</span>
                <span className="font-medium">{formData.name || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Brand Kit</span>
                <span className="font-medium">
                  {formData.generateNewBrandKit ? "AI Generated" : "Existing Kit"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8">
        <Button 
          variant="outline" 
          onClick={handleBack}
          data-testid="button-step-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {step === 1 ? "Cancel" : "Back"}
        </Button>

        <Button 
          onClick={handleNext}
          disabled={!canProceed() || createProjectMutation.isPending}
          data-testid="button-step-next"
        >
          {createProjectMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : step === totalSteps ? (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Website
            </>
          ) : (
            <>
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
