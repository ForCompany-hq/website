import { Beliefs } from "@/components/sections/Beliefs";
import { Completion } from "@/components/sections/Completion";
import { Hero } from "@/components/sections/Hero";
import { StartSteps } from "@/components/sections/HowFlow";
import { Units } from "@/components/sections/Units";
import { Waitlist } from "@/components/sections/Waitlist";
import { pageMetadata } from "@/lib/metadata";
import { metadataLocale, setupPage, type PageParams } from "@/lib/page-setup";

export async function generateMetadata({ params }: { params: PageParams }) {
  return pageMetadata(await metadataLocale(params), "home");
}

/** Home: the company in one opening, its two units, how to start with us, beliefs, and the Academy waitlist. */
export default async function HomePage({ params }: { params: PageParams }) {
  await setupPage(params);

  return (
    <>
      <Hero />
      <Completion />
      <Units />
      <StartSteps more />
      <Beliefs limit={3} link />
      <Waitlist />
    </>
  );
}
