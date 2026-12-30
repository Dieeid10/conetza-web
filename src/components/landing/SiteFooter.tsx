import Link from "next/link";
import { PHOTO_CREDITS } from "./examples";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap justify-between gap-x-6 gap-y-2 p-6 text-small text-ink-muted lg:px-10">
        <p>Conetza es solo para mayores de 18.</p>
        <Link href="/privacidad" className="text-ink underline">
          Política de privacidad
        </Link>
        {PHOTO_CREDITS.map((photo) => (
          <p key={photo.source} className="basis-full">
            Foto de {photo.name}:{" "}
            <a href={photo.source} className="text-ink underline">
              {photo.title}
            </a>
            , de {photo.author},{" "}
            <a href={photo.licenseUrl} className="text-ink underline">
              {photo.license}
            </a>
            . {photo.changes}.
          </p>
        ))}
      </div>
    </footer>
  );
}
