import { toString } from "mdast-util-to-string";

export function remarkReadingTime() {
  return (tree, file) => {
    const words = toString(tree).match(/\S+/g)?.length ?? 0;
    file.data.astro.frontmatter.readingMinutes = Math.max(1, Math.ceil(words / 200));
  };
}
