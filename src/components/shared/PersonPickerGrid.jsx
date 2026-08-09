"use client";

import { initial } from "@/app/lib/display";

/** Card grid of people (students / children) used on the teacher and parent overviews. */
export default function PersonPickerGrid({ people, selectedId, onSelect, avatarBackground, avatarColor }) {
  return (
    <div className="picker-grid">
      {people.map((person) => (
        <button
          key={person._id}
          onClick={() => onSelect(person)}
          className={`picker-card ${selectedId === person._id ? "selected" : ""}`}
        >
          <div className="picker-avatar" style={{ background: avatarBackground, color: avatarColor }}>
            {initial(person.userId?.name)}
          </div>
          <div className="picker-name">{person.userId?.name || "—"}</div>
          <div className="picker-sub">{person.classId?.name || "No class"}</div>
        </button>
      ))}
    </div>
  );
}
