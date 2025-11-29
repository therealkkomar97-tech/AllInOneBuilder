import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft, 
  Zap,
  Loader2,
  Clock,
  RefreshCw,
  Search,
  Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Project } from "@shared/schema";

const triggerTypes = [
  { id: "scheduled", name: "Scheduled", description: "Run on a schedule", icon: Calendar },
  { id: "manual", name: "Manual", description: "Trigger manually", icon: Clock },
];

const actionTypes = [
  { id: "regenerate_content", name: "Regenerate Content", description: "Use AI to refresh website content", icon: RefreshCw },
  { id: "update_seo", name: "Update SEO", description: "Optimize meta tags and keywords", icon: Search },
  { id: "publish", name: "Publish Changes", description: "Deploy latest changes live", icon: Zap },
];

const scheduleOptions = [
  { value: "0 0 * * *", label: "Daily at midnight" },
  { value: "0 0 * * 0", label: "Weekly on Sunday" },
  { value: "0 0 1 * *", label: "Monthly on the 1st" },
  { value: "0 9 * * 1-5", label: "Weekdays at 9 AM" },
];

export default function NewAutomation() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    projectId: "",
    triggerType: "scheduled",
    schedule: "0 0 * * *",
    actionType: "regenerate_content",
    isActive: true,
  });

  const { data: projects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest("POST", "/api/automations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automations"] });
      toast({ title: "Automation created!" });
      setLocation("/automations");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create automation",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for your automation",
        variant: "destructive",
      });
      return;
    }
    if (!formData.projectId) {
      toast({
        title: "Project required",
        description: "Please select a project for this automation",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/automations")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 
          className="text-3xl font-bold"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          data-testid="text-new-automation-title"
        >
          Create Automation
        </h1>
        <p className="text-muted-foreground mt-1">
          Schedule automatic content updates for your website
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Automation Name *</Label>
              <Input
                id="name"
                placeholder="Weekly Content Refresh"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                data-testid="input-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project">Project *</Label>
              <Select
                value={formData.projectId}
                onValueChange={(value) => setFormData({ ...formData, projectId: value })}
              >
                <SelectTrigger data-testid="select-project">
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects?.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                  {(!projects || projects.length === 0) && (
                    <SelectItem value="none" disabled>
                      No projects available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Trigger */}
        <Card>
          <CardHeader>
            <CardTitle>Trigger</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {triggerTypes.map((trigger) => (
                <Card
                  key={trigger.id}
                  className={`cursor-pointer transition-all hover-elevate ${
                    formData.triggerType === trigger.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setFormData({ ...formData, triggerType: trigger.id })}
                  data-testid={`card-trigger-${trigger.id}`}
                >
                  <CardContent className="p-4 text-center">
                    <trigger.icon className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <h4 className="font-medium">{trigger.name}</h4>
                    <p className="text-xs text-muted-foreground">{trigger.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {formData.triggerType === "scheduled" && (
              <div className="space-y-2">
                <Label>Schedule</Label>
                <Select
                  value={formData.schedule}
                  onValueChange={(value) => setFormData({ ...formData, schedule: value })}
                >
                  <SelectTrigger data-testid="select-schedule">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {scheduleOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action */}
        <Card>
          <CardHeader>
            <CardTitle>Action</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {actionTypes.map((action) => (
                <Card
                  key={action.id}
                  className={`cursor-pointer transition-all hover-elevate ${
                    formData.actionType === action.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setFormData({ ...formData, actionType: action.id })}
                  data-testid={`card-action-${action.id}`}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <action.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{action.name}</h4>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Trigger</span>
              <span className="font-medium capitalize">{formData.triggerType}</span>
            </div>
            {formData.triggerType === "scheduled" && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Schedule</span>
                <span className="font-medium">
                  {scheduleOptions.find((o) => o.value === formData.schedule)?.label}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Action</span>
              <span className="font-medium">
                {actionTypes.find((a) => a.id === formData.actionType)?.name}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center justify-end gap-4">
          <Button 
            type="button"
            variant="outline" 
            onClick={() => setLocation("/automations")}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            disabled={createMutation.isPending}
            data-testid="button-create"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Create Automation
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
