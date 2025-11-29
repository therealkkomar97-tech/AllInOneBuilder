import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft, 
  Save,
  Eye,
  Download,
  Sparkles,
  Loader2,
  Plus,
  GripVertical,
  Trash2,
  Settings,
  Globe,
  Search,
  Share2,
  LayoutTemplate,
  Type,
  Image,
  Users,
  MessageSquare,
  Star,
  Zap,
  ChevronUp,
  ChevronDown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Project, Section } from "@shared/schema";

const sectionTypes = [
  { id: "hero", name: "Hero", icon: LayoutTemplate },
  { id: "features", name: "Features", icon: Star },
  { id: "about", name: "About", icon: Users },
  { id: "pricing", name: "Pricing", icon: Zap },
  { id: "testimonials", name: "Testimonials", icon: MessageSquare },
  { id: "contact", name: "Contact", icon: MessageSquare },
  { id: "cta", name: "Call to Action", icon: Type },
];

export default function ProjectEditor() {
  const [, params] = useRoute("/projects/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const projectId = params?.id;

  const [activeTab, setActiveTab] = useState("sections");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [sectionContent, setSectionContent] = useState<any>({});
  const [projectData, setProjectData] = useState<Partial<Project>>({});
  const [showAddSection, setShowAddSection] = useState(false);

  const { data: project, isLoading: projectLoading } = useQuery<Project>({
    queryKey: ["/api/projects", projectId],
    enabled: !!projectId,
  });

  const { data: sections, isLoading: sectionsLoading } = useQuery<Section[]>({
    queryKey: ["/api/projects", projectId, "sections"],
    enabled: !!projectId,
  });

  useEffect(() => {
    if (project) {
      setProjectData(project);
    }
  }, [project]);

  useEffect(() => {
    if (sections && sections.length > 0 && !selectedSection) {
      setSelectedSection(sections[0].id);
      setSectionContent(sections[0].content);
    }
  }, [sections, selectedSection]);

  const updateProjectMutation = useMutation({
    mutationFn: async (data: Partial<Project>) => {
      return await apiRequest("PATCH", `/api/projects/${projectId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project saved!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save project",
        variant: "destructive",
      });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: async ({ sectionId, content }: { sectionId: string; content: any }) => {
      return await apiRequest("PATCH", `/api/sections/${sectionId}`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "sections"] });
      toast({ title: "Section updated!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update section",
        variant: "destructive",
      });
    },
  });

  const regenerateContentMutation = useMutation({
    mutationFn: async (sectionId: string) => {
      return await apiRequest("POST", `/api/sections/${sectionId}/regenerate`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "sections"] });
      if (data.content) {
        setSectionContent(data.content);
      }
      toast({ title: "Content regenerated!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to regenerate content",
        variant: "destructive",
      });
    },
  });

  const addSectionMutation = useMutation({
    mutationFn: async (type: string) => {
      return await apiRequest("POST", `/api/projects/${projectId}/sections`, { type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "sections"] });
      setShowAddSection(false);
      toast({ title: "Section added!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add section",
        variant: "destructive",
      });
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: async (sectionId: string) => {
      return await apiRequest("DELETE", `/api/sections/${sectionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "sections"] });
      setSelectedSection(null);
      toast({ title: "Section deleted!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete section",
        variant: "destructive",
      });
    },
  });

  const exportProjectMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/export`);
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${project?.name || "website"}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      toast({ title: "Website exported!", description: "Your website has been downloaded." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to export website",
        variant: "destructive",
      });
    },
  });

  const handleSectionSelect = (section: Section) => {
    setSelectedSection(section.id);
    setSectionContent(section.content);
  };

  const handleContentChange = (field: string, value: any) => {
    setSectionContent((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSaveSection = () => {
    if (selectedSection) {
      updateSectionMutation.mutate({ sectionId: selectedSection, content: sectionContent });
    }
  };

  const currentSection = sections?.find((s) => s.id === selectedSection);

  if (projectLoading) {
    return (
      <div className="p-6 md:p-8">
        <Skeleton className="h-10 w-64 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[600px]" />
          <Skeleton className="h-[600px] lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-6 md:p-8 text-center">
        <Globe className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Project not found</h2>
        <Button onClick={() => setLocation("/projects")}>Back to Projects</Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-border p-4 flex items-center justify-between gap-4 bg-background shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setLocation("/projects")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <h1 
              className="font-semibold truncate"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="text-project-name"
            >
              {project.name}
            </h1>
            <div className="flex items-center gap-2">
              <Badge variant={project.status === "published" ? "default" : "secondary"} className="text-xs">
                {project.status}
              </Badge>
              <span className="text-xs text-muted-foreground capitalize">{project.templateType}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => exportProjectMutation.mutate()}
            disabled={exportProjectMutation.isPending}
            data-testid="button-export"
          >
            {exportProjectMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Export
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            data-testid="button-preview"
          >
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
          <Button 
            size="sm"
            onClick={() => updateProjectMutation.mutate(projectData)}
            disabled={updateProjectMutation.isPending}
            data-testid="button-save"
          >
            {updateProjectMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Sections List */}
        <div className="w-64 border-r border-border bg-muted/30 shrink-0 flex flex-col">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Sections</h2>
              <Dialog open={showAddSection} onOpenChange={setShowAddSection}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="ghost" data-testid="button-add-section">
                    <Plus className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Section</DialogTitle>
                    <DialogDescription>
                      Choose a section type to add to your website
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    {sectionTypes.map((type) => (
                      <Button
                        key={type.id}
                        variant="outline"
                        className="h-auto py-4 flex flex-col items-center gap-2"
                        onClick={() => addSectionMutation.mutate(type.id)}
                        disabled={addSectionMutation.isPending}
                        data-testid={`button-add-section-${type.id}`}
                      >
                        <type.icon className="w-5 h-5" />
                        <span className="text-xs">{type.name}</span>
                      </Button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {sectionsLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))
              ) : sections?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8 px-4">
                  No sections yet. Click + to add your first section.
                </p>
              ) : (
                sections?.sort((a, b) => a.order - b.order).map((section) => {
                  const sectionType = sectionTypes.find((t) => t.id === section.type);
                  const Icon = sectionType?.icon || LayoutTemplate;
                  return (
                    <div
                      key={section.id}
                      className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                        selectedSection === section.id
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted"
                      }`}
                      onClick={() => handleSectionSelect(section)}
                      data-testid={`section-item-${section.id}`}
                    >
                      <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-sm flex-1 truncate capitalize">
                        {sectionType?.name || section.type}
                      </span>
                      {!section.isVisible && (
                        <Badge variant="outline" className="text-xs shrink-0">Hidden</Badge>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Editor Panel */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="shrink-0 m-4 mb-0 w-fit">
              <TabsTrigger value="sections" data-testid="tab-sections">Content</TabsTrigger>
              <TabsTrigger value="seo" data-testid="tab-seo">SEO</TabsTrigger>
              <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="sections" className="flex-1 overflow-auto m-0 p-4">
              {selectedSection && currentSection ? (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-4">
                    <div>
                      <CardTitle className="capitalize">{currentSection.type} Section</CardTitle>
                      <p className="text-sm text-muted-foreground">Edit the content for this section</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => regenerateContentMutation.mutate(selectedSection)}
                        disabled={regenerateContentMutation.isPending}
                        data-testid="button-regenerate"
                      >
                        {regenerateContentMutation.isPending ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-2" />
                        )}
                        Regenerate
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this section?")) {
                            deleteSectionMutation.mutate(selectedSection);
                          }
                        }}
                        data-testid="button-delete-section"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Dynamic form based on section type */}
                    {currentSection.type === "hero" && (
                      <>
                        <div className="space-y-2">
                          <Label>Headline</Label>
                          <Input
                            value={sectionContent.headline || ""}
                            onChange={(e) => handleContentChange("headline", e.target.value)}
                            placeholder="Your compelling headline"
                            data-testid="input-hero-headline"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Subheadline</Label>
                          <Textarea
                            value={sectionContent.subheadline || ""}
                            onChange={(e) => handleContentChange("subheadline", e.target.value)}
                            placeholder="Supporting text that expands on your headline"
                            data-testid="input-hero-subheadline"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>CTA Text</Label>
                            <Input
                              value={sectionContent.ctaText || ""}
                              onChange={(e) => handleContentChange("ctaText", e.target.value)}
                              placeholder="Get Started"
                              data-testid="input-hero-cta"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>CTA Link</Label>
                            <Input
                              value={sectionContent.ctaLink || ""}
                              onChange={(e) => handleContentChange("ctaLink", e.target.value)}
                              placeholder="#contact"
                              data-testid="input-hero-cta-link"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {currentSection.type === "features" && (
                      <>
                        <div className="space-y-2">
                          <Label>Section Title</Label>
                          <Input
                            value={sectionContent.title || ""}
                            onChange={(e) => handleContentChange("title", e.target.value)}
                            placeholder="Our Features"
                            data-testid="input-features-title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Subtitle</Label>
                          <Input
                            value={sectionContent.subtitle || ""}
                            onChange={(e) => handleContentChange("subtitle", e.target.value)}
                            placeholder="Why choose us"
                            data-testid="input-features-subtitle"
                          />
                        </div>
                        <div className="space-y-4">
                          <Label>Features</Label>
                          {(sectionContent.features || []).map((feature: any, index: number) => (
                            <Card key={index} className="p-4">
                              <div className="space-y-3">
                                <Input
                                  value={feature.title || ""}
                                  onChange={(e) => {
                                    const newFeatures = [...(sectionContent.features || [])];
                                    newFeatures[index] = { ...feature, title: e.target.value };
                                    handleContentChange("features", newFeatures);
                                  }}
                                  placeholder="Feature title"
                                />
                                <Textarea
                                  value={feature.description || ""}
                                  onChange={(e) => {
                                    const newFeatures = [...(sectionContent.features || [])];
                                    newFeatures[index] = { ...feature, description: e.target.value };
                                    handleContentChange("features", newFeatures);
                                  }}
                                  placeholder="Feature description"
                                />
                              </div>
                            </Card>
                          ))}
                        </div>
                      </>
                    )}

                    {currentSection.type === "about" && (
                      <>
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input
                            value={sectionContent.title || ""}
                            onChange={(e) => handleContentChange("title", e.target.value)}
                            placeholder="About Us"
                            data-testid="input-about-title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea
                            value={sectionContent.description || ""}
                            onChange={(e) => handleContentChange("description", e.target.value)}
                            placeholder="Tell your story..."
                            className="min-h-32"
                            data-testid="input-about-description"
                          />
                        </div>
                      </>
                    )}

                    {currentSection.type === "contact" && (
                      <>
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input
                            value={sectionContent.title || ""}
                            onChange={(e) => handleContentChange("title", e.target.value)}
                            placeholder="Get in Touch"
                            data-testid="input-contact-title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Subtitle</Label>
                          <Input
                            value={sectionContent.subtitle || ""}
                            onChange={(e) => handleContentChange("subtitle", e.target.value)}
                            placeholder="We'd love to hear from you"
                            data-testid="input-contact-subtitle"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Email</Label>
                            <Input
                              value={sectionContent.email || ""}
                              onChange={(e) => handleContentChange("email", e.target.value)}
                              placeholder="hello@example.com"
                              data-testid="input-contact-email"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Phone</Label>
                            <Input
                              value={sectionContent.phone || ""}
                              onChange={(e) => handleContentChange("phone", e.target.value)}
                              placeholder="+1 (555) 000-0000"
                              data-testid="input-contact-phone"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>Show Contact Form</Label>
                          <Switch
                            checked={sectionContent.showForm ?? true}
                            onCheckedChange={(checked) => handleContentChange("showForm", checked)}
                            data-testid="switch-show-form"
                          />
                        </div>
                      </>
                    )}

                    {currentSection.type === "cta" && (
                      <>
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input
                            value={sectionContent.title || ""}
                            onChange={(e) => handleContentChange("title", e.target.value)}
                            placeholder="Ready to get started?"
                            data-testid="input-cta-title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Subtitle</Label>
                          <Input
                            value={sectionContent.subtitle || ""}
                            onChange={(e) => handleContentChange("subtitle", e.target.value)}
                            placeholder="Join thousands of satisfied customers"
                            data-testid="input-cta-subtitle"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Button Text</Label>
                            <Input
                              value={sectionContent.buttonText || ""}
                              onChange={(e) => handleContentChange("buttonText", e.target.value)}
                              placeholder="Get Started"
                              data-testid="input-cta-button-text"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Button Link</Label>
                            <Input
                              value={sectionContent.buttonLink || ""}
                              onChange={(e) => handleContentChange("buttonLink", e.target.value)}
                              placeholder="#contact"
                              data-testid="input-cta-button-link"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <Label>Visible</Label>
                        <Switch
                          checked={currentSection.isVisible}
                          onCheckedChange={(checked) => {
                            updateSectionMutation.mutate({
                              sectionId: selectedSection,
                              content: { ...sectionContent, isVisible: checked },
                            });
                          }}
                          data-testid="switch-section-visible"
                        />
                      </div>
                      <Button 
                        onClick={handleSaveSection}
                        disabled={updateSectionMutation.isPending}
                        data-testid="button-save-section"
                      >
                        {updateSectionMutation.isPending ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4 mr-2" />
                        )}
                        Save Section
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-16">
                  <LayoutTemplate className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Select a Section</h3>
                  <p className="text-muted-foreground text-sm">
                    Choose a section from the sidebar to edit its content
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="seo" className="flex-1 overflow-auto m-0 p-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    SEO Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>SEO Title</Label>
                    <Input
                      value={projectData.seoTitle || ""}
                      onChange={(e) => setProjectData({ ...projectData, seoTitle: e.target.value })}
                      placeholder="Your Website Title | Brand Name"
                      data-testid="input-seo-title"
                    />
                    <p className="text-xs text-muted-foreground">
                      {(projectData.seoTitle || "").length}/60 characters recommended
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Meta Description</Label>
                    <Textarea
                      value={projectData.seoDescription || ""}
                      onChange={(e) => setProjectData({ ...projectData, seoDescription: e.target.value })}
                      placeholder="A compelling description of your website that appears in search results..."
                      data-testid="input-seo-description"
                    />
                    <p className="text-xs text-muted-foreground">
                      {(projectData.seoDescription || "").length}/160 characters recommended
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Keywords</Label>
                    <Input
                      value={projectData.seoKeywords || ""}
                      onChange={(e) => setProjectData({ ...projectData, seoKeywords: e.target.value })}
                      placeholder="keyword1, keyword2, keyword3"
                      data-testid="input-seo-keywords"
                    />
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      toast({ title: "SEO analysis coming soon!" });
                    }}
                    data-testid="button-analyze-seo"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI SEO Analysis
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="flex-1 overflow-auto m-0 p-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Project Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Project Name</Label>
                    <Input
                      value={projectData.name || ""}
                      onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
                      data-testid="input-project-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={projectData.description || ""}
                      onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
                      placeholder="Brief description of your project"
                      data-testid="input-project-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={projectData.status}
                      onValueChange={(value) => setProjectData({ ...projectData, status: value })}
                    >
                      <SelectTrigger data-testid="select-project-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pt-4 border-t">
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this project? This cannot be undone.")) {
                          toast({ title: "Delete functionality coming soon" });
                        }
                      }}
                      data-testid="button-delete-project"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Project
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
