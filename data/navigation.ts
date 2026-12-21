type Destination = {
  label: string;
  href: `/#${string}`;
  // Routes that belong to this destination, marked as the current section.
  sectionPaths?: readonly string[];
};

export const destinations: readonly Destination[] = [
  { label: "Home", href: "/#top" },
  { label: "Work", href: "/#work", sectionPaths: ["/projects"] },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];
