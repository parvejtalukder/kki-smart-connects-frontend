import { Commissioner, Crimson_Pro, Spline_Sans_Mono, Tiro_Bangla } from "next/font/google";
import "./globals.css";
import HeadFootWrapper from "@/components/HeadFootWrapper";
import AuthProvider from "@/context/auth/AuthProvider";
import { Toaster } from "react-hot-toast";

const crimsonPro = Crimson_Pro({
  variable: "--font-crimson-pro",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  subsets: ["latin"],
  weight: ["400"],
});

const tiroBangla = Tiro_Bangla({
  variable: "--font-tiro-bangla",
  subsets: ["bengali", "latin"],
  weight: ["400"],
});

export const metadata = {
  title: "KKI | Global Creative & Literary Organization",
  description:
    "Kavya Kishor International (KKI) is a global creative and cultural organization connecting writers, poets, creators, and communities through literature, publications, collaboration, and cultural initiatives.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${crimsonPro.variable} ${commissioner.variable} ${splineSansMono.variable} ${tiroBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <HeadFootWrapper>{children}</HeadFootWrapper>
        </AuthProvider>
        <Toaster
          position="top-center"
          reverseOrder={false}>
        </Toaster>
      </body>
    </html>
  );
}