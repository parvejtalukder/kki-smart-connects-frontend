const Loading = () => (
  <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
    <div className="h-2.5 w-24 animate-pulse rounded bg-paper-100" />
    <div className="mt-3 h-8 w-40 animate-pulse rounded bg-paper-100" />
    <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-paper-100" />
    <div className="mt-5 h-11 w-full animate-pulse rounded-xl bg-paper-100" />

    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-paper-200 bg-white p-4"
        >
          <div className="flex items-center gap-3">
            <div className="size-12 shrink-0 rounded-full bg-paper-100" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/2 rounded bg-paper-100" />
              <div className="h-2.5 w-1/3 rounded bg-paper-100" />
            </div>
          </div>

          <div className="mt-3 h-2.5 w-full rounded bg-paper-100" />
          <div className="mt-2 h-2.5 w-4/5 rounded bg-paper-100" />
        </div>
      ))}
    </div>
  </div>
);

export default Loading;
