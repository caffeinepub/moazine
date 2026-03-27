import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Footer from "./components/Footer";
import Nav from "./components/Nav";
import AboutPage from "./pages/AboutPage";
import HomePage from "./pages/HomePage";
import ZineDetailPage from "./pages/ZineDetailPage";
import ZinesPage from "./pages/ZinesPage";

const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Nav />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster richColors position="bottom-right" />
    </div>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage,
});
const zinesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/zines",
  component: ZinesPage,
});
const zineDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/zines/$id",
  component: ZineDetailPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  aboutRoute,
  zinesRoute,
  zineDetailRoute,
]);
const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
