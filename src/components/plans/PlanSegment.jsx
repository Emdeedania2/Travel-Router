export default function PlanSegment({ segment, index }) {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <p className="font-medium">Segment {index + 1}</p>
      <p>{segment.origin} → {segment.destination}</p>
      <p className="text-sm text-gray-500">Date: {new Date(segment.date).toLocaleDateString()}</p>
      <p className="text-sm text-gray-500">Class: {segment.class}</p>
    </div>
  );
}