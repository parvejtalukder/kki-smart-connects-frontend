import Image from "next/image";

const KKILoader = ({
  variant = "full",
  size = variant === "inline" ? 44 : 88,
  label = "Loading",
  text = "Loading...",
  message = "",
}) => {
  const isInline = variant === "inline";
  const visibleText = text === "Loading..." && message ? message : text;

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        isInline
          ? "flex flex-col items-center justify-center gap-3 py-6"
          : "flex min-h-[50vh] w-full flex-col items-center justify-center gap-4 px-4 py-16"
      }
    >
      <span
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
        style={{ width: size, height: size }}
      >
        <Image
          src="/media/kki.webp"
          width={300}
          height={300}
          alt=""
          priority
          className="h-full w-full object-contain drop-shadow-sm"
        />
      </span>

      <span className="sr-only">{label}</span>

      <p
        className={`text-center text-ink-500 ${
          isInline ? "text-xs" : "text-sm"
        }`}
      >
        {visibleText}
      </p>
    </div>
  );
};

export default KKILoader;