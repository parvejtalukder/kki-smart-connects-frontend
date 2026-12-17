import AllowVerifiedAuthor from "@/lib/protection/AllowVerifiedAuthor";

export const metadata = {
  title: "Author studio | KKI Smart Connects",
  description: "Private workspace for verified KKI authors.",
};

export default function StudioLayout({ children }) {
  return <AllowVerifiedAuthor>{children}</AllowVerifiedAuthor>;
}
