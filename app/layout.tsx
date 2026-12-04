import "./globals.css";
export const metadata = { title: "OAuth Setup Guides", description: "Find out how hard it is to get an app connected through OAuth, and what to do, before you build." };
export const viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>
    <header className="top"><div><a href="/">OAuth Setup Guides</a><span>plain-English guides to connecting apps</span><a href="/checked">What we checked</a></div></header>
    <main>{children}</main>
  </body></html>);
}
