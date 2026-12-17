import MediaCard from "@/components/admin/media/MediaCard";

const MediaGrid = ({ media, onOpen, onDelete }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {media.map((item) => (
      <MediaCard
        key={item._id}
        media={item}
        onOpen={onOpen}
        onDelete={onDelete}
      />
    ))}
  </div>
);

export default MediaGrid;
