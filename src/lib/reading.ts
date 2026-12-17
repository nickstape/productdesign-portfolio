import { images } from "@/content/images";

/**
 * The ".currently reading" strip on Home (<CurrentlyReading>). Update this when you start a new
 * book. The cover comes from the image manifest (src/content/images.ts), where image paths live.
 */
export const reading = {
  current: {
    title: "Waist Deep",
    author: "Linea Maja Ernst",
    translator: "Sherilyn Nicolette Hellberg",
    page: 99,
    pages: 224,
    note: "A Danish debut about old friends, one week by a lake, and how friendships change.",
    cover: images.readingWaistDeep,
  },
  previous: { title: "The List", author: "Yomi Adegoke" },
};
