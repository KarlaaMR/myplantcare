import "./globals.css";
import Navbar from "../components/Navbar";
import RegistrarSW from "../components/RegistrarSW";
import EstadoConexion from "../components/EstadoConexion";

export const metadata = {
  title: "MyPlantCare",
  description: "Bitácora y guía de plantas de interior y huerto urbano",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#167a32",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body suppressHydrationWarning>
        <RegistrarSW />
        <EstadoConexion />
        <Navbar />
        <main className="max-w-5xl mx-auto p-4">{children}</main>
      </body>
    </html>
  );
}