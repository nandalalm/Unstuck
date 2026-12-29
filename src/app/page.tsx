import { IndustryList } from "@/components/industry-list";
import { meta } from "@/content";
import { homeCopy } from "@/content/copy";

export default function HomePage() {
  return (
    <div className="fade-in">
      <div className="page pt-7 lg:pt-12">
        <h1 className="max-w-[32ch] text-4xl">{meta.title}</h1>
      </div>

      <section id="industries" aria-labelledby="industries-title" className="page scroll-mt-4 pt-8 lg:pt-12">
        <h2 id="industries-title" className="text-2xl">
          {homeCopy.choose}
        </h2>
        <div className="mt-4 lg:mt-5">
          <IndustryList />
        </div>
      </section>
    </div>
  );
}
