export const memoryPlaces = [
  {
    name: "Malahy",
    captionMatch: /malahy|ملاهي/i,
    story: "A little snapshot from our day at the amusement park.",
    x: 57,
    y: 52,
  },
];

export type NextDateText = { title: string; content: string };
export const nextDateLimits = { title: 100, content: 1000 };

export const nextDate: NextDateText = {
  title: "Korean food in Maadi",
  content: "Let’s pick something to share.",
};

export const soundtrack = { title: "Wala Ash Wala Kan", artist: "TUL8TE", src: "/audio/Wala%20Ash%20Wala%20Kan.mp3" };
export const hiddenVoiceNote = "/audio/LoveNote.mp3";
