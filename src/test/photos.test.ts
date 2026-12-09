import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { galleryItems } from "@/data/gallery";
import { photos } from "@/data/photos";

const publicFile = (src: string) => resolve(process.cwd(), "public", src.replace(/^\//, ""));

describe("Real photos", () => {
  it("every photo in the photo catalogue exists in /public", () => {
    for (const photo of Object.values(photos)) {
      expect(existsSync(publicFile(photo.src)), photo.src).toBe(true);
    }
  });

  it("every gallery item has an existing photo", () => {
    for (const item of galleryItems) {
      expect(item.imagePath, item.id).toBeTruthy();
      expect(existsSync(publicFile(item.imagePath!)), item.imagePath).toBe(true);
    }
  });
});
