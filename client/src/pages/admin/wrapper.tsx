import { useLocation, Switch, Route } from "wouter";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { Skeleton } from "@/components/ui/skeleton";
import AdminLogin from "./login";
import AdminDashboard from "./index";
import ArticleForm from "./article-form";
import CategoryForm from "./category-form";

export default function AdminWrapper() {
  const { isAdmin, isLoading } = useAdminAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md p-8">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLogin />;
  }

  return (
    <Switch>
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/artikull/:id" component={ArticleForm} />
      <Route path="/admin/kategori/:id" component={CategoryForm} />
    </Switch>
  );
}
