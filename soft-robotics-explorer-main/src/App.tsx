import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import Lab from "./pages/Lab";
import LabAdvanced from "./pages/LabAdvanced";
import IdeaProposed from "./pages/IdeaProposed";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          {/* Single combined page for robot types + interactive lab */}
          <Route path="/types" element={<Lab />} />
          {/* Backwards compatibility: redirect /lab to /types */}
          <Route path="/lab" element={<Navigate to="/types" replace />} />
          <Route path="/lab-advanced" element={<LabAdvanced />} />
          <Route path="/idea-proposed" element={<IdeaProposed />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
