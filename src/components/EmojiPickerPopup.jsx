import EmojiPicker, { EmojiStyle, Theme } from "emoji-picker-react";
import { ChevronDown, Smile } from "lucide-react";
import { useState } from "react";

export default function EmojiPickerPopup({ icon, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="entryPicker">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          {icon ? (
            icon.startsWith("http") ? (
              <img src={icon} alt="" width="24" />
            ) : (
              icon
            )
          ) : (
            <Smile size={20} />
          )}
        </span>
        {icon ? "Change icon" : "Choose icon"}
        <small>Optional</small>
        <ChevronDown size={17} />
      </button>
      {open && (
        <EmojiPicker
          theme={Theme.DARK}
          emojiStyle={EmojiStyle.NATIVE}
          width="100%"
          height={300}
          autoFocusSearch={false}
          previewConfig={{ showPreview: false }}
          onEmojiClick={(choice) => {
            onSelect(choice.emoji);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}
