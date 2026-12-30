"use client";

import Image from "next/image";
import { type ReactNode, useState } from "react";
import {
  CREATORS,
  type CreatorExample,
  type ExampleImage,
  GOALS,
  MILESTONES,
  PORTFOLIO,
  STREAMS,
  type StreamDetail,
  type StreamExample,
} from "./examples";

// The tokens remove Tailwind's default spacing, so zero is written as [0].
// Compact row on mobile, app card on desktop. The fixed minimum height avoids jumps between examples.
const card =
  "flex min-h-[5rem] items-center gap-3 overflow-hidden rounded-lg lg:min-h-[22rem] lg:flex-col lg:items-stretch";
const smallButton =
  "cursor-pointer rounded-md border px-3 py-3 text-small font-semibold whitespace-nowrap";
const CONNECT_OPTIONS = ["collab", "artistas", "mi camino"];

/** "Ver" side: one stream card per option. Nothing is stored or tracked (AC-1.5). */
export function WatchExamples() {
  const [selected, setSelected] = useState(0);
  return (
    <>
      <Options
        label="Ejemplos de streams"
        options={STREAMS.map((stream) => stream.option)}
        selected={selected}
        onSelect={setSelected}
      />
      <div aria-live="polite">
        <StreamCard key={selected} stream={STREAMS[selected]} />
      </div>
    </>
  );
}

/** "Conectar" side: collab, artists and Mi camino. Nothing is stored or tracked (AC-1.5). */
export function ConnectExamples() {
  const [selected, setSelected] = useState(0);
  const [person, setPerson] = useState(0);
  const [connected, setConnected] = useState(false);
  const creator = CREATORS[person];

  return (
    <>
      <Options
        label="Ejemplos de creadores"
        options={CONNECT_OPTIONS}
        selected={selected}
        onSelect={(option) => {
          setSelected(option);
          setConnected(false);
        }}
      />
      <div aria-live="polite">
        {selected === 0 &&
          (connected ? (
            <ConnectedCard creator={creator} />
          ) : (
            <CreatorCard
              creator={creator}
              onConnect={() => setConnected(true)}
              onPass={() => setPerson((person + 1) % CREATORS.length)}
            />
          ))}
        {selected === 1 && <ArtistCard />}
        {selected === 2 && <MilestoneCard />}
      </div>
    </>
  );
}

function Options({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: string[];
  selected: number;
  onSelect(option: number): void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          aria-pressed={index === selected}
          onClick={() => onSelect(index)}
          className={`cursor-pointer rounded-lg border px-3 py-3 text-small font-semibold whitespace-nowrap ${
            index === selected ? "border-teal bg-teal text-on-coral" : "border-border-strong text-ink"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function StreamCard({ stream }: { stream: StreamExample }) {
  return (
    <figure className={`${card} bg-surface-raised p-2 lg:p-[0]`}>
      <div className="relative aspect-video w-1/3 shrink-0 overflow-hidden rounded-md lg:aspect-auto lg:w-full lg:flex-1 lg:basis-[12rem] lg:rounded-none">
        <Picture image={stream.image} eager />
        <div className="absolute top-[0] hidden h-1/2 w-full bg-linear-to-b from-bg/80 to-transparent lg:block" />
        <div className="absolute top-3 left-3 hidden gap-1 lg:flex">
          <Tag className="bg-live text-on-coral uppercase">En vivo</Tag>
          <Tag className="bg-teal text-on-coral uppercase">Nuevo</Tag>
        </div>
        <Detail detail={stream.detail} />
      </div>
      <figcaption className="flex min-w-[0] flex-1 items-center gap-3 lg:flex-none lg:px-4 lg:pb-3">
        <Avatar name={stream.channel} color={stream.avatar} className="hidden text-on-coral lg:flex" />
        <span className="flex min-w-[0] flex-col">
          <ExampleLabel />
          <span className="font-display text-small font-semibold lg:text-h3">{stream.title}</span>
          <span className="hidden text-small text-ink-muted lg:block">
            {stream.channel} · {stream.meta}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/** What would be on top of a live stream. Decorative: the card already describes the example. */
function Detail({ detail }: { detail: StreamDetail }) {
  const box =
    "absolute bottom-3 left-3 hidden flex-col rounded-sm bg-bg/90 px-3 py-2 text-small lg:flex";
  if (detail.kind === "alert") {
    return (
      <div aria-hidden="true" className={`${box} border-l-4 border-amber font-semibold`}>
        {detail.text}
      </div>
    );
  }
  if (detail.kind === "chat") {
    return (
      <div aria-hidden="true" className={box}>
        {detail.messages.map(({ who, text }, index) => (
          <span key={who}>
            <b className={index === 0 ? "text-teal-text" : "text-amber-text"}>{who}</b> {text}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`${box} w-1/2 gap-1`}>
      <span className="flex justify-between gap-2">
        <span>{detail.text}</span>
        <span className="whitespace-nowrap">
          {detail.done} de {detail.total}
        </span>
      </span>
      <ProgressBar done={detail.done} total={detail.total} />
    </div>
  );
}

/** Always next to its "x de y" text, which is what screen readers get. */
function ProgressBar({ done, total }: { done: number; total: number }) {
  return (
    <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-border">
      <span className="block h-1 bg-teal" style={{ width: `${(100 * done) / total}%` }} />
    </span>
  );
}

function CreatorCard({
  creator,
  onConnect,
  onPass,
}: {
  creator: CreatorExample;
  onConnect(): void;
  onPass(): void;
}) {
  return (
    <figure className={`${card} bg-surface p-3 lg:p-[0]`}>
      <div className="relative hidden h-[7.5rem] shrink-0 lg:block">
        <Picture image={creator.image} />
      </div>
      <figcaption className="flex min-w-[0] flex-1 items-center gap-3 lg:flex-none lg:px-4">
        <Avatar name={creator.name} color={creator.avatar} />
        <span className="flex min-w-[0] flex-1 flex-col">
          <ExampleLabel />
          <CardTitle>{creator.name}</CardTitle>
          <span className="text-small text-ink-muted">{creator.role}</span>
        </span>
        <span className="hidden gap-1 lg:flex">
          {creator.looksFor.map((type) => (
            <Tag key={type} className="bg-surface-raised text-teal-text">
              {type}
            </Tag>
          ))}
          <Tag className="bg-surface-raised">{creator.schedule}</Tag>
        </span>
      </figcaption>
      <p className="hidden px-4 lg:block">{creator.bio}</p>
      <div className="flex items-center gap-2 lg:mt-auto lg:px-4 lg:pb-4">
        <button
          type="button"
          onClick={onConnect}
          className={`${smallButton} border-teal bg-teal text-on-coral`}
        >
          Conectar
        </button>
        <button
          type="button"
          onClick={onPass}
          className={`${smallButton} hidden border-border-strong text-ink lg:block`}
        >
          Pasar
        </button>
        <span className="hidden flex-1 text-right text-small text-amber-text lg:block">
          {creator.common}
        </span>
      </div>
    </figure>
  );
}

/** "Conectar" disappears with its card: the focus moves to the result instead of getting lost. */
const focusOnMount = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

function ConnectedCard({ creator }: { creator: CreatorExample }) {
  return (
    <figure
      ref={focusOnMount}
      tabIndex={-1}
      className={`${card} bg-surface p-3 lg:justify-center lg:gap-6 lg:text-center`}
    >
      <div aria-hidden="true" className="flex items-center justify-center">
        <Avatar name="Vos" color="bg-border-strong" className="text-ink">
          Vos
        </Avatar>
        <span className="h-1 w-4 bg-teal lg:w-10" />
        <Avatar name={creator.name} color={creator.avatar} />
      </div>
      <figcaption className="flex min-w-[0] flex-col">
        <ExampleLabel />
        <CardTitle>¡Se conectaron!</CardTitle>
        <span className="text-small text-ink-muted">{creator.common}</span>
      </figcaption>
    </figure>
  );
}

function ArtistCard() {
  return (
    <figure className={`${card} bg-surface p-3 lg:justify-between lg:p-4`}>
      <figcaption className="flex items-center gap-3">
        <Avatar name="Nico" color="bg-amber" />
        <span className="flex flex-col items-start">
          <ExampleLabel />
          <CardTitle>Nico, rigger</CardTitle>
          <Tag className="bg-amber text-on-coral">Abierto a encargos</Tag>
        </span>
      </figcaption>
      <p className="hidden lg:block">Hago rigs de modelos 2D, alertas y overlays para tu stream.</p>
      <ul className="hidden grid-cols-3 gap-2 lg:grid">
        {PORTFOLIO.map(({ title, image }) => (
          <li key={title} className="flex flex-col gap-1 text-label text-ink-muted">
            <span className="relative block h-[5.5rem] overflow-hidden rounded-md">
              <Picture image={image} />
            </span>
            {title}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Height of the line at the center of each column, relative to the column width. */
const ON_THE_LINE = ["pt-[35%]", "pt-[25%]", "pt-[13.75%]"];

function MilestoneCard() {
  const [celebrated, setCelebrated] = useState(false);
  return (
    <figure className={`${card} bg-surface p-3 lg:justify-between lg:p-4`}>
      <div className="flex flex-1 items-center gap-3 lg:flex-none">
        <Avatar name="Vera" color="bg-coral" />
        <figcaption className="flex min-w-[0] flex-1 flex-col">
          <ExampleLabel />
          <CardTitle className="text-amber-text">Primera collab</CardTitle>
          <span className="text-small text-ink-muted">
            {celebrated ? (
              "¡Bien, Vera!"
            ) : (
              <>
                <span className="lg:hidden">
                  Meta: {GOALS[0].done}/{GOALS[0].total} {GOALS[0].short}
                </span>
                <span className="hidden lg:inline">El camino de Vera</span>
              </>
            )}
          </span>
        </figcaption>
        <button
          type="button"
          aria-pressed={celebrated}
          onClick={() => setCelebrated(!celebrated)}
          className={`${smallButton} border-teal ${celebrated ? "bg-teal text-on-coral" : "text-ink"}`}
        >
          Celebrar
        </button>
      </div>
      {/* The line is the background; each point and its text are one block, so they never overlap. */}
      <div className="hidden lg:grid">
        <svg
          viewBox="0 0 480 80"
          aria-hidden="true"
          strokeWidth="8"
          className="col-start-1 row-start-1 w-full fill-none"
        >
          <path
            d="M-10 68C30 68 50 60 80 56S190 44 240 40S350 28 400 22S470 14 490 12"
            className="stroke-border"
          />
          <path d="M-10 68C30 68 50 60 80 56S190 44 240 40" className="stroke-teal" />
        </svg>
        <ol
          aria-label="El camino de Vera"
          className="col-start-1 row-start-1 grid grid-cols-3 text-center"
        >
          {MILESTONES.map(({ text, reached }, index) => (
            <li key={text} className={`flex flex-col items-center ${ON_THE_LINE[index]}`}>
              <MilestonePoint reached={reached} />
              <span className={`text-small font-semibold ${reached ? "" : "text-ink-muted"}`}>
                {text}
              </span>
              <span className={`text-label ${reached ? "text-teal-text" : "text-ink-muted"}`}>
                {reached ? "Alcanzada" : "Próxima"}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="hidden flex-col gap-2 lg:flex">
        <span className="text-small font-semibold">Metas por cumplir</span>
        <ul aria-label="Metas por cumplir" className="flex flex-col gap-2 text-small">
          {GOALS.map(({ text, done, total }) => (
            <li key={text} className="flex flex-col gap-1">
              <span className="flex justify-between gap-2">
                <span>{text}</span>
                <span className="whitespace-nowrap text-ink-muted">
                  {done} de {total}
                </span>
              </span>
              <ProgressBar done={done} total={total} />
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/** Centered on the line: the negative margin is half of its size. */
function MilestonePoint({ reached }: { reached: boolean }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="-mt-[1.25rem] mb-2 size-10 shrink-0"
    >
      {reached ? (
        <>
          <circle cx="20" cy="20" r="20" className="fill-amber" />
          <path
            d="m20 8 3.600 7.600 8.400 1-6.200 5.800 1.600 8.200-7.400-4-7.400 4 1.600-8.200-6.200-5.800 8.400-1z"
            className="fill-on-coral"
          />
        </>
      ) : (
        <circle cx="20" cy="20" r="17" strokeWidth="4" className="fill-surface stroke-border-strong" />
      )}
    </svg>
  );
}

function Picture({ image, eager = false }: { image: ExampleImage; eager?: boolean }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes="(min-width: 64rem) 40rem, 33vw"
      loading={eager ? "eager" : "lazy"}
      className="object-cover"
    />
  );
}

function Avatar({
  name,
  color,
  className = "text-on-coral",
  children = name[0],
}: {
  name: string;
  color: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-[3rem] shrink-0 items-center justify-center rounded-full font-display font-bold ${color} ${className}`}
    >
      {children}
    </span>
  );
}

function Tag({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`rounded-sm px-2 py-1 text-label whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

function CardTitle({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`font-display text-small font-semibold lg:text-h3 ${className}`}>
      {children}
    </span>
  );
}

function ExampleLabel() {
  return <span className="text-label text-ink-muted">Ejemplo</span>;
}
