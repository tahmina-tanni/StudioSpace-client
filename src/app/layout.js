import { Toaster } from "sonner";
import "./globals.css";

export const metadata = {
  title: "StudioSpace | Peer-to-Peer Creative Workspace & Production Studio Sharing",
  description:
    "Discover and book creative workspaces, photography studios, music recording rooms, podcast spaces, and film production locations from local creators.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-neutral-50 text-neutral-900 font-sans">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
