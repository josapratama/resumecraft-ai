import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { I18nProvider, useI18n } from "./lib/i18n";

const Home = lazy(() => import("./pages/Home"));
const CVEditor = lazy(() => import("./pages/CVEditor"));
const Login = lazy(() => import("./pages/Login"));
const PublicCV = lazy(() => import("./pages/PublicCV"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const NotFound = lazy(() => import("@/pages/NotFound"));

function RouteFallback() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-neutral-500">
      {t("common.loading_page", "Memuat halaman...")}
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/auth/callback" component={AuthCallback} />
        <Route path="/cv/:cvId" component={CVEditor} />
        <Route path="/p/:slug" component={PublicCV} />
        <Route path="/share/:slug" component={PublicCV} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable={true}>
        <I18nProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </I18nProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
