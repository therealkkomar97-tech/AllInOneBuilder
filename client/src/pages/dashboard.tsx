import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, 
  Globe, 
  Palette, 
  FileText, 
  Zap,
  ArrowRight,
  Clock,
  TrendingUp,
  Sparkles
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Project, BrandKit, Automation } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: projects, isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: brandKits, isLoading: brandKitsLoading } = useQuery<BrandKit[]>({
    queryKey: ["/api/brand-kits"],
  });

  const { data: automations, isLoading: automationsLoading } = useQuery<Automation[]>({
    queryKey: ["/api/automations"],
  });

  const stats = [
    { 
      label: "Websites Built", 
      value: projects?.length || 0, 
      icon: Globe, 
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    { 
      label: "Brand Kits", 
      value: brandKits?.length || 0, 
      icon: Palette, 
      color: "text-chart-2",
      bgColor: "bg-chart-2/10"
    },
    { 
      label: "Content Generated", 
      value: projects?.reduce((acc, p) => acc + 1, 0) || 0, 
      icon: FileText, 
      color: "text-chart-3",
      bgColor: "bg-chart-3/10"
    },
    { 
      label: "Active Automations", 
      value: automations?.filter(a => a.isActive).length || 0, 
      icon: Zap, 
      color: "text-chart-4",
      bgColor: "bg-chart-4/10"
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return <Badge variant="default" className="bg-chart-2 hover:bg-chart-2">Published</Badge>;
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      case "archived":
        return <Badge variant="outline">Archived</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const firstName = user?.firstName || "there";

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 
            className="text-3xl md:text-4xl font-bold"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="text-welcome"
          >
            Welcome back, {firstName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your projects
          </p>
        </div>
        <Link href="/projects/new">
          <Button size="lg" data-testid="button-create-project">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} data-testid={`card-stat-${index}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">
                    {projectsLoading || brandKitsLoading || automationsLoading ? (
                      <Skeleton className="h-9 w-12" />
                    ) : (
                      stat.value
                    )}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/projects/new">
          <Card className="hover-elevate cursor-pointer h-full" data-testid="card-quick-action-website">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">Generate Website</h3>
                <p className="text-sm text-muted-foreground">Create a new AI-powered website</p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/brand-kits/new">
          <Card className="hover-elevate cursor-pointer h-full" data-testid="card-quick-action-brand">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Palette className="w-6 h-6 text-chart-2" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">Create Brand Kit</h3>
                <p className="text-sm text-muted-foreground">AI-generated brand identity</p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/automations/new">
          <Card className="hover-elevate cursor-pointer h-full" data-testid="card-quick-action-automation">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6 text-chart-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">New Automation</h3>
                <p className="text-sm text-muted-foreground">Schedule content updates</p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Projects */}
      <Card data-testid="card-recent-projects">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Recent Projects</CardTitle>
          <Link href="/projects">
            <Button variant="ghost" size="sm" data-testid="button-view-all-projects">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {projectsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-16 h-16 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : projects?.length === 0 ? (
            <div className="text-center py-12">
              <Globe className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No projects yet</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Create your first AI-powered website
              </p>
              <Link href="/projects/new">
                <Button data-testid="button-create-first-project">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Project
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {projects?.slice(0, 5).map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div 
                    className="flex items-center gap-4 p-3 rounded-lg hover-elevate cursor-pointer -mx-3"
                    data-testid={`card-project-${project.id}`}
                  >
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                      <Globe className="w-8 h-8 text-primary/50" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold truncate">{project.name}</h4>
                        {getStatusBadge(project.status)}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {project.description || "No description"}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "Recently"}
                        </span>
                        <span className="capitalize">{project.templateType}</span>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity & Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Automations */}
        <Card data-testid="card-active-automations">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle>Active Automations</CardTitle>
            <Link href="/automations">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {automationsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : automations?.filter(a => a.isActive).length === 0 ? (
              <div className="text-center py-8">
                <Zap className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No active automations</p>
                <Link href="/automations/new">
                  <Button variant="outline" size="sm" className="mt-3">
                    Create Automation
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {automations?.filter(a => a.isActive).slice(0, 3).map((automation) => (
                  <div 
                    key={automation.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`automation-${automation.id}`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-chart-4/10 flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5 text-chart-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{automation.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {automation.triggerType} • {automation.actionType.replace("_", " ")}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-chart-2 border-chart-2/50 shrink-0">Active</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tips & Insights */}
        <Card data-testid="card-tips">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Tips & Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h4 className="font-medium text-sm mb-1">Boost Your SEO</h4>
                <p className="text-xs text-muted-foreground">
                  Add meta descriptions to all your pages to improve search rankings.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-chart-2/5 border border-chart-2/20">
                <h4 className="font-medium text-sm mb-1">Automate Content</h4>
                <p className="text-xs text-muted-foreground">
                  Set up weekly content refresh automations to keep your site fresh.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-chart-3/5 border border-chart-3/20">
                <h4 className="font-medium text-sm mb-1">Brand Consistency</h4>
                <p className="text-xs text-muted-foreground">
                  Create a brand kit and apply it across all your projects for a unified look.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
