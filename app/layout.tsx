import "./globals.css";
export const metadata = { title: "OAuth Setup Guides", description: "How hard is it to get your OAuth app ready? Guides with evidence labels, for any app." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><main>{children}</main></body></html>);
}
