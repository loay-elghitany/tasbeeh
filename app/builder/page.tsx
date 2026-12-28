import Header from "@/components/Header";
import BuilderClient from "@/components/BuilderClient";
import Footer from "@/components/Footer";

export const instant = false;

export default async function BuilderPage() {
  return (
    <main>
      <Header />
      <BuilderClient />
      <Footer />
    </main>
  );
}
