import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Home from "@/pages/home";
import Article from "@/pages/article";
import CategoryPage from "@/pages/category";
import TagPage from "@/pages/tag";
import AuthorPage from "@/pages/author";
import SearchPage from "@/pages/search";
import AdminPage from "@/pages/admin";
import ArticleForm from "@/pages/admin/article-form";
import CategoryForm from "@/pages/admin/category-form";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/artikull/:slug" component={Article} />
      <Route path="/kategori/:slug" component={CategoryPage} />
      <Route path="/etiketë/:slug" component={TagPage} />
      <Route path="/autor/:slug" component={AuthorPage} />
      <Route path="/kerko" component={SearchPage} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/admin/artikull/:id" component={ArticleForm} />
      <Route path="/admin/kategori/:id" component={CategoryForm} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="qeli-syte-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
