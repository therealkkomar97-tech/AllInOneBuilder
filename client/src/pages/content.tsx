import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  FileText, 
  Sparkles,
  Loader2,
  Copy,
  Check,
  Type,
  AlignLeft,
  Megaphone,
  Users,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Project, BrandKit } from "@shared/schema";

const contentTypes = [
  { id: "headline", name: "Headlines", icon: Type, description: "Attention-grabbing titles" },
  { id: "body", name: "Body Copy", icon: AlignLeft, description: "Paragraphs and descriptions" },
  { id: "cta", name: "CTAs", icon: Megaphone, description: "Call-to-action text" },
  { id: "about", name: "About Section", icon: Users, description: "Company/personal bio" },
];

export default function Content() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("headline");
  const [prompt, setPrompt] = useState("");
  const [projectId, setProjectId] = useState("");
  const [generatedContent, setGeneratedContent] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const { data: projects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: brandKits } = useQuery<BrandKit[]>({
    queryKey: ["/api/brand-kits"],
  });

  const generateMutation = useMutation({
    mutationFn: async (data: { type: string; prompt: string; projectId?: string }) => {
      return await apiRequest("POST", "/api/content/generate", data);
    },
    onSuccess: (data: any) => {
      setGeneratedContent(data.content || []);
      toast({ title: "Content generated!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate content",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt required",
        description: "Please describe what you want to generate",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate({
      type: activeTab,
      prompt,
      projectId: projectId || undefined,
    });
  };

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getPlaceholder = () => {
    switch (activeTab) {
      case "headline":
        return "e.g., Create headlines for a SaaS product that helps small businesses automate their marketing";
      case "body":
        return "e.g., Write a compelling product description for an AI-powered website builder";
      case "cta":
        return "e.g., Generate call-to-action buttons for a free trial signup";
      case "about":
        return "e.g., Write an about section for a tech startup focused on sustainable energy";
      default:
        return "Describe what you want to generate...";
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 
          className="text-3xl font-bold"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          data-testid="text-content-title"
        >
          Content Generator
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate AI-powered copy for your websites
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Generate Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Content Type Selection */}
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-4 w-full">
                  {contentTypes.map((type) => (
                    <TabsTrigger 
                      key={type.id} 
                      value={type.id}
                      data-testid={`tab-content-${type.id}`}
                    >
                      <type.icon className="w-4 h-4 mr-2" />
                      <span className="hidden sm:inline">{type.name}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              {/* Project Context (Optional) */}
              <div className="space-y-2">
                <Label>Project Context (Optional)</Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger data-testid="select-project-context">
                    <SelectValue placeholder="Use brand voice from a project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No specific project</SelectItem>
                    {projects?.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Selecting a project will use its brand kit for tone and style
                </p>
              </div>

              {/* Prompt */}
              <div className="space-y-2">
                <Label>What do you want to create?</Label>
                <Textarea
                  placeholder={getPlaceholder()}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-32"
                  data-testid="input-content-prompt"
                />
              </div>

              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={generateMutation.isPending || !prompt.trim()}
                data-testid="button-generate-content"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate {contentTypes.find((t) => t.id === activeTab)?.name}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tips for Better Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Be specific:</strong> Include details about your target audience, tone, and key benefits.
              </p>
              <p>
                <strong className="text-foreground">Use context:</strong> Select a project to maintain brand voice consistency.
              </p>
              <p>
                <strong className="text-foreground">Iterate:</strong> Regenerate to get different variations until you find the perfect fit.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Output Panel */}
        <div>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>Generated Content</CardTitle>
              {generatedContent.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending}
                  data-testid="button-regenerate"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {generatedContent.length === 0 ? (
                <div className="text-center py-16">
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No content yet</h3>
                  <p className="text-muted-foreground text-sm">
                    Fill in the prompt and click generate to create content
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {generatedContent.map((content, index) => (
                    <Card key={index} className="bg-muted/50">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <p className="flex-1 whitespace-pre-wrap" data-testid={`text-generated-${index}`}>
                            {content}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCopy(content, index)}
                            className="shrink-0"
                            data-testid={`button-copy-${index}`}
                          >
                            {copiedIndex === index ? (
                              <Check className="w-4 h-4 text-chart-2" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
