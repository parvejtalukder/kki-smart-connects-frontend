import KKILoader from "@/components/KKILoader";

const StudioPanelState = ({ tone, title, message, action }) => (
  <div className="rounded-2xl border border-dashed border-paper-200 bg-white px-5 py-12 text-center sm:px-8">
    {tone === "loading" ? (
      <KKILoader variant="inline" size={44} label={title || "Loading"} />
    ) : null}

    <p className="text-sm font-semibold text-ink-700">{title}</p>

    {message ? (
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-ink-300">
        {message}
      </p>
    ) : null}

    {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
  </div>
);

export default StudioPanelState;
