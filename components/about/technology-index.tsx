import Link from "next/link";
import { projectHref, projects } from "@/data/projects";
import { technologies } from "@/data/technologies";
import type { Technology } from "@/types/technology";

const groups = Object.groupBy(technologies, (tool) => tool.category);

// Listed with the tool, or named in the project's own stack.
function projectsUsing({ name, relatedProjects }: Technology) {
  return projects.filter(({ slug, technologies: stack, tools }) =>
    relatedProjects?.includes(slug) || stack?.includes(name) || tools?.includes(name));
}

// Every technology by category, with links to the projects that used it.
export function TechnologyIndex() {
  return (
    <dl className="border-b border-border">
      {Object.entries(groups).map(([category, tools]) => (
        <div key={category} className="grid gap-1 border-t border-border py-3 @xl:grid-cols-[13rem_1fr] @xl:gap-6">
          <dt className="font-medium">{category}</dt>
          <dd>
            <ul>
              {tools?.map((tool) => {
                const related = projectsUsing(tool);
                return (
                  <li key={tool.id} className="flex flex-wrap items-center gap-x-3">
                    {tool.name}
                    {related.length > 0 && (
                      <span className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                        <span className="sr-only">used in </span>
                        {related.map((project) => (
                          <Link key={project.slug} href={projectHref(project)} className="site-link inline-flex min-h-6 items-center underline decoration-border underline-offset-4 pointer-coarse:min-h-11">
                            {project.title}
                          </Link>
                        ))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
