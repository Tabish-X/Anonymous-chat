import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import { getLoginUrl } from "./const";
import InviteGate from "./pages/InviteGate";
import Feed from "./pages/Feed";
import CreatePost from "./pages/CreatePost";
import PostDetail from "./pages/PostDetail";
import AdminPanel from "./pages/AdminPanel";
import { useState, useEffect } from "react";

function ProtectedRoute({
  component: Component,
  ...props
}: {
  component: React.ComponentType<any>;
  [key: string]: any;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    window.location.href = getLoginUrl();
    return null;
  }

  return <Component {...props} />;
}

function Router() {
  const { user, loading } = useAuth();
  const [inviteValidated, setInviteValidated] = useState(false);

  useEffect(() => {
    const validated = localStorage.getItem("inviteValidated") === "true";
    setInviteValidated(validated);
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // Show invite gate if user is not authenticated or hasn't validated invite
  if (!user || !inviteValidated) {
    return (
      <Switch>
        <Route
          path="/"
          component={() => (
            <InviteGate onSuccess={() => setInviteValidated(true)} />
          )}
        />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Feed} />
      <Route path="/create-post" component={CreatePost} />
      <Route path="/post/:id" component={PostDetail} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
