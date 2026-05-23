import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet, redirect } from "@tanstack/react-router";
import Login from "./pages/Login";
import Alumnos from "./pages/Alumnos";
import AlumnoDetalle from "./pages/AlumnoDetalle";
import Usuarios from "./pages/Usuarios";
import RutinaPublica from "./pages/RutinaPublica";
import Navbar from "./components/Navbar";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Login,
});

const rutinaPublicaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/rutina/$token",
  component: RutinaPublica,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  beforeLoad: () => {
    if (!localStorage.getItem("token")) throw redirect({ to: "/" });
  },
  component: () => (
    <div>
      <Navbar />
      <div style={{ padding: "2rem" }}>
        <Outlet />
      </div>
    </div>
  ),
});

const alumnosRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/alumnos",
  component: Alumnos,
});

const alumnoDetalleRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/alumnos/$id",
  component: AlumnoDetalle,
});

const usuariosRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/usuarios",
  component: Usuarios,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  rutinaPublicaRoute,
  layoutRoute.addChildren([
    alumnosRoute,
    alumnoDetalleRoute,
    usuariosRoute,
  ]),
]);

const router = createRouter({ routeTree });

function App() {
  return <RouterProvider router={router} />;
}

export default App;