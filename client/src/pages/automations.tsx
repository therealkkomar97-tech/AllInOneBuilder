import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Zap, 
  MoreVertical,
  Edit,
  Trash2,
  Clock,
  Play,
  Pause,
  Calendar,
  RefreshCw,
  FileText,
  Search
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Automation, Project } from "@shared/schema";

const actionIcons: Record<string, typeof Zap> = {
  regenerate_content: RefreshCw,
  update_seo: Search,
  publish: Zap,
};

const actionLabels: Record<string, string> = {
  regenerate_content: "Regenerate Content",
  update_seo: "Update SEO",
  publish: "Publish Changes",
};

export default function Automations() {
  const { toast } = useToast();

  const { data: automations, isLoading } = useQuery<Automation[]>({
    queryKey: ["/api/automations"],
  });

  const { data: projects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return await apiRequest("PATCH", `/api/automations/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update automation",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/automations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automations"] });
      toast({ title: "Automation deleted" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete automation",
        variant: "destructive",
      });
    },
  });

  const runMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("POST", `/api/automations/${id}/run`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automations"] });
      toast({ title: "Automation triggered!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to run automation",
        variant: "destructive",
      });
    },
  });

  const getProjectName = (projectId: string) => {
    return projects?.find((p) => p.id === projectId)?.name || "Unknown Project";
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="text-automations-title"
          >
            Automations
          </h1>
          <p className="text-muted-foreground mt-1">
            Schedule content updates and site maintenance
          </p>
        </div>
        <Link href="/automations/new">
          <Button size="lg" data-testid="button-new-automation">
            <Plus className="w-4 h-4 mr-2" />
            New Automation
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{automations?.length || 0}</div>
            <p className="text-sm text-muted-foreground">Total Automations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-chart-2">
              {automations?.filter((a) => a.isActive).length || 0}
            </div>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-muted-foreground">
              {automations?.filter((a) => !a.isActive).length || 0}
            </div>
            <p className="text-sm text-muted-foreground">Paused</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-chart-4">
              {automations?.filter((a) => a.lastRunAt).length || 0}
            </div>
            <p className="text-sm text-muted-foreground">Executed</p>
          </CardContent>
        </Card>
      </div>

      {/* Automations List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : automations?.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Zap className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-xl mb-2">No automations yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first automation to schedule content updates and keep your site fresh.
            </p>
            <Link href="/automations/new">
              <Button data-testid="button-create-first-automation">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Automation
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {automations?.map((automation) => {
            const ActionIcon = actionIcons[automation.actionType] || Zap;
            return (
              <Card 
                key={automation.id}
                className={`hover-elevate ${!automation.isActive ? "opacity-60" : ""}`}
                data-testid={`card-automation-${automation.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                      automation.isActive ? "bg-chart-4/10" : "bg-muted"
                    }`}>
                      <ActionIcon className={`w-6 h-6 ${automation.isActive ? "text-chart-4" : "text-muted-foreground"}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold">{automation.name}</h3>
                        <Badge variant={automation.isActive ? "default" : "secondary"}>
                          {automation.isActive ? "Active" : "Paused"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {getProjectName(automation.projectId)}
                        </span>
                        <span className="capitalize">
                          {actionLabels[automation.actionType] || automation.actionType}
                        </span>
                        {automation.schedule && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {automation.schedule}
                          </span>
                        )}
                      </div>
                      
                      {automation.lastRunAt && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Last run: {new Date(automation.lastRunAt).toLocaleString()}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Switch
                        checked={automation.isActive}
                        onCheckedChange={(checked) => 
                          toggleMutation.mutate({ id: automation.id, isActive: checked })
                        }
                        data-testid={`switch-automation-${automation.id}`}
                      />
                      
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => runMutation.mutate(automation.id)}
                        disabled={runMutation.isPending}
                        data-testid={`button-run-${automation.id}`}
                      >
                        <Play className="w-4 h-4" />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`button-menu-${automation.id}`}>
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/automations/${automation.id}`} className="cursor-pointer">
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this automation?")) {
                                deleteMutation.mutate(automation.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
