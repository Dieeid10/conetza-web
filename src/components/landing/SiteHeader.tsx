import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-7xl px-6 py-1 lg:px-10 lg:py-3">
      <Link href="/" className="flex items-center gap-2">
        <Image src="/conetza-mark.svg" alt="" width={40} height={40} loading="eager" />
        <span className="font-display text-h3 font-bold">conetza</span>
      </Link>
    </header>
  );
}
