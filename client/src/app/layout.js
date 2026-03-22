import { Geist } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ProjectProvider } from "@/context/ProjectContext";
import { Toaster } from "react-hot-toast";
import ConditionalNavbar from "@/components/ConditionalNavbar";
import PaywallModal from "@/components/PaywallModal";

const geist = Geist({ subsets: ["latin"] });

export const metadata = {
  title: "DeltaX",
  description: "Bug tracking & project management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" />
      </head>
      <body className={geist.className}>
        <AuthProvider>
          <ProjectProvider>
            <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
              <ConditionalNavbar />
              
              <div style={{ flex: 1 }}>
                {children}
              </div>
            </div>
            <PaywallModal />
            <Toaster position="top-right" toastOptions={{ style: { background: "#000", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.1)", fontSize: 13, fontWeight: 500 } }} />
          </ProjectProvider>
        </AuthProvider>
      </body>
    </html>
  );
}