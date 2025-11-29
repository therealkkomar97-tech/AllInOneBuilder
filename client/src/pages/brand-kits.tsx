import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, 
  Palette, 
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Clock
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
import type { BrandKit } from "@shared/schema";

export default function BrandKits() {
  const { toast } = useToast();

  const { data: brandKits, isLoading } = useQuery<BrandKit[]>({
    queryKey: ["/api/brand-kits"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/brand-kits/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/brand-kits"] });
      toast({ title: "Brand kit deleted" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete brand kit",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 
            className="text-3xl font-bold"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="text-brand-kits-title"
          >
            Brand Kits
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your brand identities and apply them to projects
          </p>
        </div>
        <Link href="/brand-kits/new">
          <Button size="lg" data-testid="button-new-brand-kit">
            <Plus className="w-4 h-4 mr-2" />
            New Brand Kit
          </Button>
        </Link>
      </div>

      {/* Brand Kits Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-24 w-full mb-4" />
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : brandKits?.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Palette className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-xl mb-2">No brand kits yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first brand kit with AI-generated colors, fonts, and brand personality.
            </p>
            <Link href="/brand-kits/new">
              <Button data-testid="button-create-first-brand-kit">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Brand Kit
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brandKits?.map((kit) => (
            <Card 
              key={kit.id} 
              className="overflow-hidden hover-elevate group"
              data-testid={`card-brand-kit-${kit.id}`}
            >
              {/* Color Preview */}
              <div className="h-24 flex">
                <div 
                  className="flex-1" 
                  style={{ backgroundColor: kit.primaryColor }}
                  title="Primary"
                />
                <div 
                  className="flex-1" 
                  style={{ backgroundColor: kit.secondaryColor }}
                  title="Secondary"
                />
                <div 
                  className="flex-1" 
                  style={{ backgroundColor: kit.accentColor }}
                  title="Accent"
                />
                <div 
                  className="flex-1" 
                  style={{ backgroundColor: kit.backgroundColor }}
                  title="Background"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-lg truncate">{kit.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {kit.headingFont} / {kit.bodyFont}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="shrink-0"
                        data-testid={`button-brand-kit-menu-${kit.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/brand-kits/${kit.id}`} className="cursor-pointer">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Copy className="w-4 h-4 mr-2" />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this brand kit?")) {
                            deleteMutation.mutate(kit.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {kit.brandPersonality && (
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                    {kit.brandPersonality}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {kit.updatedAt ? new Date(kit.updatedAt).toLocaleDateString() : "Recently created"}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
