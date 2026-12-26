import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main className="wrap min-h-svh pb-24 pt-32">{children}</main>
      <Footer />
    </>
  );
}
