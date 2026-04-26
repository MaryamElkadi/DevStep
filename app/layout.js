import { Cairo } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./context/AuthContext";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  weight: ["300", "400", "600", "700", "800"],
});

export const metadata = {
  title: "DevStep | منصة تعليمية متكاملة",
  description: "منصة تعليمية بناء المستقبل الرقمي.. كوداً وتعلِيماً.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${cairo.variable} font-sans antialiased bg-background text-foreground min-h-screen`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
