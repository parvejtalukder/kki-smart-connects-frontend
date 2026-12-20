import { Tiro_Bangla } from "next/font/google";
import "./globals.css";
import HeadFootWrapper from "@/components/HeadFootWrapper";
import AuthProvider from "@/context/auth/AuthProvider";
import { Toaster } from "react-hot-toast";

const tiroBangla = Tiro_Bangla({
  variable: "--font-tiro-bangla",
  subsets: ["bengali", "latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata = {
  title: "KKI | Global Creative & Literary Organization",
  description:
    "Kavya Kishor International (KKI) is a global creative and cultural organization connecting writers, poets, creators, and communities through literature, publications, collaboration, and cultural initiatives.",
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${tiroBangla.variable} h-full antialiased`}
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